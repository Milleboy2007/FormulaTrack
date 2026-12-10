import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from './decorators/current-user.dto.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { FavoritesService } from './favorites.service.js';
import { DriverKeyParamDto } from './dto/driver-key-param.dto.js';

@ApiTags('Favoris')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller({ path: 'user/me/favoris', version: '1' })
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.favoritesService.findAll(user.sub);
  }

  @Post('pilotes/:driverKey')
  addDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.addDriver(user.sub, driverKey);
  }

  @Delete('pilotes/:driverKey')
  removeDriver(@CurrentUser() user: JwtPayload, @Param() { driverKey }: DriverKeyParamDto) {
    return this.favoritesService.removeDriver(user.sub, driverKey);
  }

  @Post('circuits/:circuitKey')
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