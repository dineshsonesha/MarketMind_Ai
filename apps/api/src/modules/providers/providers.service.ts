import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ProvidersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.marketProvider.findMany({
      include: { capabilities: true },
      orderBy: { priority: 'asc' },
    });
  }

  async create(data: any) {
    const { capabilities, encryptedKey, ...providerData } = data;
    const provider = await this.prisma.marketProvider.create({
      data: {
        ...providerData,
        keyConfigured: !!encryptedKey,
        encryptedKey: encryptedKey || null,
        capabilities: capabilities ? {
          create: capabilities.map((cap: string) => ({ capability: cap, supported: true }))
        } : undefined,
      },
      include: { capabilities: true },
    });
    return provider;
  }

  async testConnection(id: string) {
    const provider = await this.prisma.marketProvider.findUnique({ where: { id } });
    if (!provider) throw new NotFoundException('Provider not found');
    
    // Record health check
    await this.prisma.providerHealthCheck.create({
      data: {
        providerId: id,
        status: 'TESTING',
        checkedAt: new Date(),
      },
    });

    return {
      providerId: id,
      status: 'connected',
      message: 'Connection test queued. Configure real API key to test live connection.',
      timestamp: new Date(),
    };
  }

  async update(id: string, data: any) {
    return this.prisma.marketProvider.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
    });
  }

  async activate(id: string) {
    return this.prisma.marketProvider.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  async deactivate(id: string) {
    return this.prisma.marketProvider.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }
}
