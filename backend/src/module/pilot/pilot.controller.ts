import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { PilotService } from './pilot.service.js';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Pilot } from './schemas/pilot.schema.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';

@Controller({ path: 'pilotes', version: '1' })
export class PilotController {
  constructor(private readonly pilotService: PilotService) { }

  @ApiOperation({
    summary: 'Créer un pilote',
    description: 'Crée un pilote dans la collection courante'
  })
  @ApiCreatedResponse({
    description: 'Création d\'un pilote avec succès',
    type: Pilot,
    headers: {
      Location: {
        description: 'URI de la nouvelle ressource',
        schema: { type: 'string' },
      },
    },
  })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide'
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant'
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createPilotDto: CreatePilotDto) {
    return this.pilotService.create(createPilotDto);
  }

  @ApiOperation({
    summary: 'Lister tous les pilotes',
    description: 'Liste les pilotes dans la collection courante'
  })
  @ApiOkResponse({
    description: 'Liste les pilotes avec succès',
    type: [Pilot],
  })
  @Get()
  findAll() {
    return this.pilotService.findAll();
  }

  @ApiOperation({
    summary: 'Lister le pilote associé à un id',
    description: 'Liste le pilote associé à l\'id dans la collection courante'
  })
  @ApiOkResponse({
    description: 'Liste d\'un pilote associé à l\'id avec succès',
    type: Pilot,
  })
  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  findOne(@Param('id') id: string) {
    return this.pilotService.findOne(id);
  }

  @ApiOperation({
    summary: 'Modifier les informations du pilote associé à un id',
    description: 'Modifie les infromations du pilote associé à l\'id dans la collection courante'
  })
  @ApiOkResponse({
    description: 'Modifiction des informations du pilote associé à l\'id avec succès',
    type: Pilot,
  })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide'
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  update(@Param('id') id: string, @Body() updatePilotDto: UpdatePilotDto) {
    return this.pilotService.update(id, updatePilotDto);
  }

  @ApiOperation({
    summary: 'Supprimer un pilote',
    description: 'Supprime un pilote dans la collection courante',
  })
  @ApiNoContentResponse({
    description: 'Suppression du pilote avec succès',
  })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide'
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant'
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  remove(@Param('id') id: string) {
    return this.pilotService.remove(id);
  }
}
