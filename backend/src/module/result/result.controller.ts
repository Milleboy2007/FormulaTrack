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
  UseGuards} from '@nestjs/common';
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
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ResultService } from './result.service.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@ApiTags('Sessions - Résultats')
@UseGuards(AuthGuard)
@Controller({path: 'sessions/:sessionKey/resultats', version: '1'})
export class ResultController {
  constructor(private readonly resultService: ResultService) {}

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Créer un résultat de session',
    description: 'Ajoute un résultat pour un pilote dans une session donnée',
  })
  @ApiCreatedResponse({ description: 'Résultat de session créé avec succès.' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AdminGuard)
  @Post()
  create(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Body() createResultDto: CreateResultDto,
  ) {
    return this.resultService.create(sessionKey, createResultDto);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    description: 'Identifiant unique de la session',
    example: 11731,
  })
  @ApiOperation({
    summary: 'Lister les résultats de la session',
    description: 'Retourne tous les résultats associés à une session',
  })
  @ApiOkResponse({ description: 'Liste des résultats de la session retournée avec succès.' })
  @ApiBadRequestResponse({ description: 'Identifiant de session invalide' })
  @ApiNotFoundResponse({ description: 'Session introuvable' })
  @Get()
  findAll(@Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.resultService.findAllBySession(sessionKey);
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
  @ApiOperation({
    summary: 'Récupérer un résultat de pilote',
    description: 'Retourne le résultat d\'un pilote pour une session donnée',
  })
  @ApiOkResponse({ description: 'Résultat retourné avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Résultat introuvable' })
  @Get(':driverKey')
  findOne(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Param('driverKey') driverKey: string,
  ) {
    return this.resultService.findOne(sessionKey, driverKey);
  }

  @UseGuards(AdminGuard)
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
  @ApiOperation({
    summary: 'Modifier un résultat de session',
    description: 'Met à jour le résultat d\'un pilote dans une session donnée',
  })
  @ApiOkResponse({ description: 'Résultat modifié avec succès.' })
  @ApiBadRequestResponse({ description: 'Données ou paramètres invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Résultat introuvable' })
  @Patch(':driverKey')
  update(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Param('driverKey') driverKey: string,
    @Body() updateResultDto: UpdateResultDto,
  ) {
    return this.resultService.update(sessionKey, driverKey, updateResultDto);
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
  @ApiOperation({
    summary: 'Supprimer un résultat de session',
    description: 'Supprime le résultat d\'un pilote dans une session donnée',
  })
  @ApiNoContentResponse({ description: 'Résultat supprimé avec succès.' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Résultat introuvable' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AdminGuard)
  @Delete(':driverKey')
  remove(
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
    @Param('driverKey') driverKey: string,
  ) {
    return this.resultService.remove(sessionKey, driverKey);
  }
}