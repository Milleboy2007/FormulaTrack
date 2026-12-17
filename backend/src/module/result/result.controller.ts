import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ResultService } from './result.service.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';

@ApiTags('Sessions - Résultats')
@Controller({path: 'sessions/:sessionKey/resultats', version: '1'})
export class ResultController {
  constructor(private readonly resultService: ResultService) {}

  @Post()
  create(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Body() createResultDto: CreateResultDto) {
    return this.resultService.create(sessionKey, createResultDto);
  }

  @Get()
  findAll(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.resultService.findAllBySession(sessionKey);
  }

  @Get(':driverKey')
  findOne(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string) {
    return this.resultService.findOne(sessionKey, driverKey);
  }

  @Patch(':driverKey')
  update(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string, @Body() updateResultDto: UpdateResultDto) {
    return this.resultService.update(sessionKey, driverKey, updateResultDto);
  }

  @Delete(':driverKey')
  remove(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string) {
    return this.resultService.remove(sessionKey, driverKey);
  }
}