import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe} from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionService } from './session.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { GoldCourseResponseDto } from './dto/gold-course-response.dto.js';

@ApiTags('Sessions')
@Controller({path: 'sessions', version: '1'})
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  create(@Body() createSessionDto: CreateSessionDto) {
    return this.sessionService.create(createSessionDto);
  }

  @Get()
  @ApiQuery({ name: 'circuitKey', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  findAll( @Query('circuitKey') circuitKey?: string, @Query('type') type?: string) {
    return this.sessionService.findAll( circuitKey ? Number(circuitKey) : undefined, type);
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

  @Patch(':sessionKey')
  update( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Body() updateSessionDto: UpdateSessionDto) {
    return this.sessionService.update(sessionKey, updateSessionDto);
  }

  @Delete(':sessionKey')
  remove(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.remove(sessionKey);
  }

  @Get(':sessionKey/tours')
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  getSessionLaps( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('driverKey') driverKey?: string) {
    return this.sessionService.getSessionLap(sessionKey, driverKey);
  }

  @Get(':sessionKey/tours/:driverKey/:lapNumber')
  getOneLap( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string, @Param('lapNumber', ParseIntPipe) lapNumber: number) {
    return this.sessionService.getOneLap(sessionKey, driverKey, lapNumber);
  }

  @Get(':sessionKey/tours/:driverKey/:lapNumber/telemetrie')
  getLapTelemetry( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey') driverKey: string, @Param('lapNumber', ParseIntPipe) lapNumber: number) {
    return this.sessionService.getLapTelemetryForOneDriver( sessionKey, driverKey, lapNumber);
  }

  @Get(':sessionKey/evenements')
  @ApiQuery({ name: 'type', required: false, enum: ['Pit', 'Overtake', 'RaceControl']})
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  getRaceEvents( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('type') type?: RaceEventType, @Query('driverKey') driverKey?: string) {
    return this.sessionService.getRaceEvent(sessionKey, type, driverKey);
  }

  @Get(':sessionKey/resume')
  getRaceSummary(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.getRaceSummary(sessionKey);
  }

  @Get(':sessionKey/virages/:cornerNumber/stats')
  @ApiQuery({ name: 'cleanOnly', required: false, type: Boolean })
  getCornerStats( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('cornerNumber', ParseIntPipe) cornerNumber: number, @Query('cleanOnly') cleanOnly?: string) {
    return this.sessionService.getCornerStats( sessionKey, cornerNumber, cleanOnly === 'true');
  }

  @Get(':sessionKey/comparaison')
  @ApiQuery({ name: 'pilote1', required: false, type: String })
  @ApiQuery({ name: 'pilote2', required: false, type: String })
  @ApiQuery({ name: 'lap', required: false, type: Number })
  getDriversComparison( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('pilote1') pilote1?: string, @Query('pilote2') pilote2?: string, @Query('lap') lap?: string) {
    return this.sessionService.getComparisonOfTwoDriver( sessionKey, pilote1, pilote2, lap ? Number(lap) : undefined);
  }
}