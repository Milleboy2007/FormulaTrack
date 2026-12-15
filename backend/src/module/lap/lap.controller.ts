import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AdminGuard } from '../../guard/admin.guard.js';
import { LapService } from './lap.service.js';
import { CreateLapDto } from './dto/create-lap.dto.js';
import { UpdateLapDto } from './dto/update-lap.dto.js';
import { LapQueryDto } from './dto/lap-query.dto.js';

@Controller({ path: 'laps', version: '1' })
export class LapController {
  constructor(private readonly lapService: LapService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createLapDto: CreateLapDto) {
    return this.lapService.create(createLapDto);
  }

  @Get()
  findAll(@Query() query: LapQueryDto) {
    return this.lapService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.lapService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() updateLapDto: UpdateLapDto) {
    return this.lapService.update(id, updateLapDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.lapService.remove(id);
  }
}
