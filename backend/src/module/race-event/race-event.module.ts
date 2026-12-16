import { Module } from '@nestjs/common';
import { RaceEventService } from './race-event.service.js';
import { RaceEventController } from './race-event.controller.js';

@Module({
  controllers: [RaceEventController],
  providers: [RaceEventService],
})
export class RaceEventModule {}
