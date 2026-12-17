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
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { PositionService } from './position.service.js';
import { CreatePositionDto } from './dto/create-position.dto.js';
import { UpdatePositionDto } from './dto/update-position.dto.js';
import { PositionQueryDto } from './dto/position-query.dto.js';

@ApiTags('Positions')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@UseGuards(AuthGuard)
@Controller({ path: 'positions', version: '1' })
export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  @UseGuards(AdminGuard)
  @Post()
  @ApiOperation({
    summary: 'Créer une position',
    description: 'Ajoute une nouvelle entrée de position pour un pilote',
  })
  @ApiCreatedResponse({ description: 'Position créée avec succès' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiConflictResponse({ description: 'Cette position existe déjà pour ce pilote, cette session et cette date' })
  create(@Body() createPositionDto: CreatePositionDto) {
    return this.positionService.create(createPositionDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lister les positions',
    description: 'Retourne la liste paginée des positions (filtrable par sessionKey et driverKey)',
  })
  @ApiOkResponse({ description: 'Liste des positions récupérée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètres de requête invalides' })
  findAll(@Query() query: PositionQueryDto) {
    return this.positionService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Récupérer une position',
    description: 'Retourne une position par son identifiant MongoDB',
  })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB (ObjectId)' })
  @ApiOkResponse({ description: 'Position trouvée' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiNotFoundResponse({ description: 'Position introuvable' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.positionService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  @ApiOperation({
    summary: 'Modifier une position',
    description: 'Met à jour une position existante par son identifiant',
  })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB (ObjectId)' })
  @ApiOkResponse({ description: 'Position mise à jour avec succès' })
  @ApiBadRequestResponse({ description: 'Données ou identifiant invalides' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Position introuvable' })
  @ApiConflictResponse({ description: 'Conflit de contrainte unique' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updatePositionDto: UpdatePositionDto,
  ) {
    return this.positionService.update(id, updatePositionDto);
  }

  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @ApiOperation({
    summary: 'Supprimer une position',
    description: 'Supprime une position par son identifiant MongoDB',
  })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB (ObjectId)' })
  @ApiNoContentResponse({ description: 'Position supprimée avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @ApiNotFoundResponse({ description: 'Position introuvable' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.positionService.remove(id);
  }
}