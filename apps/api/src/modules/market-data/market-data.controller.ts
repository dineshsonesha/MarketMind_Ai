import { Controller, Get, Param, Query } from '@nestjs/common';
import { MarketDataService } from './market-data.service.js';

@Controller('market-data')
export class MarketDataController {
  constructor(private readonly marketDataService: MarketDataService) {}

  @Get(':instrumentId/quote')
  getQuote(@Param('instrumentId') instrumentId: string) {
    return this.marketDataService.getLatestQuote(instrumentId);
  }

  @Get(':instrumentId/candles')
  getCandles(@Param('instrumentId') instrumentId: string, @Query() query: any) {
    return this.marketDataService.getCandles(instrumentId, query);
  }

  @Get('overview/indices')
  getMarketIndices() {
    return this.marketDataService.getMarketIndices();
  }
}
