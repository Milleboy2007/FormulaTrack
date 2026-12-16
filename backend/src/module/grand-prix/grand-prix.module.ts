import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GrandPrixService } from './grand-prix.service.js';
import { GrandPrixController } from './grand-prix.controller.js';
import { GrandPrix, GrandPrixSchema } from './schemas/grand-prix.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: GrandPrix.name, schema: GrandPrixSchema }])],
  controllers: [GrandPrixController],
  providers: [GrandPrixService],
})
export class GrandPrixModule {}
