import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  async findAllForUser(userId: string) {
    return this.prisma.targetAlert.findMany({
      where: { userId },
      include: { instrument: true, events: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: any) {
    return this.prisma.targetAlert.create({ data: { ...data, status: 'ACTIVE' } });
  }

  async cancel(id: string) {
    return this.prisma.targetAlert.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async evaluateAlerts(instrumentId: string, currentPrice: number, previousPrice: number) {
    const activeAlerts = await this.prisma.targetAlert.findMany({
      where: { instrumentId, status: 'ACTIVE' },
    });

    for (const alert of activeAlerts) {
      let triggered = false;
      if (alert.direction === 'ABOVE' && previousPrice < alert.targetPrice && currentPrice >= alert.targetPrice) {
        triggered = true;
      } else if (alert.direction === 'BELOW' && previousPrice > alert.targetPrice && currentPrice <= alert.targetPrice) {
        triggered = true;
      }

      if (triggered) {
        await this.prisma.targetAlert.update({
          where: { id: alert.id },
          data: { status: 'TRIGGERED', triggeredAt: new Date() },
        });
        await this.prisma.alertEvent.create({
          data: {
            alertId: alert.id,
            priceAtTrigger: currentPrice,
            dataMode: 'REALTIME',
          },
        });
      }
    }
  }
}
