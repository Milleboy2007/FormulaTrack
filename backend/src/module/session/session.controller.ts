import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe} from '@nestjs/common';
import { SessionService } from './session.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  create(@Body() createSessionDto: CreateSessionDto) {
    return this.sessionService.create(createSessionDto);
  }

  @Get()
  findAll( @Query('circuitKey') circuitKey?: string, @Query('type') type?: string,) {
    return this.sessionService.findAll( circuitKey ? Number(circuitKey) : undefined, type);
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

  @Get(':sessionKey/resultats')
  getResultsBySessionKey(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.getResultsBySessionKey(sessionKey);
  }

  @Get(':sessionKey/resultats/:driverKey')
  getResultForDriver( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey', ParseIntPipe) driverKey: number,) {
    return this.sessionService.getResultForDriver(sessionKey, driverKey);
  }

  @Get(':sessionKey/tours')
  getSessionLaps( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('driverKey') driverKey?: string) {
    return this.sessionService.getSessionLaps( sessionKey, driverKey ? Number(driverKey) : undefined);
  }

  @Get(':sessionKey/tours/:driverKey/:lapNumber')
  getOneLap( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey', ParseIntPipe) driverKey: number, @Param('lapNumber', ParseIntPipe) lapNumber: number) {
    return this.sessionService.getOneLap(sessionKey, driverKey, lapNumber);
  }

  @Get(':sessionKey/tours/:driverKey/:lapNumber/telemetrie')
  getLapTelemetry( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('driverKey', ParseIntPipe) driverKey: number, @Param('lapNumber', ParseIntPipe) lapNumber: number) {
    return this.sessionService.getLapTelemetry(sessionKey, driverKey, lapNumber);
  }

  @Get(':sessionKey/evenements')
  getRaceEvents( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('type') type?: 'Pit' | 'Overtake' | 'RaceControl', @Query('driverKey') driverKey?: string) {
    return this.sessionService.getRaceEvents( sessionKey, type, driverKey ? Number(driverKey) : undefined);
  }

  @Get(':sessionKey/resume')
  getRaceSummary(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.getRaceSummary(sessionKey);
  }

  @Get(':sessionKey/virages/:cornerNumber/stats')
  getCornerStats( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Param('cornerNumber', ParseIntPipe) cornerNumber: number, @Query('cleanOnly') cleanOnly?: string) {
    return this.sessionService.getCornerStats( sessionKey, cornerNumber, cleanOnly === 'true');
  }

  @Get(':sessionKey/comparaison')
  getDriversComparison( @Param('sessionKey', ParseIntPipe) sessionKey: number, @Query('pilote1') pilote1?: string, @Query('pilote2') pilote2?: string, @Query('lap') lap?: string) {
    return this.sessionService.getDriversComparison( sessionKey, pilote1 ? Number(pilote1) : undefined, pilote2 ? Number(pilote2) : undefined, lap ? Number(lap) : undefined);
  }
}