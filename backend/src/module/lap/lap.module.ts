import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LapService } from './lap.service.js';
import { LapController } from './lap.controller.js';
import { Lap, LapSchema } from './schemas/lap.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Lap.name, schema: LapSchema }])],
  controllers: [LapController],
  providers: [LapService],
  exports: [LapService]
})
export class LapModule {}
