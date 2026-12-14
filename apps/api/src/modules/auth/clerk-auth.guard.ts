import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { UserProfile } from '@prisma/client';
import { AuthService } from './auth.service.js';

export type AuthenticatedRequest = Request & { user: UserProfile };

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.user = await this.authService.verifyAndGetUser(request.headers.authorization);
    return true;
  }
}
