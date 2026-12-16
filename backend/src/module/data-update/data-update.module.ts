import { Module } from '@nestjs/common';
import { DataUpdateService } from './data-update.service.js';

@Module({
  providers: [DataUpdateService]
})
export class DataUpdateModule {}
