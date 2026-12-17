import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../../guard/admin.guard.js';
import { GrandPrixService } from './grand-prix.service.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiTags('Grand-Prix')
@Controller({ path: 'grand-prix', version: '1' })
export class GrandPrixController {
  constructor(private readonly grandPrixService: GrandPrixService) {}

  @ApiOperation({ summary: 'Lister tous les grand-prix', description: 'Retourne la liste paginée des Grands-Prix, filtrable par année et par circuit' })
  @ApiOkResponse({ description: 'Liste des Grands-Prix retournée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètre de requête invalides' })
  @Get()
  findAll(@Query() query: GrandPrixQueryDto) {
    return this.grandPrixService.findAll(query);
  }

  @ApiOperation({ summary: 'Liste un grand-prix', description: 'Retourne le Grand-Prix associé au meetingKey' })
  @ApiOkResponse({ description: 'Liste un Grand-Prix retournée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètre de requête invalides' })
  @Get(':meetingKey')
  findOne(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findOne(meetingKey);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créé un grand-prix' })
  @ApiCreatedResponse({ description: 'Grand-Prix créer avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createGrandPrixDto: CreateGrandPrixDto) {
    return this.grandPrixService.create(createGrandPrixDto);
  }

  @ApiBearerAuth()
  @ApiParam({ 
    name: 'meetingKey',
    type: Number,
    description: 'Identifiant du Grand-Prix',
    example: 1254,
  })
  @ApiOperation({ summary: 'Modifier un grand-prix', description: 'Met à jour un Grand Prix existant (admin)' })
  @ApiOkResponse({ description: 'Grand-Prix mis à jour avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Grand-Prix introuvable' })
  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':meetingKey')
  update(@Param('meetingKey', ParseIntPipe) meetingKey: number, @Body() updateGrandPrixDto: UpdateGrandPrixDto) {
    return this.grandPrixService.update(meetingKey, updateGrandPrixDto);
  }
  
  @ApiBearerAuth()
  @ApiParam({ 
    name: 'meetingKey',
    type: Number,
    description: 'Identifiant du Grand-Prix',
    example: 1254,
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un grand-prix',
    description: 'Supprimer un Grand-Prix existant (admin)' })
  @ApiOkResponse({ description: 'Grand-Prix supprimé avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':meetingKey')
  remove(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.remove(meetingKey);
  }
}