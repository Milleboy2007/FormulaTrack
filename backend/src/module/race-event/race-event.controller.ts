import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RaceEventService } from './race-event.service.js';
import { CreateRaceEventDto } from './dto/create-race-event.dto.js';
import { UpdateRaceEventDto } from './dto/update-race-event.dto.js';

@Controller('race-event')
export class RaceEventController {
  constructor(private readonly raceEventService: RaceEventService) {}

  @Post()
  create(@Body() createRaceEventDto: CreateRaceEventDto) {
    return this.raceEventService.create(createRaceEventDto);
  }

  @Get()
  findAll() {
    return this.raceEventService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.raceEventService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRaceEventDto: UpdateRaceEventDto) {
    return this.raceEventService.update(+id, updateRaceEventDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.raceEventService.remove(+id);
  }
}
