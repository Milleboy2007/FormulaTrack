import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { DataUpdateService } from './data-update.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiTags('Data Update')
@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@UseGuards(AuthGuard, AdminGuard)
@Controller({ path: 'data-update', version: '1' })
export class DataUpdateController {
  constructor(private readonly dataUpdateService: DataUpdateService) {}

  @ApiOperation({
    summary: 'Démarrer une mise à jour des données',
    description: 'Déclenche manuellement le pipeline de mise à jour des données (admin)',
  })
  @ApiAcceptedResponse({
    description: 'Mise à jour des données acceptée et démarrée en arrière-plan',
  })
  @Post('start')
  @HttpCode(HttpStatus.ACCEPTED)
  start() {
    return this.dataUpdateService.startManual();
  }

  @ApiOperation({
    summary: 'Consulter le statut de mise à jour',
    description: 'Retourne l\'état courant du processus de mise à jour des données (admin)',
  })
  @ApiOkResponse({ description: 'Statut de la mise à jour retourné avec succès' })
  @ApiForbiddenResponse({ description: 'Accès réservé aux administrateurs' })
  @Get('status')
  status() {
    return this.dataUpdateService.getStatus();
  }
}