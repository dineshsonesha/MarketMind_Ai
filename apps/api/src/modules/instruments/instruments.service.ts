import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class InstrumentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: any) {
    const { category, assetType, search, page = 1, limit = 20 } = query;
    const where: any = { status: 'ACTIVE' };
    if (assetType) where.assetType = assetType;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { symbol: { contains: search, mode: 'insensitive' } },
    ];
    if (category) where.categories = { some: { category: { slug: category } } };

    const [items, total] = await Promise.all([
      this.prisma.instrument.findMany({
        where,
        include: { categories: { include: { category: true } } },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { name: 'asc' },
      }),
      this.prisma.instrument.count({ where }),
    ]);

    return { items, total, page: Number(page), limit: Number(limit) };
  }

  async search(q: string) {
    if (!q) return [];
    return this.prisma.instrument.findMany({
      where: {
        status: 'ACTIVE',
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { symbol: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 10,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const instrument = await this.prisma.instrument.findUnique({
      where: { id },
      include: {
        categories: { include: { category: true } },
        providerMaps: { include: { provider: true } },
      },
    });
    if (!instrument) throw new NotFoundException('Instrument not found');
    if (instrument.status !== 'ACTIVE') throw new ForbiddenException('Instrument is not available');
    return instrument;
  }

  async adminFindAll(query: any) {
    const { status, assetType, search, page = 1, limit = 20 } = query;
    const where: any = {};
    if (status) where.status = status;
    if (assetType) where.assetType = assetType;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { symbol: { contains: search, mode: 'insensitive' } },
    ];

    const [items, total] = await Promise.all([
      this.prisma.instrument.findMany({
        where,
        include: { categories: { include: { category: true } }, providerMaps: { include: { provider: true } } },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.instrument.count({ where }),
    ]);

    return { items, total, page: Number(page), limit: Number(limit) };
  }

  async create(data: any) {
    const { categoryIds, providerMappings, ...instrumentData } = data;
    return this.prisma.instrument.create({
      data: {
        ...instrumentData,
        status: 'PENDING',
        categories: categoryIds ? {
          create: categoryIds.map((id: string) => ({ categoryId: id }))
        } : undefined,
      },
      include: { categories: { include: { category: true } } },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.instrument.update({ where: { id }, data });
  }

  async activate(id: string) {
    return this.prisma.instrument.update({ where: { id }, data: { status: 'ACTIVE' } });
  }

  async block(id: string) {
    return this.prisma.instrument.update({ where: { id }, data: { status: 'BLOCKED' } });
  }

  async archive(id: string) {
    return this.prisma.instrument.update({ where: { id }, data: { status: 'ARCHIVED' } });
  }
}
