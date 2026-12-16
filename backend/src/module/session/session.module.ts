import { Module } from '@nestjs/common';
import { SessionService } from './session.service.js';
import { SessionController } from './session.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Session, SessionSchema } from './entities/session.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Session.name, schema: SessionSchema}])
  ],
  controllers: [SessionController],
  providers: [SessionService],
  exports: [SessionService]
})
export class SessionModule {}
