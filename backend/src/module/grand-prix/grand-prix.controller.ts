<<<<<<< HEAD
<<<<<<< HEAD
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { GrandPrixService } from './grand-prix.service.js';

const MEETING_KEY_PARAM = {
  name: 'meetingKey',
  description: 'Identifiant numérique du week-end de Grand Prix',
  type: Number,
  example: 1229,
};

@ApiTags('Grands Prix')
@Controller({ path: 'grands-prix', version: '1' })
=======
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../../guard/admin.guard.js';
import { GrandPrixService } from './grand-prix.service.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';

@Controller({ path: 'grand-prix', version: '1' })
<<<<<<< HEAD
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
export class GrandPrixController {
  constructor(private readonly grandPrixService: GrandPrixService) {}

  @Get()
<<<<<<< HEAD
<<<<<<< HEAD
  @ApiOperation({
    summary: 'Calendrier de la saison',
    description: 'Retourne la liste des Grands Prix de la saison (filtrable par année)',
  })
  @ApiQuery({
    name: 'year',
    required: false,
    type: Number,
    description: 'Année de la saison (ex. 2026)',
    example: 2026,
  })
  @ApiOkResponse({ description: 'Calendrier récupéré avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètre year invalide' })
  findAll(
    @Query('year', new ParseIntPipe({ optional: true })) year?: number,
  ) {
    return this.grandPrixService.findAll(year);
  }

  @Get(':meetingKey')
  @ApiParam(MEETING_KEY_PARAM)
  @ApiOperation({
    summary: 'Détails d’un week-end de Grand Prix',
    description: 'Retourne les informations d’un Grand Prix selon son meetingKey',
  })
  @ApiOkResponse({ description: 'Grand Prix trouvé' })
  @ApiBadRequestResponse({ description: 'meetingKey invalide' })
  @ApiNotFoundResponse({ description: 'Grand Prix introuvable' })
  findOne(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findOne(meetingKey);
  }

  @Get(':meetingKey/sessions')
  @ApiParam(MEETING_KEY_PARAM)
  @ApiOperation({
    summary: 'Sessions du week-end',
    description: 'Retourne les sessions (essais, qualifications, sprint, course) d’un Grand Prix',
  })
  @ApiOkResponse({ description: 'Sessions du week-end récupérées avec succès' })
  @ApiBadRequestResponse({ description: 'meetingKey invalide' })
  @ApiNotFoundResponse({ description: 'Grand Prix ou sessions introuvables' })
  findSessions(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findSessions(meetingKey);
  }

  @Get(':meetingKey/resume')
  @ApiParam(MEETING_KEY_PARAM)
  @ApiOperation({
    summary: 'Résumé de la course du GP',
    description: 'Retourne le résumé de la course pour le Grand Prix indiqué',
  })
  @ApiOkResponse({ description: 'Résumé de la course récupéré avec succès' })
  @ApiBadRequestResponse({ description: 'meetingKey invalide' })
  @ApiNotFoundResponse({ description: 'Résumé introuvable' })
  findResume(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findResume(meetingKey);
=======
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  findAll(@Query() query: GrandPrixQueryDto) {
    return this.grandPrixService.findAll(query);
  }

  @Get(':meetingKey')
  findOne(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.findOne(meetingKey);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createGrandPrixDto: CreateGrandPrixDto) {
    return this.grandPrixService.create(createGrandPrixDto);
  }

  @UseGuards(AdminGuard)
  @Patch(':meetingKey')
  update(@Param('meetingKey', ParseIntPipe) meetingKey: number, @Body() updateGrandPrixDto: UpdateGrandPrixDto) {
    return this.grandPrixService.update(meetingKey, updateGrandPrixDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':meetingKey')
  remove(@Param('meetingKey', ParseIntPipe) meetingKey: number) {
    return this.grandPrixService.remove(meetingKey);
<<<<<<< HEAD
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  }
}