import { Module } from '@nestjs/common';
import { LayoutService } from './layout.service.js';
import { LayoutController } from './layout.controller.js';

@Module({
  controllers: [LayoutController],
  providers: [LayoutService],
})
export class LayoutModule {}
