import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe, UseGuards} from '@nestjs/common';
import { ApiBearerAuth, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionService } from './session.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { GoldCourseResponseDto } from './dto/gold-course-response.dto.js';
import { SessionQueryDto } from './dto/session-query.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiBearerAuth()
@ApiTags('Sessions')
@UseGuards(AuthGuard)
@Controller({path: 'sessions', version: '1'})
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createSessionDto: CreateSessionDto) {
    return this.sessionService.create(createSessionDto);
  }

  @Get()
  @ApiQuery({ name: 'circuitKey', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  findAll( @Query() query: SessionQueryDto) {
    return this.sessionService.findAll(query);
  }

  @Get(':sessionKey/gold')
  @ApiOperation({ summary: 'Récupérer les données Gold de la session' })
  @ApiOkResponse({ description: 'Document Gold de la session', type: GoldCourseResponseDto })
  @ApiNotFoundResponse({ description: 'Données Gold introuvables' })
  getGold(@Param('sessionKey', ParseIntPipe) sessionKey: number): Promise<GoldCourseResponseDto> {
    return this.sessionService.getGold(sessionKey);
  }

  @Get(':sessionKey')
  findOne(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.findOne(sessionKey);
  }

  @UseGuards(AdminGuard)
  @Patch(':sessionKey')
  update( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Body() updateSessionDto: UpdateSessionDto) {
    return this.sessionService.update(sessionKey, updateSessionDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':sessionKey')
  remove(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.remove(sessionKey);
  }

  @Get(':sessionKey/tours')
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  getSessionLaps( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('driverKey') driverKey?: string, @Query() pagination?: PaginationQueryDto) {
    return this.sessionService.getSessionLap(sessionKey, driverKey, pagination?.page, pagination?.limit);
  }

  @Get(':sessionKey/tours/:driverKey/:lapNumber')
  getOneLap( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string, @Param('lapNumber', ParseIntPipe) lapNumber: number) {
    return this.sessionService.getOneLap(sessionKey, driverKey, lapNumber);
  }

  @Get(':sessionKey/evenements')
  @ApiQuery({ name: 'type', required: false, enum: RaceEventType})
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  getRaceEvents( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('type') type?: RaceEventType, @Query('driverKey') driverKey?: string, @Query() pagination?: PaginationQueryDto) {
    return this.sessionService.getRaceEvent(sessionKey, type, driverKey, pagination?.page, pagination?.limit);
  }

  @Get(':sessionKey/resume')
  getRaceSummary(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.getRaceSummary(sessionKey);
  }

  @Get(':sessionKey/comparaison')
  @ApiQuery({ name: 'pilote1', required: false, type: String })
  @ApiQuery({ name: 'pilote2', required: false, type: String })
  @ApiQuery({ name: 'lap', required: false, type: Number })
  getDriversComparison( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('pilote1') pilote1?: string, @Query('pilote2') pilote2?: string, @Query('lap') lap?: string) {
    return this.sessionService.getComparisonOfTwoDriver( sessionKey, pilote1, pilote2, lap ? Number(lap) : undefined);
  }
}