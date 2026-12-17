import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { DataUpdateService } from './data-update.service.js';

@Controller('data-update')
export class DataUpdateController {
  constructor(private readonly dataUpdateService: DataUpdateService) {}

  @Post('start')
  @HttpCode(HttpStatus.ACCEPTED)
  start() {
    return this.dataUpdateService.startManual();
  }

  @Get('status')
  status() {
    return this.dataUpdateService.getStatus();
  }
}