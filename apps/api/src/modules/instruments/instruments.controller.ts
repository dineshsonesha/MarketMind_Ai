import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { InstrumentsService } from './instruments.service.js';

@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly instrumentsService: InstrumentsService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.instrumentsService.findAll(query);
  }

  @Get('search')
  search(@Query('q') q: string) {
    return this.instrumentsService.search(q);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.instrumentsService.findOne(id);
  }
}

@Controller('admin/instruments')
export class AdminInstrumentsController {
  constructor(private readonly instrumentsService: InstrumentsService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.instrumentsService.adminFindAll(query);
  }

  @Post()
  create(@Body() body: any) {
    return this.instrumentsService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.instrumentsService.update(id, body);
  }

  @Post(':id/activate')
  activate(@Param('id') id: string) {
    return this.instrumentsService.activate(id);
  }

  @Post(':id/block')
  block(@Param('id') id: string) {
    return this.instrumentsService.block(id);
  }

  @Post(':id/archive')
  archive(@Param('id') id: string) {
    return this.instrumentsService.archive(id);
  }
}
