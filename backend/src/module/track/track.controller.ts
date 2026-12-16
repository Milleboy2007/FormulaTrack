import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { TrackService } from './track.service.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

@Controller({ path: 'circuits', version: '1' })
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.trackService.findAll(query);
  }

  @Get(':circuitKey')
  findOne(@Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.trackService.findOne(circuitKey);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createTrackDto: CreateTrackDto) {
    return this.trackService.create(createTrackDto);
  }

  @UseGuards(AdminGuard)
  @Patch(':circuitKey')
  update(@Param('circuitKey', ParseIntPipe) circuitKey: number, @Body() updateTrackDto: UpdateTrackDto) {
    return this.trackService.update(circuitKey, updateTrackDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':circuitKey')
  remove(@Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.trackService.remove(circuitKey);
  }
}
