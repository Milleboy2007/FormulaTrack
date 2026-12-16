import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserLapService } from './user-lap.service.js';
import { UserLapController } from './user-lap.controller.js';
import { UserLap, UserLapSchema } from './schemas/user-lap.schema.js';
import { Circuit, CircuitSchema } from '../track/schemas/circuit.schema.js';
import { Lap, LapSchema } from '../lap/schemas/lap.schema.js';
import { Session, SessionSchema } from '../session/schemas/session.schema.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserLap.name, schema: UserLapSchema },
      { name: Circuit.name, schema: CircuitSchema },
      { name: Lap.name, schema: LapSchema },
      { name: Session.name, schema: SessionSchema },
    ])
  ],
  controllers: [UserLapController],
  providers: [UserLapService],
  exports: [UserLapService]
})
export class UserLapModule {}