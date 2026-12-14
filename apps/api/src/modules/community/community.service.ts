import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service.js';
import type {
  CommunityFeedQueryDto,
  CreateCommunityCommentDto,
  CreateCommunityPostDto,
  CreateCommunityReportDto,
  ReviewCommunityReportDto,
  SuspendCommunityUserDto,
  UpdateCommunityProfileDto,
  UpdateCommunityPostDto,
} from './community.dto.js';

type CommunityUser = {
  id: string;
  role: 'USER' | 'PREMIUM_USER' | 'ADMIN' | 'SUPER_ADMIN';
};

type UploadedImage = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@Injectable()
export class CommunityService {
  private readonly actionWindows = new Map<string, number[]>();
  private readonly mediaDirectory = resolve(
    process.env.COMMUNITY_UPLOAD_DIR ?? join(process.cwd(), 'uploads', 'community'),
  );
  private readonly pageSize = 20;

  constructor(private readonly prisma: PrismaService) {}

  async getFeed(user: CommunityUser, query: CommunityFeedQueryDto) {
    const page = Math.max(1, Math.min(Number(query.page) || 1, 1000));
    const where: Record<string, unknown> = {};
    if (query.symbol) where.symbol = query.symbol;
    if (query.hashtag) where.hashtags = { has: query.hashtag };
    if (query.sort === 'following') {
      const follows = await this.prisma.communityFollow.findMany({
        where: { followerId: user.id },
        select: { followedId: true },
      });
      where.authorId = { in: follows.map(({ followedId }) => followedId) };
    }

    const include = {
      author: { select: { id: true, username: true, name: true, imageUrl: true } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: user.id }, select: { id: true }, take: 1 },
      savedBy: { where: { userId: user.id }, select: { id: true }, take: 1 },
    } as const;

    let rows;
    if (query.sort === 'latest' || query.sort === 'following') {
      rows = await this.prisma.communityPost.findMany({
        where,
        include,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * this.pageSize,
        take: this.pageSize + 1,
      });
    } else {
      const candidates = await this.prisma.communityPost.findMany({
        where: { ...where, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
        include,
        orderBy: { createdAt: 'desc' },
        take: 500,
      });
      candidates.sort((left, right) => {
        const score = (post: (typeof candidates)[number]) => {
          const engagement = post._count.likes * 2 + post._count.comments * 3;
          if (query.sort === 'popular') return engagement;
          const ageHours = Math.max(0, (Date.now() - post.createdAt.getTime()) / 3_600_000);
          return engagement / Math.pow(ageHours + 2, 1.4);
        };
        return score(right) - score(left) || right.createdAt.getTime() - left.createdAt.getTime();
      });
      const start = (page - 1) * this.pageSize;
      rows = candidates.slice(start, start + this.pageSize + 1);
    }

    const hasMore = rows.length > this.pageSize;
    return {
      items: rows.slice(0, this.pageSize).map((post) => this.presentPost(post)),
      page,
      hasMore,
    };
  }

  async getSavedPosts(user: CommunityUser, page = 1) {
    const skip = (Math.max(1, page) - 1) * this.pageSize;
    const rows = await this.prisma.communityPost.findMany({
      where: { savedBy: { some: { userId: user.id } } },
      include: {
        author: { select: { id: true, username: true, name: true, imageUrl: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: user.id }, select: { id: true }, take: 1 },
        savedBy: { where: { userId: user.id }, select: { id: true }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: this.pageSize + 1,
    });
    return {
      items: rows.slice(0, this.pageSize).map((post) => this.presentPost(post)),
      page,
      hasMore: rows.length > this.pageSize,
    };
  }

  async getPost(user: CommunityUser, postId: string) {
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, username: true, name: true, imageUrl: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: user.id }, select: { id: true }, take: 1 },
        savedBy: { where: { userId: user.id }, select: { id: true }, take: 1 },
      },
    });
    if (!post) throw new NotFoundException('Post not found.');
    return this.presentPost(post);
  }

  async getMyPosts(user: CommunityUser, page = 1) {
    const currentPage = Math.max(1, Math.min(Number(page) || 1, 1000));
    const rows = await this.prisma.communityPost.findMany({
      where: { authorId: user.id },
      include: {
        author: { select: { id: true, username: true, name: true, imageUrl: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: user.id }, select: { id: true }, take: 1 },
        savedBy: { where: { userId: user.id }, select: { id: true }, take: 1 },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (currentPage - 1) * this.pageSize,
      take: this.pageSize + 1,
    });
    return {
      items: rows.slice(0, this.pageSize).map((post) => this.presentPost(post)),
      page: currentPage,
      hasMore: rows.length > this.pageSize,
    };
  }

  async createPost(user: CommunityUser, dto: CreateCommunityPostDto) {
    this.enforceRateLimit(user.id, 'post', 5, 10 * 60_000);
    const hashtags = [...new Set((dto.hashtags ?? []).filter((tag) => /^[\p{L}\p{N}_]{1,30}$/u.test(tag)))];
    if (dto.hashtags?.length !== hashtags.length) {
      throw new BadRequestException('Hashtags may contain only letters, numbers, and underscores.');
    }
    return this.prisma.communityPost.create({
      data: {
        authorId: user.id,
        title: dto.title || null,
        content: dto.content,
        symbol: dto.symbol || null,
        category: dto.category || null,
        sentiment: dto.sentiment ?? 'NEUTRAL',
        hashtags,
        imageUrl: dto.imageUrl || null,
      },
      include: { author: { select: { id: true, username: true, name: true, imageUrl: true } } },
    });
  }

  async updatePost(user: CommunityUser, postId: string, dto: UpdateCommunityPostDto) {
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    if (post.authorId !== user.id) throw new ForbiddenException('You can only edit your own posts.');
    const hashtags = dto.hashtags
      ? [...new Set(dto.hashtags.filter((tag) => /^[\p{L}\p{N}_]{1,30}$/u.test(tag)))]
      : undefined;
    if (dto.hashtags && hashtags?.length !== dto.hashtags.length) {
      throw new BadRequestException('Hashtags may contain only letters, numbers, and underscores.');
    }
    return this.prisma.communityPost.update({
      where: { id: postId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title || null } : {}),
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.symbol !== undefined ? { symbol: dto.symbol || null } : {}),
        ...(dto.category !== undefined ? { category: dto.category || null } : {}),
        ...(dto.sentiment !== undefined ? { sentiment: dto.sentiment } : {}),
        ...(hashtags ? { hashtags } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl || null } : {}),
      },
      include: { author: { select: { id: true, username: true, name: true, imageUrl: true } } },
    });
  }

  async deletePost(user: CommunityUser, postId: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    if (post.authorId !== user.id) throw new ForbiddenException('You can only delete your own posts.');
    await this.prisma.communityPost.delete({ where: { id: postId } });
    return { deleted: true };
  }

  async uploadImage(user: CommunityUser, file?: UploadedImage) {
    this.enforceRateLimit(user.id, 'upload', 10, 60 * 60_000);
    if (!file?.buffer?.length) throw new BadRequestException('Choose an image to upload.');
    if (file.size > 4 * 1024 * 1024) throw new BadRequestException('Images must be 4 MB or smaller.');

    const types = [
      { mime: 'image/png', extension: '.png', signature: (data: Buffer) => data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
      { mime: 'image/jpeg', extension: '.jpg', signature: (data: Buffer) => data[0] === 0xff && data[1] === 0xd8 && data[data.length - 2] === 0xff && data[data.length - 1] === 0xd9 },
      { mime: 'image/webp', extension: '.webp', signature: (data: Buffer) => data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' },
    ];
    const imageType = types.find((type) => type.mime === file.mimetype && type.signature(file.buffer));
    if (!imageType) {
      throw new BadRequestException('Upload a valid PNG, JPEG, or WebP image.');
    }

    await mkdir(this.mediaDirectory, { recursive: true });
    const filename = `${randomUUID()}${imageType.extension}`;
    await writeFile(join(this.mediaDirectory, filename), file.buffer, { flag: 'wx' });
    return { imageUrl: `/api/v1/community/media/${filename}` };
  }

  async readMedia(filename: string) {
    if (!/^[0-9a-f-]{36}\.(png|jpe?g|webp)$/i.test(filename)) {
      throw new NotFoundException('Image not found.');
    }
    const path = resolve(this.mediaDirectory, filename);
    if (!path.startsWith(`${this.mediaDirectory}\\`) && !path.startsWith(`${this.mediaDirectory}/`)) {
      throw new NotFoundException('Image not found.');
    }
    try {
      return {
        buffer: await readFile(path),
        contentType: filename.toLowerCase().endsWith('.png')
          ? 'image/png'
          : filename.toLowerCase().endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg',
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new NotFoundException('Image not found.');
      }
      throw error;
    }
  }

  async toggleLike(user: CommunityUser, postId: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    const like = await this.prisma.communityLike.upsert({
      where: { postId_userId: { postId, userId: user.id } },
      update: {},
      create: { postId, userId: user.id },
    });
    if (post.authorId !== user.id) {
      await this.prisma.communityNotification.upsert({
        where: { dedupeKey: `like:${like.id}` },
        update: {},
        create: {
          recipientId: post.authorId,
          actorId: user.id,
          postId,
          type: 'POST_LIKE',
          dedupeKey: `like:${like.id}`,
        },
      });
    }
    const likeCount = await this.prisma.communityLike.count({ where: { postId } });
    return { liked: true, likeCount };
  }

  async unlike(user: CommunityUser, postId: string) {
    await this.prisma.communityLike.deleteMany({ where: { postId, userId: user.id } });
    const likeCount = await this.prisma.communityLike.count({ where: { postId } });
    return { liked: false, likeCount };
  }

  async savePost(user: CommunityUser, postId: string) {
    const postExists = await this.prisma.communityPost.count({ where: { id: postId } });
    if (!postExists) throw new NotFoundException('Post not found.');
    await this.prisma.communitySavedPost.upsert({
      where: { postId_userId: { postId, userId: user.id } },
      update: {},
      create: { postId, userId: user.id },
    });
    return { saved: true };
  }

  async unsavePost(user: CommunityUser, postId: string) {
    await this.prisma.communitySavedPost.deleteMany({ where: { postId, userId: user.id } });
    return { saved: false };
  }

  async getComments(postId: string) {
    const postExists = await this.prisma.communityPost.count({ where: { id: postId } });
    if (!postExists) throw new NotFoundException('Post not found.');
    return this.prisma.communityComment.findMany({
      where: { postId, parentId: null },
      include: {
        author: { select: { id: true, username: true, name: true, imageUrl: true } },
        replies: {
          include: { author: { select: { id: true, username: true, name: true, imageUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async createComment(user: CommunityUser, postId: string, dto: CreateCommunityCommentDto) {
    this.enforceRateLimit(user.id, 'comment', 15, 5 * 60_000);
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    let recipientId = post.authorId;
    if (dto.parentId) {
      const parent = await this.prisma.communityComment.findUnique({ where: { id: dto.parentId } });
      if (!parent || parent.postId !== postId || parent.parentId !== null) {
        throw new BadRequestException('Replies must reference a top-level comment on the same post.');
      }
      recipientId = parent.authorId;
    }
    const comment = await this.prisma.communityComment.create({
      data: {
        postId,
        authorId: user.id,
        parentId: dto.parentId || null,
        content: dto.content,
      },
      include: { author: { select: { id: true, username: true, name: true, imageUrl: true } } },
    });
    if (recipientId !== user.id) {
      await this.prisma.communityNotification.create({
        data: {
          recipientId,
          actorId: user.id,
          postId,
          commentId: comment.id,
          type: dto.parentId ? 'COMMENT_REPLY' : 'POST_COMMENT',
        },
      });
    }
    return comment;
  }

  async updateComment(user: CommunityUser, commentId: string, content: string) {
    const comment = await this.prisma.communityComment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found.');
    if (comment.authorId !== user.id) throw new ForbiddenException('You can only edit your own comments.');
    return this.prisma.communityComment.update({ where: { id: commentId }, data: { content } });
  }

  async deleteComment(user: CommunityUser, commentId: string) {
    const comment = await this.prisma.communityComment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found.');
    if (comment.authorId !== user.id) throw new ForbiddenException('You can only delete your own comments.');
    await this.prisma.communityComment.deleteMany({ where: { parentId: commentId } });
    await this.prisma.communityComment.delete({ where: { id: commentId } });
    return { deleted: true };
  }

  async follow(user: CommunityUser, targetId: string) {
    if (user.id === targetId) throw new BadRequestException('You cannot follow yourself.');
    const target = await this.prisma.userProfile.findUnique({
      where: { id: targetId },
      select: { id: true, isSuspended: true },
    });
    if (!target || target.isSuspended) throw new NotFoundException('Community profile not found.');
    const follow = await this.prisma.communityFollow.upsert({
      where: { followerId_followedId: { followerId: user.id, followedId: targetId } },
      update: {},
      create: { followerId: user.id, followedId: targetId },
    });
    await this.prisma.communityNotification.upsert({
      where: { dedupeKey: `follow:${follow.id}` },
      update: {},
      create: {
        recipientId: targetId,
        actorId: user.id,
        type: 'NEW_FOLLOWER',
        dedupeKey: `follow:${follow.id}`,
      },
    });
    return { following: true };
  }

  async unfollow(user: CommunityUser, targetId: string) {
    await this.prisma.communityFollow.deleteMany({
      where: { followerId: user.id, followedId: targetId },
    });
    return { following: false };
  }

  async getProfile(viewer: CommunityUser, userId: string) {
    const profile = await this.prisma.userProfile.findFirst({
      where: { id: userId, isSuspended: false },
      select: {
        id: true,
        username: true,
        name: true,
        imageUrl: true,
        bio: true,
        createdAt: true,
        _count: {
          select: {
            communityPosts: true,
            communityFollows: true,
            communityFollowers: true,
          },
        },
      },
    });
    if (!profile) throw new NotFoundException('Community profile not found.');
    const [following, posts] = await Promise.all([
      this.prisma.communityFollow.findUnique({
        where: { followerId_followedId: { followerId: viewer.id, followedId: userId } },
        select: { id: true },
      }),
      this.prisma.communityPost.findMany({
        where: { authorId: userId },
        include: {
          author: { select: { id: true, username: true, name: true, imageUrl: true } },
          _count: { select: { likes: true, comments: true } },
          likes: { where: { userId: viewer.id }, select: { id: true }, take: 1 },
          savedBy: { where: { userId: viewer.id }, select: { id: true }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
        take: this.pageSize,
      }),
    ]);
    return {
      ...profile,
      followersCount: profile._count.communityFollowers,
      followingCount: profile._count.communityFollows,
      postCount: profile._count.communityPosts,
      isFollowing: Boolean(following),
      posts: posts.map((post) => this.presentPost(post)),
    };
  }

  async updateProfile(user: CommunityUser, dto: UpdateCommunityProfileDto) {
    return this.prisma.userProfile.update({
      where: { id: user.id },
      data: {
        ...(dto.username !== undefined ? { username: dto.username } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio || null } : {}),
      },
      select: { id: true, username: true, name: true, imageUrl: true, bio: true },
    });
  }

  async getOverview(user: CommunityUser) {
    const following = await this.prisma.communityFollow.findMany({
      where: { followerId: user.id },
      select: { followedId: true },
    });
    const excludedIds = [user.id, ...following.map(({ followedId }) => followedId)];
    const [recentPosts, topUsers, suggestedUsers] = await Promise.all([
      this.prisma.communityPost.findMany({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60_000) } },
        include: {
          author: { select: { id: true, username: true, name: true, imageUrl: true } },
          _count: { select: { likes: true, comments: true } },
          likes: { where: { userId: user.id }, select: { id: true }, take: 1 },
          savedBy: { where: { userId: user.id }, select: { id: true }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
      this.prisma.communityPost.groupBy({
        by: ['authorId'],
        _count: { authorId: true },
        orderBy: { _count: { authorId: 'desc' } },
        take: 5,
      }),
      this.prisma.userProfile.findMany({
        where: { isSuspended: false, id: { notIn: excludedIds } },
        select: { id: true, username: true, name: true, imageUrl: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    const authorIds = topUsers.map((entry) => entry.authorId);
    const contributors = authorIds.length
      ? await this.prisma.userProfile.findMany({
          where: { id: { in: authorIds }, isSuspended: false },
          select: { id: true, username: true, name: true, imageUrl: true },
        })
      : [];
    const contributorById = new Map(contributors.map((contributor) => [contributor.id, contributor]));
    const hashtagCounts = new Map<string, number>();
    const symbolCounts = new Map<string, number>();
    for (const post of recentPosts) {
      for (const hashtag of post.hashtags) {
        hashtagCounts.set(hashtag, (hashtagCounts.get(hashtag) ?? 0) + 1);
      }
      if (post.symbol) symbolCounts.set(post.symbol, (symbolCounts.get(post.symbol) ?? 0) + 1);
    }
    const trendingPosts = [...recentPosts]
      .sort((left, right) => {
        const score = (post: (typeof recentPosts)[number]) =>
          (post._count.likes * 2 + post._count.comments * 3) /
          Math.pow(Math.max(0, (Date.now() - post.createdAt.getTime()) / 3_600_000) + 2, 1.4);
        return score(right) - score(left);
      })
      .slice(0, 3)
      .map((post) => this.presentPost(post));

    return {
      trendingStocks: [...symbolCounts.entries()]
        .sort((left, right) => right[1] - left[1])
        .slice(0, 8)
        .map(([symbol, discussions]) => ({ symbol, discussions })),
      popularHashtags: [...hashtagCounts.entries()]
        .sort((left, right) => right[1] - left[1])
        .slice(0, 8)
        .map(([hashtag, posts]) => ({ hashtag, posts })),
      topContributors: topUsers.flatMap((entry) => {
        const profile = contributorById.get(entry.authorId);
        return profile ? [{ ...profile, posts: entry._count.authorId }] : [];
      }),
      suggestedUsers,
      highlights: trendingPosts,
    };
  }

  async createReport(user: CommunityUser, targetType: 'POST' | 'COMMENT', targetId: string, dto: CreateCommunityReportDto) {
    this.enforceRateLimit(user.id, 'report', 10, 60 * 60_000);
    const exists = targetType === 'POST'
      ? await this.prisma.communityPost.count({ where: { id: targetId } })
      : await this.prisma.communityComment.count({ where: { id: targetId } });
    if (!exists) throw new NotFoundException('Reported content not found.');
    return this.prisma.communityReport.upsert({
      where: { reporterId_targetType_targetId: { reporterId: user.id, targetType, targetId } },
      update: {},
      create: {
        reporterId: user.id,
        targetType,
        targetId,
        reason: dto.reason,
        details: dto.details || null,
      },
      select: { id: true, status: true, createdAt: true },
    });
  }

  async getNotifications(user: CommunityUser, page = 1) {
    const [notifications, unreadCount] = await Promise.all([
      this.prisma.communityNotification.findMany({
        where: { recipientId: user.id },
        include: {
          actor: { select: { id: true, username: true, name: true, imageUrl: true } },
          post: { select: { id: true, title: true, content: true } },
          comment: { select: { id: true, content: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Math.max(1, page) - 1) * this.pageSize,
        take: this.pageSize,
      }),
      this.prisma.communityNotification.count({ where: { recipientId: user.id, readAt: null } }),
    ]);
    return { items: notifications, unreadCount, page };
  }

  async markNotificationRead(user: CommunityUser, notificationId?: string) {
    const result = await this.prisma.communityNotification.updateMany({
      where: {
        recipientId: user.id,
        readAt: null,
        ...(notificationId ? { id: notificationId } : {}),
      },
      data: { readAt: new Date() },
    });
    if (notificationId && result.count === 0) {
      const exists = await this.prisma.communityNotification.count({
        where: { id: notificationId, recipientId: user.id },
      });
      if (!exists) throw new NotFoundException('Notification not found.');
    }
    return { updated: result.count };
  }

  async getModerationReports(user: CommunityUser, page = 1) {
    this.requireAdmin(user);
    const [items, openCount] = await Promise.all([
      this.prisma.communityReport.findMany({
        include: {
          reporter: { select: { id: true, username: true, name: true } },
          moderator: { select: { id: true, username: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Math.max(1, page) - 1) * this.pageSize,
        take: this.pageSize,
      }),
      this.prisma.communityReport.count({ where: { status: 'OPEN' } }),
    ]);
    const postIds = items.filter((report) => report.targetType === 'POST').map((report) => report.targetId);
    const commentIds = items
      .filter((report) => report.targetType === 'COMMENT')
      .map((report) => report.targetId);
    const [posts, comments] = await Promise.all([
      this.prisma.communityPost.findMany({
        where: { id: { in: postIds } },
        select: {
          id: true,
          title: true,
          content: true,
          author: { select: { id: true, username: true, name: true } },
        },
      }),
      this.prisma.communityComment.findMany({
        where: { id: { in: commentIds } },
        select: {
          id: true,
          postId: true,
          content: true,
          author: { select: { id: true, username: true, name: true } },
        },
      }),
    ]);
    const postById = new Map(posts.map((post) => [post.id, post]));
    const commentById = new Map(comments.map((comment) => [comment.id, comment]));
    return {
      items: items.map((report) => ({
        ...report,
        target:
          report.targetType === 'POST'
            ? postById.get(report.targetId) ?? null
            : commentById.get(report.targetId) ?? null,
      })),
      openCount,
      page,
    };
  }

  async getModerationPosts(user: CommunityUser, page = 1) {
    this.requireAdmin(user);
    const items = await this.prisma.communityPost.findMany({
      include: {
        author: { select: { id: true, username: true, name: true, imageUrl: true } },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Math.max(1, page) - 1) * this.pageSize,
      take: this.pageSize,
    });
    return {
      items: items.map(({ _count, ...post }) => ({
        ...post,
        likeCount: _count.likes,
        commentCount: _count.comments,
        isLiked: false,
        isSaved: false,
      })),
      page,
    };
  }

  async reviewReport(user: CommunityUser, reportId: string, dto: ReviewCommunityReportDto) {
    this.requireAdmin(user);
    const report = await this.prisma.communityReport.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Report not found.');
    return this.prisma.communityReport.update({
      where: { id: reportId },
      data: {
        status: dto.status,
        moderatorId: user.id,
        moderatorNote: dto.moderatorNote || null,
        reviewedAt: new Date(),
      },
    });
  }

  async moderateDeletePost(user: CommunityUser, postId: string) {
    this.requireAdmin(user);
    const result = await this.prisma.communityPost.deleteMany({ where: { id: postId } });
    if (!result.count) throw new NotFoundException('Post not found.');
    return { deleted: true };
  }

  async moderateDeleteComment(user: CommunityUser, commentId: string) {
    this.requireAdmin(user);
    const result = await this.prisma.communityComment.deleteMany({ where: { id: commentId } });
    if (!result.count) throw new NotFoundException('Comment not found.');
    return { deleted: true };
  }

  async setUserSuspension(user: CommunityUser, targetId: string, dto: SuspendCommunityUserDto) {
    this.requireAdmin(user);
    if (targetId === user.id) throw new ForbiddenException('Administrators cannot suspend themselves.');
    const target = await this.prisma.userProfile.findUnique({ where: { id: targetId } });
    if (!target) throw new NotFoundException('User not found.');
    if (['ADMIN', 'SUPER_ADMIN'].includes(target.role) && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only a super administrator can suspend an administrator.');
    }
    return this.prisma.userProfile.update({
      where: { id: targetId },
      data: {
        isSuspended: dto.suspended,
        suspendedAt: dto.suspended ? new Date() : null,
        suspensionReason: dto.suspended ? dto.reason || null : null,
      },
      select: { id: true, isSuspended: true, suspendedAt: true, suspensionReason: true },
    });
  }

  async getModerationActivity(user: CommunityUser) {
    this.requireAdmin(user);
    const [posts, comments, openReports, suspendedUsers] = await Promise.all([
      this.prisma.communityPost.count(),
      this.prisma.communityComment.count(),
      this.prisma.communityReport.count({ where: { status: 'OPEN' } }),
      this.prisma.userProfile.count({ where: { isSuspended: true } }),
    ]);
    return { posts, comments, openReports, suspendedUsers };
  }

  private presentPost<T extends {
    _count: { likes: number; comments: number };
    likes: Array<{ id: string }>;
    savedBy: Array<{ id: string }>;
  }>(post: T) {
    const { _count, likes, savedBy, ...data } = post;
    return {
      ...data,
      likeCount: _count.likes,
      commentCount: _count.comments,
      isLiked: likes.length > 0,
      isSaved: savedBy.length > 0,
    };
  }

  private requireAdmin(user: CommunityUser) {
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Administrator access is required.');
    }
  }

  private enforceRateLimit(userId: string, action: string, limit: number, windowMs: number) {
    const now = Date.now();
    const key = `${userId}:${action}`;
    const timestamps = (this.actionWindows.get(key) ?? []).filter((at) => now - at < windowMs);
    if (timestamps.length >= limit) {
      throw new HttpException(
        'You are doing that too often. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    timestamps.push(now);
    this.actionWindows.set(key, timestamps);
    if (this.actionWindows.size > 2000) {
      for (const [entryKey, values] of this.actionWindows) {
        if (values.every((at) => now - at >= 60 * 60_000)) this.actionWindows.delete(entryKey);
      }
    }
  }
}
