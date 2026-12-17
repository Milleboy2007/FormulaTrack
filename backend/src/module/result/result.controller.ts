import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ResultService } from './result.service.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiBearerAuth()
@ApiTags('Sessions - Résultats')
@UseGuards(AuthGuard)
@Controller({path: 'sessions/:sessionKey/resultats', version: '1'})
export class ResultController {
  constructor(private readonly resultService: ResultService) {}

  @UseGuards(AdminGuard)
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

  @UseGuards(AdminGuard)
  @Patch(':driverKey')
  update(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string, @Body() updateResultDto: UpdateResultDto) {
    return this.resultService.update(sessionKey, driverKey, updateResultDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':driverKey')
  remove(@Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string) {
    return this.resultService.remove(sessionKey, driverKey);
  }
}