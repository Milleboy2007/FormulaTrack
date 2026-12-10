import { Module } from '@nestjs/common';
import { PilotService } from './pilot.service.js';
import { PilotController } from './pilot.controller.js';
import { Pilot, PilotSchema } from './schemas/pilot.schema.js';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pilot.name, schema: PilotSchema}])
  ],
  controllers: [PilotController],
  providers: [PilotService],
})
export class PilotModule {}
