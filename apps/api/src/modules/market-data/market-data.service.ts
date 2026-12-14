import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class MarketDataService {
  constructor(private prisma: PrismaService) {}

  async getLatestQuote(instrumentId: string) {
    const quote = await this.prisma.marketQuote.findFirst({
      where: { instrumentId },
      orderBy: { receivedAt: 'desc' },
    });
    return quote || { instrumentId, dataMode: 'DEMO', message: 'No quote data available. Configure a provider to fetch live data.' };
  }

  async getCandles(instrumentId: string, query: any) {
    const { interval = '1D', limit = 100 } = query;
    const candles = await this.prisma.historicalCandle.findMany({
      where: { instrumentId, interval },
      orderBy: { timestamp: 'asc' },
      take: Number(limit),
    });
    return { instrumentId, interval, candles, dataMode: candles.length > 0 ? 'HISTORICAL' : 'DEMO' };
  }

  async getMarketIndices() {
    return {
      dataMode: 'DEMO',
      message: 'Configure market data provider to see live indices',
      indices: [
        { symbol: 'NIFTY50', name: 'NIFTY 50', price: 24500, change: 0.5, changePercent: 0.5 },
        { symbol: 'SENSEX', name: 'BSE SENSEX', price: 80000, change: 0.4, changePercent: 0.4 },
        { symbol: 'BANKNIFTY', name: 'BANK NIFTY', price: 52000, change: -0.2, changePercent: -0.2 },
      ],
    };
  }
}
