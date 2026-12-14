import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UserProfile } from '@prisma/client';
import {
  CommunityFeedQueryDto,
  CreateCommunityCommentDto,
  CreateCommunityPostDto,
  CreateCommunityReportDto,
  ReviewCommunityReportDto,
  SuspendCommunityUserDto,
  UpdateCommunityProfileDto,
  UpdateCommunityPostDto,
} from './community.dto.js';
import { CommunityService } from './community.service.js';

@UseGuards(ClerkAuthGuard)
@Controller('community')
export class CommunityController {
  constructor(private readonly community: CommunityService) {}

  @Get('overview')
  getOverview(@CurrentUser() user: UserProfile) {
    return this.community.getOverview(user);
  }

  @Get('posts')
  getFeed(@CurrentUser() user: UserProfile, @Query() query: CommunityFeedQueryDto) {
    return this.community.getFeed(user, query);
  }

  @Get('posts/mine')
  getMyPosts(
    @CurrentUser() user: UserProfile,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.community.getMyPosts(user, page);
  }

  @Get('posts/saved')
  getSavedPosts(
    @CurrentUser() user: UserProfile,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.community.getSavedPosts(user, page);
  }

  @Get('posts/:postId')
  getPost(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.getPost(user, postId);
  }

  @Post('posts')
  createPost(@CurrentUser() user: UserProfile, @Body() dto: CreateCommunityPostDto) {
    return this.community.createPost(user, dto);
  }

  @Patch('posts/:postId')
  updatePost(
    @CurrentUser() user: UserProfile,
    @Param('postId') postId: string,
    @Body() dto: UpdateCommunityPostDto,
  ) {
    return this.community.updatePost(user, postId, dto);
  }

  @Delete('posts/:postId')
  deletePost(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.deletePost(user, postId);
  }

  @Post('posts/:postId/like')
  like(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.toggleLike(user, postId);
  }

  @Delete('posts/:postId/like')
  unlike(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.unlike(user, postId);
  }

  @Post('posts/:postId/save')
  save(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.savePost(user, postId);
  }

  @Delete('posts/:postId/save')
  unsave(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.unsavePost(user, postId);
  }

  @Get('posts/:postId/comments')
  getComments(@Param('postId') postId: string) {
    return this.community.getComments(postId);
  }

  @Post('posts/:postId/comments')
  createComment(
    @CurrentUser() user: UserProfile,
    @Param('postId') postId: string,
    @Body() dto: CreateCommunityCommentDto,
  ) {
    return this.community.createComment(user, postId, dto);
  }

  @Post('posts/:postId/report')
  reportPost(
    @CurrentUser() user: UserProfile,
    @Param('postId') postId: string,
    @Body() dto: CreateCommunityReportDto,
  ) {
    return this.community.createReport(user, 'POST', postId, dto);
  }

  @Patch('comments/:commentId')
  updateComment(
    @CurrentUser() user: UserProfile,
    @Param('commentId') commentId: string,
    @Body() dto: CreateCommunityCommentDto,
  ) {
    return this.community.updateComment(user, commentId, dto.content);
  }

  @Delete('comments/:commentId')
  deleteComment(@CurrentUser() user: UserProfile, @Param('commentId') commentId: string) {
    return this.community.deleteComment(user, commentId);
  }

  @Post('comments/:commentId/report')
  reportComment(
    @CurrentUser() user: UserProfile,
    @Param('commentId') commentId: string,
    @Body() dto: CreateCommunityReportDto,
  ) {
    return this.community.createReport(user, 'COMMENT', commentId, dto);
  }

  @Post('users/:userId/follow')
  follow(@CurrentUser() user: UserProfile, @Param('userId') userId: string) {
    return this.community.follow(user, userId);
  }

  @Delete('users/:userId/follow')
  unfollow(@CurrentUser() user: UserProfile, @Param('userId') userId: string) {
    return this.community.unfollow(user, userId);
  }

  @Get('profiles/:userId')
  getProfile(@CurrentUser() user: UserProfile, @Param('userId') userId: string) {
    return this.community.getProfile(user, userId);
  }

  @Put('profile')
  updateProfile(@CurrentUser() user: UserProfile, @Body() dto: UpdateCommunityProfileDto) {
    return this.community.updateProfile(user, dto);
  }

  @Post('uploads')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 4 * 1024 * 1024 } }))
  uploadImage(@CurrentUser() user: UserProfile, @UploadedFile() file?: { buffer: Buffer; mimetype: string; size: number }) {
    return this.community.uploadImage(user, file);
  }

  @Get('notifications')
  notifications(
    @CurrentUser() user: UserProfile,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.community.getNotifications(user, page);
  }

  @Patch('notifications/read')
  markAllRead(@CurrentUser() user: UserProfile) {
    return this.community.markNotificationRead(user);
  }

  @Patch('notifications/:notificationId/read')
  markRead(
    @CurrentUser() user: UserProfile,
    @Param('notificationId') notificationId: string,
  ) {
    return this.community.markNotificationRead(user, notificationId);
  }

  @Get('admin/activity')
  moderationActivity(@CurrentUser() user: UserProfile) {
    return this.community.getModerationActivity(user);
  }

  @Get('admin/posts')
  moderationPosts(
    @CurrentUser() user: UserProfile,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.community.getModerationPosts(user, page);
  }

  @Delete('admin/posts/:postId')
  moderateDeletePost(@CurrentUser() user: UserProfile, @Param('postId') postId: string) {
    return this.community.moderateDeletePost(user, postId);
  }

  @Delete('admin/comments/:commentId')
  moderateDeleteComment(
    @CurrentUser() user: UserProfile,
    @Param('commentId') commentId: string,
  ) {
    return this.community.moderateDeleteComment(user, commentId);
  }

  @Get('admin/reports')
  reports(
    @CurrentUser() user: UserProfile,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.community.getModerationReports(user, page);
  }

  @Patch('admin/reports/:reportId')
  reviewReport(
    @CurrentUser() user: UserProfile,
    @Param('reportId') reportId: string,
    @Body() dto: ReviewCommunityReportDto,
  ) {
    return this.community.reviewReport(user, reportId, dto);
  }

  @Patch('admin/users/:userId/suspension')
  suspendUser(
    @CurrentUser() user: UserProfile,
    @Param('userId') userId: string,
    @Body() dto: SuspendCommunityUserDto,
  ) {
    return this.community.setUserSuspension(user, userId, dto);
  }
}

@Controller('community/media')
export class CommunityMediaController {
  constructor(private readonly community: CommunityService) {}

  @Get(':filename')
  async getImage(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const media = await this.community.readMedia(filename);
    response.set({
      'Content-Type': media.contentType,
      'Content-Length': String(media.buffer.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    });
    return new StreamableFile(media.buffer);
  }
}
