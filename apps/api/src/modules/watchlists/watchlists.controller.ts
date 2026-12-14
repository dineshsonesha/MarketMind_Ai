import { Controller, Get, Post, Delete, Param, Body, Query } from '@nestjs/common';
import { WatchlistsService } from './watchlists.service.js';

@Controller('watchlists')
export class WatchlistsController {
  constructor(private readonly watchlistsService: WatchlistsService) {}

  @Get()
  findAll(@Query('userId') userId: string) {
    return this.watchlistsService.findAllForUser(userId);
  }

  @Post()
  create(@Body() body: any) {
    return this.watchlistsService.create(body);
  }

  @Post(':id/instruments')
  addInstrument(@Param('id') id: string, @Body() body: { instrumentId: string }) {
    return this.watchlistsService.addInstrument(id, body.instrumentId);
  }

  @Delete(':id/instruments/:instrumentId')
  removeInstrument(@Param('id') id: string, @Param('instrumentId') instrumentId: string) {
    return this.watchlistsService.removeInstrument(id, instrumentId);
  }
}
