import { Module } from '@nestjs/common';
import { DataUpdateService } from './data-update.service.js';
import { DataUpdateController } from './data-update.controller.js';
import { ScheduleModule } from '@nestjs/schedule' 

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [DataUpdateController],
  providers: [DataUpdateService],
  exports: [DataUpdateService]
})
export class DataUpdateModule {}
