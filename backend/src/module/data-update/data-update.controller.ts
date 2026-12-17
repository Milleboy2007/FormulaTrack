import { Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { DataUpdateService } from './data-update.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Data Update')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller({path: 'data-update', version: '1'})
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