import { Module } from '@nestjs/common';
import { SessionService } from './session.service.js';
import { SessionController } from './session.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Session, SessionSchema } from './schemas/session.schema.js';
import { GoldCourse, GoldCourseSchema } from './schemas/gold-course.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Session.name, schema: SessionSchema}, 
      {name: GoldCourse.name, schema: GoldCourseSchema},

    ]),
  ],
  controllers: [SessionController],
  providers: [SessionService],
  exports: [SessionService]
})
export class SessionModule {}
