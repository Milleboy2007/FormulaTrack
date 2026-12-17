import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PilotService } from './pilot.service.js';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Driver } from './schemas/driver.schema.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

@ApiTags('Pilotes')
@Controller({ path: 'pilotes', version: '1' })
export class PilotController {
  constructor(private readonly pilotService: PilotService) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Créer un pilote',
    description: 'Crée un pilote dans la collection courante',
  })
  @ApiCreatedResponse({
    description: 'Création d\'un pilote avec succès',
    type: Driver,
    headers: {
      Location: {
        description: 'URI de la nouvelle ressource',
        schema: { type: 'string' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createPilotDto: CreatePilotDto) {
    return this.pilotService.create(createPilotDto);
  }

  @ApiOperation({
    summary: 'Lister tous les pilotes',
    description: 'Liste les pilotes dans la collection courante',
  })
  @ApiOkResponse({
    description: 'Liste les pilotes avec succès',
    type: [Driver],
  })
  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.pilotService.findAll(query);
  }

  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: 'charles-leclerc',
  })
  @ApiOperation({
    summary: 'Lister le pilote associé à un id',
    description: 'Liste le pilote associé à l\'id dans la collection courante',
  })
  @ApiOkResponse({
    description: 'Liste d\'un pilote associé à l\'id avec succès',
    type: Driver,
  })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pilotService.findOne(id);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: 'charles-leclerc',
  })
  @ApiOperation({
    summary: 'Modifier les informations du pilote associé à un id',
    description: 'Modifie les informations du pilote associé à l\'id dans la collection courante',
  })
  @ApiOkResponse({
    description: 'Modification des informations du pilote associé à l\'id avec succès',
    type: Driver,
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePilotDto: UpdatePilotDto) {
    return this.pilotService.update(id, updatePilotDto);
  }

  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: 'charles-leclerc',
  })
  @ApiOperation({
    summary: 'Supprimer un pilote',
    description: 'Supprime un pilote dans la collection courante',
  })
  @ApiNoContentResponse({
    description: 'Suppression du pilote avec succès',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pilotService.remove(id);
  }
}