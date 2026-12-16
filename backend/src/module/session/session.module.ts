import { forwardRef, Module } from '@nestjs/common';
import { SessionService } from './session.service.js';
import { SessionController } from './session.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Session, SessionSchema } from './schemas/session.schema.js';
import { GoldCourse, GoldCourseSchema } from './schemas/gold-course.schema.js';
import { LapModule } from '../lap/lap.module.js';
import { RaceEventModule } from '../race-event/race-event.module.js';
import { Result, ResultSchema } from '../result/entities/result.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Session.name, schema: SessionSchema}, {name: Result.name, schema: ResultSchema}, {name: GoldCourse.name, schema: GoldCourseSchema}]),
    LapModule, RaceEventModule
  ],
  controllers: [SessionController],
  providers: [SessionService],
  exports: [SessionService]
})
export class SessionModule {}
