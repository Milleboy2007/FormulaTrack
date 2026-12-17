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
import { AuthGuard } from '../../guard/auth.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiUnauthorizedResponse } from '@nestjs/swagger';

@Controller({ path: 'race-events', version: '1' })
export class RaceEventController {
  constructor(private readonly raceEventService: RaceEventService) {}

  @ApiOperation({ summary: 'Lister les évènements de course existante' })
  @ApiOkResponse({ description: 'Liste les évènements de course avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @Get()
  findAll(@Query() query: RaceEventQueryDto) {
    return this.raceEventService.findAll(query);
  }

  @ApiParam({
    name: 'eventKey',
    type: String,
    description: 'Clé unique de l\'événement de course',
    example: '9912-pit-leclerc-23',
  })
  @ApiOperation({ summary: 'Retourne une course existante' })
  @ApiOkResponse({ description: 'Retourne la course avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @Get(':eventKey')
  findOne(@Param('eventKey') eventKey: string) {
    return this.raceEventService.findOne(eventKey);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créé une course' })
  @ApiCreatedResponse({ description: 'Course créer avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createRaceEventDto: CreateRaceEventDto) {
    return this.raceEventService.create(createRaceEventDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'eventKey',
    type: String,
    description: 'Clé unique de l\'événement de course',
    example: '9912-pit-leclerc-23',
  })
  @ApiOperation({ summary: 'Modifie une course' })
  @ApiOkResponse({ description: 'Modifie une course avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Course introuvable' })
  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':eventKey')
  update(
    @Param('eventKey') eventKey: string,
    @Body() updateRaceEventDto: UpdateRaceEventDto,
  ) {
    return this.raceEventService.update(eventKey, updateRaceEventDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'eventKey',
    type: String,
    description: 'Clé unique de l\'événement de course',
    example: '9912-pit-leclerc-23',
  })
  @ApiOperation({ summary: 'Supprime une course' })
  @ApiOkResponse({ description: 'Suppression d\'une course avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':eventKey')
  remove(@Param('eventKey') eventKey: string) {
    return this.raceEventService.remove(eventKey);
  }
}
