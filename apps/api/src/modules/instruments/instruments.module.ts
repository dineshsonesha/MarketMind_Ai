import { Module } from '@nestjs/common';
import { InstrumentsController, AdminInstrumentsController } from './instruments.controller.js';
import { InstrumentsService } from './instruments.service.js';

@Module({
  controllers: [InstrumentsController, AdminInstrumentsController],
  providers: [InstrumentsService],
  exports: [InstrumentsService],
})
export class InstrumentsModule {}
