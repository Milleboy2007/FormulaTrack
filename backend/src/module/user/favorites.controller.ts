import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiAcceptedResponse, ApiBadRequestResponse, ApiBearerAuth, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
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
  })
  @ApiOkResponse({
    description: 'Liste des pilotes, circuits et courses favoris',
  })
  @ApiBadRequestResponse({
    description: 'Informations invalide',
  })
  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.favoritesService.findAll(user.sub);
  }

  @ApiOperation({
    summary: 'Ajouter un pilote aux favoris',
  })
  @ApiNotFoundResponse({
    description: 'Pilote introuvable',
  })
  @Post('pilotes/:driverKey')
  @ApiParam({
    name: 'driverKey',
    example: 'VER',
    description: 'Identifiant du pilote',
  })
  addDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.addDriver(user.sub, driverKey);
  }

  @ApiOperation({
    summary: 'Retirer un des pilotes des favoris',
  })
  @Delete('pilotes/:driverKey')
  @ApiParam({
    name: 'driverKey',
    example: 'VER',
    description: 'Identifiant du pilote',
  })
  removeDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.removeDriver(user.sub, driverKey);
  }

  @ApiOperation({
    summary: 'Ajouter un circuit aux favoris',
  })
  @ApiBadRequestResponse({
    description: 'circuitKey doit être un entier valide',
  })
  @Post('circuits/:circuitKey')
  @ApiParam({
    name: 'circuitKey',
    type: Number,
    example: 61,
    description: 'Clé numérique du circuit',
  })
  addCircuit(@CurrentUser() user: JwtPayload, @Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.favoritesService.addCircuit(user.sub, circuitKey);
  }

  @Delete('circuits/:circuitKey')
  removeCircuit(@CurrentUser() user: JwtPayload, @Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.favoritesService.removeCircuit(user.sub, circuitKey);
  }

 @Post('courses/:sessionKey')
 addRace(@CurrentUser() user: JwtPayload, @Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.favoritesService.addRace(user.sub, sessionKey);
  }

  @Delete('courses/:sessionKey')
  removeRace(@CurrentUser() user: JwtPayload, @Param('sessionKey', ParseIntPipe) sessionKey: number) {
    return this.favoritesService.removeRace(user.sub, sessionKey);
  }
}