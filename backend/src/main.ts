import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { configureSwagger } from './configure-swagger.js';
import { ValidationPipe } from '@nestjs/common';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { json } from 'express';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  app.use(json({limit: '100kb'}));

  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.body) mongoSanitize.sanitize(req.body);
    if (req.params) mongoSanitize.sanitize(req.params);
    if (req.query) mongoSanitize.sanitize(req.query);
    next();
  });

  app.enableCors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(o => o.trim()): ['http://localhost:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  configureApp(app);
  configureSwagger(app);
  
  await app.listen(process.env.PORT ?? 3001, '0.0.0.0');
}
await bootstrap();
