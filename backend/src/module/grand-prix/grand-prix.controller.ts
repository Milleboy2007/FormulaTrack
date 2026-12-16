import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../../guard/admin.guard.js';
import { GrandPrixService } from './grand-prix.service.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Grand-Prix')
@Controller({ path: 'grand-prix', version: '1' })
export class GrandPrixController {
  constructor(private readonly grandPrixService: GrandPrixService) {}

  @Get()
  findAll(@Query() query: GrandPrixQueryDto) {
    return this.grandPrixService.findAll(query);
  }

  @Get(':meetingKey')
  findOne(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findOne(meetingKey);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createGrandPrixDto: CreateGrandPrixDto) {
    return this.grandPrixService.create(createGrandPrixDto);
  }

  @UseGuards(AdminGuard)
  @Patch(':meetingKey')
  update(@Param('meetingKey', ParseIntPipe) meetingKey: number, @Body() updateGrandPrixDto: UpdateGrandPrixDto) {
    return this.grandPrixService.update(meetingKey, updateGrandPrixDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':meetingKey')
  remove(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.remove(meetingKey);
  }
}