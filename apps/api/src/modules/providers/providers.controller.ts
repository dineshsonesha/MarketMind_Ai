import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProvidersService } from './providers.service.js';

@Controller('admin/providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get()
  findAll() {
    return this.providersService.findAll();
  }

  @Post()
  create(@Body() body: any) {
    return this.providersService.create(body);
  }

  @Post(':id/test')
  testConnection(@Param('id') id: string) {
    return this.providersService.testConnection(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.providersService.update(id, body);
  }

  @Post(':id/activate')
  activate(@Param('id') id: string) {
    return this.providersService.activate(id);
  }

  @Post(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.providersService.deactivate(id);
  }
}
