import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RaceEventService } from './race-event.service.js';
import { RaceEventController } from './race-event.controller.js';
import { RaceEvent, RaceEventSchema } from './schemas/race-event.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: RaceEvent.name, schema: RaceEventSchema }])],
  controllers: [RaceEventController],
  providers: [RaceEventService],
  exports: [RaceEventService],
})
export class RaceEventModule {}