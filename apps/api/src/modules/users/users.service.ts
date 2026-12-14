import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.userProfile.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async findOne(id: string) {
    return this.prisma.userProfile.findUnique({ where: { id } });
  }
}
