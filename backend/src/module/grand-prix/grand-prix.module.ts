import { Module } from '@nestjs/common';
import { GrandPrixService } from './grand-prix.service.js';
import { GrandPrixController } from './grand-prix.controller.js';

@Module({
  controllers: [GrandPrixController],
  providers: [GrandPrixService],
})
export class GrandPrixModule {}
