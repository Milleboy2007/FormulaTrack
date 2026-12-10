import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpStatus, HttpCode } from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';

@ApiTags('User')
@Controller({ path: 'user', version: '1' })
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Création d\'un utilisateur',
    description: 'Créé un nouvel utilisateur',
  })
  @ApiCreatedResponse({
    description: 'Utilisateur créé avec succès',
  })
  @ApiBadRequestResponse({
    description: 'Données invalides',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @ApiConflictResponse({
    description: 'Utilisateur déjà existant',
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lister tous les utilisateurs',
    description: 'Retourne la liste des utilisateurs',
  })
  @ApiOkResponse({
    description: 'Liste des utilisateurs récupérée avec succès',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @UseGuards(AuthGuard, AdminGuard)
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Récupérer un utilisateur par ID',
    description: 'Retourne l\'utilisateur associé à l\'identifiant fourni',
  })
  @ApiOkResponse({
    description: 'Utilisateur trouvé',
  })
  @ApiBadRequestResponse({
    description: 'Identifiant invalide',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiNotFoundResponse({
    description: 'Utilisateur introuvable',
  })
  @UseGuards(AuthGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Modifier un utilisateur',
    description: 'Met à jour les informations de l\'utilisateur associé à l\'identifiant fourni',
  })
  @ApiOkResponse({
    description: 'Utilisateur mis à jour avec succès',
  })
  @ApiBadRequestResponse({
    description: 'Identifiant ou données invalides',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiNotFoundResponse({
    description: 'Utilisateur introuvable',
  })
  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @UseGuards(AuthGuard)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Supprimer un utilisateur',
    description: 'Supprime l\'utilisateur associé à l\'identifiant fourni',
  })
  @ApiNoContentResponse({
    description: 'Utilisateur supprimé avec succès',
  })
  @ApiBadRequestResponse({
    description: 'Identifiant invalide',
  })
  @ApiUnauthorizedResponse({
    description: 'Token manquant ou invalide',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
  @ApiNotFoundResponse({
    description: 'Utilisateur introuvable',
  })
  @Delete(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @UseGuards(AuthGuard, AdminGuard)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
