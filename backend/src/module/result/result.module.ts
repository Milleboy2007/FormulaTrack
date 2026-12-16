import { Module } from '@nestjs/common';
import { ResultService } from './result.service.js';
import { ResultController } from './result.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Result, ResultSchema } from './entities/result.schema.js';
import { SessionModule } from '../session/session.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Result.name, schema: ResultSchema}]),
    SessionModule
  ],
  controllers: [ResultController],
  providers: [ResultService],
  exports: [ResultService]
})
export class ResultModule {}
