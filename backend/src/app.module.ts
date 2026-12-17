import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import Joi from 'joi';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import databaseConfig from './config/database.config.js';
import { PilotModule } from './module/pilot/pilot.module.js';
import { UserModule } from './module/user/user.module.js';
import { TrackModule } from './module/track/track.module.js';
import { AuthModule } from './module/auth/auth.module.js';
import { LapModule } from './module/lap/lap.module.js';
import { LoggerMiddleware } from './middleware/logger.middleware.js';
import { GrandPrixModule } from './module/grand-prix/grand-prix.module.js';
import { RaceEventModule } from './module/race-event/race-event.module.js';
import { ResultModule } from './module/result/result.module.js';
import { SessionModule } from './module/session/session.module.js';
import { DataUpdateModule } from './module/data-update/data-update.module.js';
import { UserLapModule } from './module/user-lap/user-lap.module.js';
import { ProblemDetailsFilter } from './common/http.filter.js';
import { PositionModule } from './module/position/position.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      validationSchema: Joi.object({
        MONGO_URI: Joi.string().required(),
        PORT: Joi.number().default(3001),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().default('7d'),
        CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
      }),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
        autoIndex: process.env.NODE_ENV !== 'production',
      }),
    }), PilotModule, UserModule, LapModule, TrackModule, AuthModule, GrandPrixModule, RaceEventModule, ResultModule, DataUpdateModule, SessionModule, UserLapModule, PositionModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_FILTER, useClass: ProblemDetailsFilter }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*')
  }
}