import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [userCount, instrumentCount, activeInstruments, blockedInstruments, pendingInstruments, categoryCount, providerCount] = await Promise.all([
      this.prisma.userProfile.count(),
      this.prisma.instrument.count(),
      this.prisma.instrument.count({ where: { status: 'ACTIVE' } }),
      this.prisma.instrument.count({ where: { status: 'BLOCKED' } }),
      this.prisma.instrument.count({ where: { status: 'PENDING' } }),
      this.prisma.instrumentCategory.count(),
      this.prisma.marketProvider.count({ where: { status: 'ACTIVE' } }),
    ]);

    return {
      users: { total: userCount },
      instruments: { total: instrumentCount, active: activeInstruments, blocked: blockedInstruments, pending: pendingInstruments },
      categories: { total: categoryCount },
      providers: { active: providerCount },
    };
  }
}
