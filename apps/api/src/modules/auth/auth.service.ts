import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async handleClerkWebhook(body: any, headers: any) {
    const { type, data } = body;
    
    if (type === 'user.created' || type === 'user.updated') {
      const { id, email_addresses, first_name, last_name, image_url } = data;
      const email = email_addresses?.[0]?.email_address;
      if (!email) return { status: 'skipped' };

      await this.prisma.userProfile.upsert({
        where: { clerkId: id },
        create: {
          clerkId: id,
          email,
          name: [first_name, last_name].filter(Boolean).join(' ') || null,
          imageUrl: image_url || null,
          username: data.username || null,
        },
        update: {
          email,
          name: [first_name, last_name].filter(Boolean).join(' ') || null,
          imageUrl: image_url || null,
          username: data.username || null,
        },
      });
    }

    return { status: 'ok' };
  }

  async verifyAndGetUser(authHeader?: string) {
    const token = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('A valid Clerk session token is required.');

    const secretKey = this.config.get<string>('CLERK_SECRET_KEY');
    if (!secretKey) {
      throw new ServiceUnavailableException('Clerk authentication is not configured on the API.');
    }

    let claims: Awaited<ReturnType<typeof verifyToken>>;
    try {
      claims = await verifyToken(token, {
        secretKey,
        authorizedParties: [this.config.get<string>('WEB_URL', 'http://localhost:3000')],
      });
    } catch {
      throw new UnauthorizedException('The Clerk session token is invalid or expired.');
    }

    if (typeof claims.sub !== 'string') {
      throw new UnauthorizedException('The Clerk session does not identify a user.');
    }

    let user = await this.prisma.userProfile.findUnique({
      where: { clerkId: claims.sub },
    });
    if (!user) {
      user = await this.syncClerkUser(claims.sub, secretKey);
    }
    if (user.isSuspended) {
      throw new ForbiddenException('This account is suspended from the community.');
    }
    return user;
  }

  private async syncClerkUser(clerkId: string, secretKey: string) {
    try {
      const clerk = createClerkClient({ secretKey });
      const clerkUser = await clerk.users.getUser(clerkId);
      const email =
        clerkUser.emailAddresses.find((entry) => entry.id === clerkUser.primaryEmailAddressId)
          ?.emailAddress ??
        clerkUser.emailAddresses[0]?.emailAddress ??
        `${clerkId}@clerk.local`;
      const name =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
        clerkUser.username ||
        null;
      const imageUrl = clerkUser.imageUrl || null;
      const username = clerkUser.username || null;

      const existingByEmail = await this.prisma.userProfile.findUnique({
        where: { email },
      });
      if (existingByEmail) {
        return await this.prisma.userProfile.update({
          where: { id: existingByEmail.id },
          data: { clerkId, name, imageUrl },
        });
      }

      const usernameTaken = username
        ? await this.prisma.userProfile.findUnique({ where: { username }, select: { id: true } })
        : null;

      const existingByClerk = await this.prisma.userProfile.findUnique({
        where: { clerkId },
      });
      if (existingByClerk) {
        return await this.prisma.userProfile.update({
          where: { id: existingByClerk.id },
          data: { email, name, imageUrl },
        });
      }

      return await this.prisma.userProfile.create({
        data: {
          clerkId,
          email,
          name,
          imageUrl,
          username: usernameTaken ? null : username,
        },
      });
    } catch {
      throw new UnauthorizedException('Unable to synchronize your Clerk account profile.');
    }
  }
}
