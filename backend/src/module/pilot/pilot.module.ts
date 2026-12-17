import { Module } from '@nestjs/common';
import { PilotService } from './pilot.service.js';
import { PilotController } from './pilot.controller.js';
import { Driver, DriverSchema } from './schemas/driver.schema.js';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Driver.name, schema: DriverSchema}])
  ],
  controllers: [PilotController],
  providers: [PilotService],
})
export class PilotModule {}
