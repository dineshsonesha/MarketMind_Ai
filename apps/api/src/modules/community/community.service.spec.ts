import { CommunityService } from './community.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('CommunityService', () => {
  const member = { id: 'member-1', role: 'USER' as const };
  const author = { id: 'author-1', role: 'USER' as const };
  const prisma = {
    communityPost: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    communityComment: {
      create: vi.fn(),
      findUnique: vi.fn(),
      deleteMany: vi.fn(),
      delete: vi.fn(),
    },
    communityLike: {
      upsert: vi.fn(),
      count: vi.fn(),
    },
    communityFollow: {
      upsert: vi.fn(),
    },
    communityNotification: {
      upsert: vi.fn(),
      create: vi.fn(),
    },
    userProfile: {
      findUnique: vi.fn(),
    },
  };
  let service: CommunityService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CommunityService(prisma as unknown as PrismaService);
  });

  it('creates a post under the authenticated member', async () => {
    const created = { id: 'post-1', authorId: member.id, content: 'Market notes' };
    prisma.communityPost.create.mockResolvedValue(created);

    await expect(
      service.createPost(member, { content: 'Market notes', hashtags: ['markets'] }),
    ).resolves.toBe(created);

    expect(prisma.communityPost.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          authorId: member.id,
          content: 'Market notes',
          hashtags: ['markets'],
        }),
      }),
    );
  });

  it('limits the my-posts query to the authenticated author', async () => {
    prisma.communityPost.findMany.mockResolvedValue([]);

    await expect(service.getMyPosts(member, 2)).resolves.toEqual({
      items: [],
      page: 2,
      hasMore: false,
    });

    expect(prisma.communityPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { authorId: member.id },
        skip: 20,
      }),
    );
  });

  it('creates a comment and notifies the post author', async () => {
    const created = { id: 'comment-1', postId: 'post-1', authorId: member.id };
    prisma.communityPost.findUnique.mockResolvedValue({ id: 'post-1', authorId: author.id });
    prisma.communityComment.create.mockResolvedValue(created);

    await expect(
      service.createComment(member, 'post-1', { content: 'Useful analysis' }),
    ).resolves.toBe(created);

    expect(prisma.communityNotification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          recipientId: author.id,
          actorId: member.id,
          postId: 'post-1',
          commentId: created.id,
          type: 'POST_COMMENT',
        }),
      }),
    );
  });

  it('deletes replies before deleting their parent comment', async () => {
    prisma.communityComment.findUnique.mockResolvedValue({
      id: 'comment-1',
      authorId: member.id,
    });

    await expect(service.deleteComment(member, 'comment-1')).resolves.toEqual({ deleted: true });

    expect(prisma.communityComment.deleteMany).toHaveBeenCalledWith({
      where: { parentId: 'comment-1' },
    });
    expect(prisma.communityComment.delete).toHaveBeenCalledWith({
      where: { id: 'comment-1' },
    });
  });

  it('uses the unique like upsert and records a notification', async () => {
    prisma.communityPost.findUnique.mockResolvedValue({ id: 'post-1', authorId: author.id });
    prisma.communityLike.upsert.mockResolvedValue({ id: 'like-1' });
    prisma.communityLike.count.mockResolvedValue(1);

    await expect(service.toggleLike(member, 'post-1')).resolves.toEqual({
      liked: true,
      likeCount: 1,
    });

    expect(prisma.communityLike.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { postId_userId: { postId: 'post-1', userId: member.id } },
      }),
    );
    expect(prisma.communityNotification.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ recipientId: author.id, type: 'POST_LIKE' }),
      }),
    );
  });

  it('creates a unique follow and notifies the followed member', async () => {
    prisma.userProfile.findUnique.mockResolvedValue({ id: author.id, isSuspended: false });
    prisma.communityFollow.upsert.mockResolvedValue({ id: 'follow-1' });

    await expect(service.follow(member, author.id)).resolves.toEqual({ following: true });

    expect(prisma.communityFollow.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { followerId_followedId: { followerId: member.id, followedId: author.id } },
      }),
    );
    expect(prisma.communityNotification.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          recipientId: author.id,
          type: 'NEW_FOLLOWER',
        }),
      }),
    );
  });
});
