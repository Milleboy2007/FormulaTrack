import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UserLapService } from './user-lap.service.js';
import { CreateUserLapDto } from './dto/create-user-lap.dto.js';
import { CompareUserLapQueryDto } from './dto/compare-user-lap-query.dto.js';
import { UserLapQueryDto } from './dto/user-lap-query.dto.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from '../user/decorators/current-user.dto.js';

@ApiTags('User Laps & Comparaison')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@UseGuards(AuthGuard)
@Controller({ path: 'user-laps', version: '1' })
export class UserLapController {
  constructor(private readonly userLapService: UserLapService) {}

  @ApiOperation({
    summary: 'Enregistrer un nouveau temps au tour (secteurs ou temps total)',
    description: 'Enregistre un chrono personnel pour l\'utilisateur connecté',
  })
  @ApiCreatedResponse({ description: 'Temps au tour enregistré avec succès' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiNotFoundResponse({ description: 'Circuit introuvable' })
  @Post()
  create(
    @CurrentUser('sub') userId: string,
    @Body() createUserLapDto: CreateUserLapDto,
  ) {
    return this.userLapService.create(userId, createUserLapDto);
  }

  @ApiOperation({
    summary: 'Consulter l\'historique de mes temps enregistrés',
    description: 'Retourne la liste paginée des chronos de l\'utilisateur connecté',
  })
  @ApiOkResponse({ description: 'Historique des temps retourné avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètres de requête invalides' })
  @ApiQuery({ name: 'circuitKey', required: false, type: Number })
  @Get('me')
  findMyHistory(
    @CurrentUser('sub') userId: string,
    @Query() query: UserLapQueryDto,
  ) {
    return this.userLapService.findMyHistory(userId, query);
  }

  @ApiParam({
    name: 'circuitKey',
    type: Number,
    description: 'Identifiant du circuit',
    example: 10,
  })
  @ApiOperation({
    summary: 'Obtenir mon meilleur temps personnel sur un circuit',
    description: 'Retourne le meilleur chrono enregistré par l\'utilisateur sur le circuit spécifié',
  })
  @ApiOkResponse({ description: 'Meilleur temps retourné avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant de circuit invalide' })
  @ApiNotFoundResponse({ description: 'Aucun chrono trouvé pour ce circuit' })
  @Get('me/circuits/:circuitKey/best')
  findMyBest(
    @CurrentUser('sub') userId: string,
    @Param('circuitKey', ParseIntPipe) circuitKey: number,
  ) {
    return this.userLapService.findMyBestByCircuit(userId, circuitKey);
  }

  @ApiParam({
    name: 'circuitKey',
    type: Number,
    description: 'Identifiant du circuit',
    example: 10,
  })
  @ApiOperation({
    summary: 'Comparer mon meilleur temps sur ce circuit avec les pilotes F1',
    description: 'Compare le meilleur temps personnel sur le circuit avec les pilotes F1 (filtrable par année ou pilote)',
  })
  @ApiOkResponse({ description: 'Comparaison avec les pilotes F1 retournée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètres invalides' })
  @ApiNotFoundResponse({ description: 'Données de comparaison introuvables' })
  @Get('me/circuits/:circuitKey/comparaison')
  compareWithF1(
    @CurrentUser('sub') userId: string,
    @Param('circuitKey', ParseIntPipe) circuitKey: number,
    @Query() query: CompareUserLapQueryDto,
  ) {
    return this.userLapService.compareWithF1Drivers(userId, circuitKey, query);
  }

  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant du chrono enregistré',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @ApiOperation({
    summary: 'Supprimer un de mes chronos de mon historique',
    description: 'Supprime un chrono appartenant à l\'utilisateur connecté',
  })
  @ApiNoContentResponse({ description: 'Chrono supprimé avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiNotFoundResponse({ description: 'Chrono introuvable' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ) {
    return this.userLapService.remove(userId, id);
  }
}