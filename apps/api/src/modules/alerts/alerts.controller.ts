import { Controller, Get, Post, Delete, Param, Body, Query } from '@nestjs/common';
import { AlertsService } from './alerts.service.js';

@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  findAll(@Query('userId') userId: string) {
    return this.alertsService.findAllForUser(userId);
  }

  @Post()
  create(@Body() body: any) {
    return this.alertsService.create(body);
  }

  @Delete(':id')
  cancel(@Param('id') id: string) {
    return this.alertsService.cancel(id);
  }
}
