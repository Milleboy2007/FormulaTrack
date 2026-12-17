import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from './decorators/current-user.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@UseGuards(AuthGuard)
@ApiTags('User')
@Controller({ path: 'user', version: '1' })
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({
    summary: 'Récupérer le profil de l\'utilisateur connecté',
    description: 'Retourne les informations complètes du compte associé au token JWT actuel.',
  })
  @ApiOkResponse({ description: 'Profil de l\'utilisateur récupéré avec succès.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @Get('me')
  getMe(@CurrentUser('sub') user_sub: string) {
    return this.userService.findOne(user_sub);
  }

  @ApiOperation({
    summary: 'Modifier le profil de l\'utilisateur connecté',
    description: 'Met à jour partiellement les informations du compte de l\'utilisateur authentifié.',
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({ description: 'Profil mis à jour avec succès.' })
  @ApiBadRequestResponse({ description: 'Données invalides.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @Patch('me')
  updateMe(@CurrentUser('sub') user_sub: string, @Body() updatedUser: UpdateUserDto) {
    return this.userService.update(user_sub, updatedUser);
  }

  @ApiOperation({
    summary: 'Supprimer le compte de l\'utilisateur connecté',
    description: 'Supprime définitivement le compte de l\'utilisateur actuellement authentifié.',
  })
  @ApiNoContentResponse({ description: 'Compte supprimé avec succès.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('me')
  deleteMe(@CurrentUser('sub') user_sub: string) {
    return this.userService.remove(user_sub);
  }

  @ApiOperation({
    summary: 'Création d\'un utilisateur',
    description: 'Crée un nouvel utilisateur (admin)',
  })
  @ApiCreatedResponse({ description: 'Utilisateur créé avec succès' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @ApiConflictResponse({ description: 'Utilisateur déjà existant' })
  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @ApiOperation({
    summary: 'Lister tous les utilisateurs',
    description: 'Retourne la liste des utilisateurs (admin)',
  })
  @ApiOkResponse({ description: 'Liste des utilisateurs récupérée avec succès' })
  @ApiBadRequestResponse({ description: 'Paramètres de requête invalides' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @UseGuards(AdminGuard)
  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.userService.findAll(query);
  }

  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @ApiOperation({
    summary: 'Récupérer un utilisateur par ID',
    description: 'Retourne l\'utilisateur associé à l\'identifiant fourni (admin)',
  })
  @ApiOkResponse({ description: 'Utilisateur trouvé' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @UseGuards(AdminGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @ApiOperation({
    summary: 'Modifier un utilisateur',
    description: 'Met à jour les informations de l\'utilisateur associé à l\'identifiant fourni (admin)',
  })
  @ApiOkResponse({ description: 'Utilisateur mis à jour avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant ou données invalides' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @ApiParam({
    name: 'id',
    type: String,
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
  @ApiOperation({
    summary: 'Supprimer un utilisateur',
    description: 'Supprime l\'utilisateur associé à l\'identifiant fourni (admin)',
  })
  @ApiNoContentResponse({ description: 'Utilisateur supprimé avec succès' })
  @ApiBadRequestResponse({ description: 'Identifiant invalide' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}