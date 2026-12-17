import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TrackService } from './track.service.js';
import { TrackController } from './track.controller.js';
import { Circuit, CircuitSchema } from './schemas/circuit.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Circuit.name, schema: CircuitSchema }])],
  controllers: [TrackController],
  providers: [TrackService],
})
export class TrackModule {}
