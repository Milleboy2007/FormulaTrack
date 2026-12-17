import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AdminGuard } from '../../guard/admin.guard.js';
import { LapService } from './lap.service.js';
import { CreateLapDto } from './dto/create-lap.dto.js';
import { UpdateLapDto } from './dto/update-lap.dto.js';
import { LapQueryDto } from './dto/lap-query.dto.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiUnauthorizedResponse } from '@nestjs/swagger';

@Controller({ path: 'laps', version: '1' })
export class LapController {
  constructor(private readonly lapService: LapService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créé un tour', description: 'Création d\'un tour' })
  @ApiCreatedResponse({ description: 'Création d\'un tour avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createLapDto: CreateLapDto) {
    return this.lapService.create(createLapDto);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister tous les tours', description: 'Retourne la liste des tours' })
  @ApiOkResponse({ description: 'Retourne la liste des tours avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @Get()
  findAll(@Query() query: LapQueryDto) {
    return this.lapService.findAll(query);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant MongoDB du tour',
    example: '675f1a2b3c4d5e6f7a8b9c0d',
  })
  @ApiOperation({ summary: 'Liste un tour', description: 'Lister un tour' })
  @ApiOkResponse({ description: 'Retourne un tour avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.lapService.findOne(id);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant MongoDB du tour',
    example: '675f1a2b3c4d5e6f7a8b9c0d',
  })
  @ApiOperation({ summary: 'Modifie un tour', description: 'Modifie un tour existant' })
  @ApiOkResponse({ description: 'Modification d\'un tour avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Tour introuvable' })
  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() updateLapDto: UpdateLapDto) {
    return this.lapService.update(id, updateLapDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant MongoDB du tour',
    example: '675f1a2b3c4d5e6f7a8b9c0d',
  })
  @ApiOperation({ summary: 'Supprimer un tour', description: 'Supprime un tour' })
  @ApiOkResponse({ description: 'Suppression d\'un tour avec succès' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AuthGuard, AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.lapService.remove(id);
  }
}
