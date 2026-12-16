import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateRaceEventDto } from './dto/create-race-event.dto.js';
import { UpdateRaceEventDto } from './dto/update-race-event.dto.js';
import { RaceEventService } from './race-event.service.js';
import { RaceEventQueryDto } from './dto/race-event-query.dto.js';

@Controller({ path: 'race-events', version: '1' })
export class RaceEventController {
  constructor(private readonly raceEventService: RaceEventService) {}

  @Get()
  findAll(@Query() query: RaceEventQueryDto) {
    return this.raceEventService.findAll(query);
  }

  @Get(':eventKey')
  findOne(@Param('eventKey') eventKey: string) {
    return this.raceEventService.findOne(eventKey);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createRaceEventDto: CreateRaceEventDto) {
    return this.raceEventService.create(createRaceEventDto);
  }

  @UseGuards(AdminGuard)
  @Patch(':eventKey')
  update(
    @Param('eventKey') eventKey: string,
    @Body() updateRaceEventDto: UpdateRaceEventDto,
  ) {
    return this.raceEventService.update(eventKey, updateRaceEventDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':eventKey')
  remove(@Param('eventKey') eventKey: string) {
    return this.raceEventService.remove(eventKey);
  }
}
