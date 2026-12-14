import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll() {
    return this.categoriesService.findAllActive();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string, @Query() query: any) {
    return this.categoriesService.findBySlug(slug, query);
  }
}

@Controller('admin/categories')
export class AdminCategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Post()
  create(@Body() body: any) {
    return this.categoriesService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.categoriesService.update(id, body);
  }

  @Post(':id/instruments')
  assignInstruments(@Param('id') id: string, @Body() body: { instrumentIds: string[] }) {
    return this.categoriesService.assignInstruments(id, body.instrumentIds);
  }

  @Delete(':id/instruments/:instrumentId')
  removeInstrument(@Param('id') id: string, @Param('instrumentId') instrumentId: string) {
    return this.categoriesService.removeInstrument(id, instrumentId);
  }
}
