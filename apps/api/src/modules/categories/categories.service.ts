import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAllActive() {
    return this.prisma.instrumentCategory.findMany({
      where: { isActive: true, isVisible: true },
      include: { _count: { select: { instruments: { where: { instrument: { status: 'ACTIVE' } } } } } },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findAll() {
    return this.prisma.instrumentCategory.findMany({
      include: { _count: { select: { instruments: true } } },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findBySlug(slug: string, query: any) {
    const { page = 1, limit = 20 } = query;
    const category = await this.prisma.instrumentCategory.findUnique({
      where: { slug },
      include: {
        instruments: {
          where: { instrument: { status: 'ACTIVE' } },
          include: { instrument: true },
          skip: (Number(page) - 1) * Number(limit),
          take: Number(limit),
        },
        _count: { select: { instruments: { where: { instrument: { status: 'ACTIVE' } } } } },
      },
    });
    return category;
  }

  async create(data: any) {
    const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    return this.prisma.instrumentCategory.create({ data: { ...data, slug } });
  }

  async update(id: string, data: any) {
    return this.prisma.instrumentCategory.update({ where: { id }, data });
  }

  async assignInstruments(categoryId: string, instrumentIds: string[]) {
    await Promise.all(
      [...new Set(instrumentIds)].map((instrumentId) =>
        this.prisma.instrumentCategoryMapping.upsert({
          where: { instrumentId_categoryId: { instrumentId, categoryId } },
          update: {},
          create: { instrumentId, categoryId },
        }),
      ),
    );
    return { assigned: instrumentIds.length };
  }

  async removeInstrument(categoryId: string, instrumentId: string) {
    await this.prisma.instrumentCategoryMapping.delete({
      where: { instrumentId_categoryId: { instrumentId, categoryId } },
    });
    return { removed: true };
  }
}
