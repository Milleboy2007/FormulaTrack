import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from './decorators/current-user.dto.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { FavoritesService } from './favorites.service.js';
import { DriverKeyParamDto } from './dto/driver-key-param.dto.js';

@ApiTags('Favoris')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Token JWT manquant ou invalide',
  schema: {
    example: {
      statusCode: 401,
      message: 'Pas autorisé',
    },
  },
})
@UseGuards(AuthGuard)
@Controller({ path: 'user/me/favoris', version: '1' })
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @ApiOperation({
    summary: 'Récupérer tous les favoris de l\'utilisateur connecté',
    description: 'Retourne la liste des pilotes, circuits et courses favoris de l\'utilisateur connecté',
  })
  @ApiOkResponse({ description: 'Liste des pilotes, circuits et courses favoris' })
  @ApiBadRequestResponse({ description: 'Informations invalides' })
  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.favoritesService.findAll(user.sub);
  }

  @ApiParam({
    name: 'driverKey',
    type: String,
    example: 'max-verstappen',
    description: 'Clé normalisée du pilote',
  })
  @ApiOperation({
    summary: 'Ajouter un pilote aux favoris',
    description: 'Ajoute un pilote à la liste des favoris de l\'utilisateur connecté',
  })
  @ApiCreatedResponse({ description: 'Ajout du pilote aux favoris avec succès' })
  @ApiBadRequestResponse({ description: 'driverKey invalide' })
  @ApiNotFoundResponse({ description: 'Pilote introuvable' })
  @Post('pilotes/:driverKey')
  addDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.addDriver(user.sub, driverKey);
  }

  @ApiParam({
    name: 'driverKey',
    type: String,
    example: 'max-verstappen',
    description: 'Clé normalisée du pilote',
  })
  @ApiOperation({
    summary: 'Retirer un pilote des favoris',
    description: 'Retire un pilote de la liste des favoris de l\'utilisateur connecté',
  })
  @ApiOkResponse({ description: 'Pilote retiré avec succès' })
  @ApiBadRequestResponse({ description: 'driverKey invalide' })
  @ApiNotFoundResponse({ description: 'Pilote ou favori introuvable' })
  @Delete('pilotes/:driverKey')
  removeDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.removeDriver(user.sub, driverKey);
  }

  @ApiParam({
    name: 'circuitKey',
    type: Number,
    example: 61,
    description: 'Clé numérique du circuit',
  })
  @ApiOperation({
    summary: 'Ajouter un circuit aux favoris',
    description: 'Ajoute un circuit à la liste des favoris de l\'utilisateur connecté',
  })
  @ApiCreatedResponse({ description: 'Ajout du circuit aux favoris avec succès' })
  @ApiBadRequestResponse({ description: 'circuitKey doit être un entier valide' })
  @ApiNotFoundResponse({ description: 'Circuit introuvable' })
  @Post('circuits/:circuitKey')
  addCircuit(
    @CurrentUser() user: JwtPayload,
    @Param('circuitKey', ParseIntPipe) circuitKey: number,
  ) {
    return this.favoritesService.addCircuit(user.sub, circuitKey);
  }

  @ApiParam({
    name: 'circuitKey',
    type: Number,
    example: 61,
    description: 'Clé numérique du circuit',
  })
  @ApiOperation({
    summary: 'Retirer un circuit des favoris',
    description: 'Retire un circuit de la liste des favoris de l\'utilisateur connecté',
  })
  @ApiOkResponse({ description: 'Circuit retiré avec succès' })
  @ApiBadRequestResponse({ description: 'circuitKey doit être un entier valide' })
  @ApiNotFoundResponse({ description: 'Circuit ou favori introuvable' })
  @Delete('circuits/:circuitKey')
  removeCircuit(
    @CurrentUser() user: JwtPayload,
    @Param('circuitKey', ParseIntPipe) circuitKey: number,
  ) {
    return this.favoritesService.removeCircuit(user.sub, circuitKey);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    example: 9158,
    description: 'Clé numérique de la session',
  })
  @ApiOperation({
    summary: 'Ajouter une course aux favoris',
    description: 'Ajoute une course à la liste des favoris de l\'utilisateur connecté',
  })
  @ApiCreatedResponse({ description: 'Ajout de la course aux favoris avec succès' })
  @ApiBadRequestResponse({ description: 'sessionKey doit être un entier valide' })
  @ApiNotFoundResponse({ description: 'Course ou session introuvable' })
  @Post('courses/:sessionKey')
  addRace(
    @CurrentUser() user: JwtPayload,
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
  ) {
    return this.favoritesService.addRace(user.sub, sessionKey);
  }

  @ApiParam({
    name: 'sessionKey',
    type: Number,
    example: 9158,
    description: 'Clé numérique de la session',
  })
  @ApiOperation({
    summary: 'Retirer une course des favoris',
    description: 'Retire une course de la liste des favoris de l\'utilisateur connecté',
  })
  @ApiOkResponse({ description: 'Course retirée avec succès' })
  @ApiBadRequestResponse({ description: 'sessionKey doit être un entier valide' })
  @ApiNotFoundResponse({ description: 'Course ou favori introuvable' })
  @Delete('courses/:sessionKey')
  removeRace(
    @CurrentUser() user: JwtPayload,
    @Param('sessionKey', ParseIntPipe) sessionKey: number,
  ) {
    return this.favoritesService.removeRace(user.sub, sessionKey);
  }
}