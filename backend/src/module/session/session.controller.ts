import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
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
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@ApiTags('Sessions')
@UseGuards(AuthGuard)
@Controller({ path: 'sessions', version: '1' })
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Créer une session',
    description: 'Crée une nouvelle session ',
  })
  @ApiCreatedResponse({ description: 'Session créée avec succès.' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createSessionDto: CreateSessionDto) {
    return this.sessionService.create(createSessionDto);
  }

  @ApiOperation({
    summary: 'Lister les sessions',
    description: 'Retourne la liste paginée des sessions, filtrable par circuit et par type',
  })
  @ApiOkResponse({ description: 'Liste des sessions retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres de requête invalides' })
  @ApiQuery({ name: 'circuitKey', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  @Get()
  findAll(@Query() query: SessionQueryDto) {
    return this.sessionService.findAll(query);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Récupérer les données Gold de la session',
    description: 'Retourne le document analytique Gold précalculé pour la session',
  })
  @ApiOkResponse({ description: 'Document Gold de la session', type: GoldCourseResponseDto })
  @ApiBadRequestResponse({ description: 'Identifiant de session invalide' })
  @ApiNotFoundResponse({ description: 'Données Gold introuvables' })
  @Get(':sessionKey/gold')
  getGold(@Param('sessionKey', ParseIntPipe) sessionKey: number): Promise<GoldCourseResponseDto> {
    return this.sessionService.getGold(sessionKey);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Récupérer une session',
    description: 'Retourne les informations d\'une session à partir de son sessionKey',
  })
  @ApiOkResponse({ description: 'Session retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Identifiant de session invalide' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @Get(':sessionKey')
  findOne(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.findOne(sessionKey);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Modifier une session',
    description: 'Met à jour une session existante',
  })
  @ApiOkResponse({ description: 'Session mise à jour avec succès.' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @UseGuards(AdminGuard)
  @Patch(':sessionKey')
  update(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Body() updateSessionDto: UpdateSessionDto,
  ) {
    return this.sessionService.update(sessionKey, updateSessionDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Supprimer une session',
    description: 'Supprime une session existante',
  })
  @ApiNoContentResponse({ description: 'Session supprimée avec succès.' })
  @ApiBadRequestResponse({ description: 'Identifiant de session invalide' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':sessionKey')
  remove(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.remove(sessionKey);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Lister les tours d\'une session',
    description: 'Retourne les tours d\'une session, filtrables par pilote (driverKey)',
  })
  @ApiOkResponse({ description: 'Liste des tours retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  @Get(':sessionKey/tours')
  getSessionLaps(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Query('driverKey') driverKey?: string,
    @Query() pagination?: PaginationQueryDto,
  ) {
    return this.sessionService.getSessionLap(sessionKey, driverKey, pagination?.page, pagination?.limit);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiParam({
    name: 'driverKey',
    type: String,
    description: 'Clé normalisée du pilote',
    example: 'charles-leclerc',
  })
  @ApiParam({
    name: 'lapNumber',
    type: Number,
    description: 'Numéro du tour',
    example: 12,
  })
  @ApiOperation({
    summary: 'Récupérer un tour précis d\'une session',
    description: 'Retourne les détails d\'un tour pour un pilote et un numéro de tour donnés',
  })
  @ApiOkResponse({ description: 'Tour retourné avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Tour introuvable' })
  @Get(':sessionKey/tours/:driverKey/:lapNumber')
  getOneLap(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Param('driverKey') driverKey: string,
    @Param('lapNumber', ParseIntPipe) lapNumber: number,
  ) {
    return this.sessionService.getOneLap(sessionKey, driverKey, lapNumber);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Lister les événements d\'une session',
    description: 'Retourne les arrêts aux stands et messages de direction de course d\'une session',
  })
  @ApiOkResponse({ description: 'Liste des événements retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @ApiQuery({ name: 'type', required: false, enum: RaceEventType })
  @ApiQuery({ name: 'driverKey', required: false, type: String })
  @Get(':sessionKey/evenements')
  getRaceEvents(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Query('type') type?: RaceEventType,
    @Query('driverKey') driverKey?: string,
    @Query() pagination?: PaginationQueryDto,
  ) {
    return this.sessionService.getRaceEvent(sessionKey, type, driverKey, pagination?.page, pagination?.limit);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Récupérer le résumé d\'une session',
    description: 'Retourne le résumé de la session (podium, abandons, meilleur tour, arrêts)',
  })
  @ApiOkResponse({ description: 'Résumé de la session retourné avec succès.' })
  @ApiBadRequestResponse({ description: 'Identifiant de session invalide' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @Get(':sessionKey/resume')
  getRaceSummary(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.sessionService.getRaceSummary(sessionKey);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Comparer deux pilotes sur une session',
    description: 'Compare les performances de deux pilotes pour une session (et optionnellement un tour)',
  })
  @ApiOkResponse({ description: 'Comparaison des pilotes retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Session ou pilote introuvable' })
  @ApiQuery({ name: 'pilote1', required: false, type: String })
  @ApiQuery({ name: 'pilote2', required: false, type: String })
  @ApiQuery({ name: 'lap', required: false, type: Number })
  @Get(':sessionKey/comparaison')
  getDriversComparison(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Query('pilote1') pilote1?: string,
    @Query('pilote2') pilote2?: string,
    @Query('lap') lap?: string,
  ) {
    return this.sessionService.getComparisonOfTwoDriver(
      sessionKey,
      pilote1,
      pilote2,
      lap ? Number(lap) : undefined,
    );
  }
}