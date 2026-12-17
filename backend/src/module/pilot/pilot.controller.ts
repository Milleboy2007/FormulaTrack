<<<<<<< HEAD
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PilotService } from './pilot.service.js';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { Pilot } from './schemas/pilot.schema.js';
=======
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PilotService } from './pilot.service.js';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { ApiBearerAuth, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Driver } from './schemas/driver.schema.js';
>>>>>>> b364b88b441c9c5476edc9a0574d1eda6363bd56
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
    example: '6501b2c3d4e5f6a7b8c9d0e1',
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
<<<<<<< HEAD
=======
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: 'charles-leclerc',
  })
>>>>>>> b364b88b441c9c5476edc9a0574d1eda6363bd56
  findOne(@Param('id') id: string) {
    return this.pilotService.findOne(id);
  }

<<<<<<< HEAD
=======
  @ApiOperation({
    summary: 'Modifier les informations du pilote associé à un id',
    description: 'Modifie les infromations du pilote associé à l\'id dans la collection courante'
  })
  @ApiOkResponse({
    description: 'Modifiction des informations du pilote associé à l\'id avec succès',
    type: Driver,
  })
>>>>>>> b364b88b441c9c5476edc9a0574d1eda6363bd56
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
    type: Pilot,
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
    example: '6501b2c3d4e5f6a7b8c9d0e1',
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
<<<<<<< HEAD
=======
  @ApiParam({
    name: 'id',
    description: 'Identifiant du pilote',
    example: 'charles-leclerc',
  })
>>>>>>> b364b88b441c9c5476edc9a0574d1eda6363bd56
  remove(@Param('id') id: string) {
    return this.pilotService.remove(id);
  }
}