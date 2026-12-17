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
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TrackService } from './track.service.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

@ApiTags('Circuits')
@Controller({ path: 'circuits', version: '1' })
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @ApiOperation({
    summary: 'Lister tous les circuits',
    description: 'Retourne la liste paginée des circuits',
  })
  @ApiOkResponse({ description: 'Liste des circuits retournée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètres de requête invalides' })
  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.trackService.findAll(query);
  }

  @ApiParam({
    name: 'circuitKey',
    type: Number,
    description: 'Identifiant du circuit',
    example: 7,
  })
  @ApiOperation({
    summary: 'Récupérer un circuit',
    description: 'Retourne les informations d\'un circuit à partir de son circuitKey',
  })
  @ApiOkResponse({ description: 'Circuit retourné avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiNotFoundResponse({ description: 'Circuit introuvable' })
  @Get(':circuitKey')
  findOne(@Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.trackService.findOne(circuitKey);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Créer un circuit',
    description: 'Crée un nouveau circuit (admin)',
  })
  @ApiCreatedResponse({ description: 'Circuit créé avec succès' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createTrackDto: CreateTrackDto) {
    return this.trackService.create(createTrackDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'circuitKey',
    type: Number,
    description: 'Identifiant du circuit',
    example: 7,
  })
  @ApiOperation({
    summary: 'Modifier un circuit',
    description: 'Met à jour un circuit existant (admin)',
  })
  @ApiOkResponse({ description: 'Circuit mis à jour avec succès' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Circuit introuvable' })
  @UseGuards(AdminGuard)
  @Patch(':circuitKey')
  update(
    @Param('circuitKey', ParseIntPipe) circuitKey: number,
    @Body() updateTrackDto: UpdateTrackDto,
  ) {
    return this.trackService.update(circuitKey, updateTrackDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'circuitKey',
    type: Number,
    description: 'Identifiant du circuit',
    example: 7,
  })
  @ApiOperation({
    summary: 'Supprimer un circuit',
    description: 'Supprime un circuit existant (admin)',
  })
  @ApiNoContentResponse({ description: 'Circuit supprimé avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Circuit introuvable' })
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':circuitKey')
  remove(@Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.trackService.remove(circuitKey);
  }
}