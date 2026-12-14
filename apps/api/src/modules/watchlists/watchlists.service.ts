import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class WatchlistsService {
  constructor(private prisma: PrismaService) {}

  async findAllForUser(userId: string) {
    return this.prisma.watchlist.findMany({
      where: { userId },
      include: { items: { include: { instrument: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: any) {
    return this.prisma.watchlist.create({ data });
  }

  async addInstrument(watchlistId: string, instrumentId: string) {
    return this.prisma.watchlistItem.create({ data: { watchlistId, instrumentId } });
  }

  async removeInstrument(watchlistId: string, instrumentId: string) {
    return this.prisma.watchlistItem.deleteMany({ where: { watchlistId, instrumentId } });
  }
}
