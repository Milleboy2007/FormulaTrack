import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpStatus, HttpCode } from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse, ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from './decorators/current-user.dto.js';

@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@UseGuards(AuthGuard)
@ApiTags('User')
@Controller({ path: 'user', version: '1' })
export class UserController {
  constructor(private readonly userService: UserService) {}

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  
  @ApiOperation({ summary: 'Création d\'un utilisateur' })
  @ApiCreatedResponse({ description: 'Utilisateur créé avec succès' })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiForbiddenResponse({ description: 'Rôle insuffisant' })
  @ApiConflictResponse({ description: 'Utilisateur déjà existant' })
  @UseGuards(AdminGuard)
<<<<<<< HEAD
=======
  @ApiOperation({summary: 'Récupérer le profil de l’utilisateur connecté', description:'Retourne les informations complètes du compte associé au token JWT actuel.'})
  @ApiOkResponse({ description: 'Profil de l’utilisateur récupéré avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Token JWT manquant, invalide ou expiré.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @Get('me')
  getMe(@CurrentUser('sub') user_sub: string){
    return this.userService.findOne(user_sub);
  }

  @ApiOperation({summary: 'Modifier le profil de l’utilisateur connecté', description: 'Met à jour partiellement les informations du compte de l’utilisateur authentifié.'})
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({ description: 'Profil mis à jour avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Token JWT manquant, invalide ou expiré.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @Patch('me')
  updateMe(@CurrentUser('sub') user_sub: string, @Body() updatedUser: UpdateUserDto){
    return this.userService.update(user_sub, updatedUser);
  }

  @ApiOperation({summary: 'Supprimer le compte de l’utilisateur connecté', description: 'Supprime définitivement le compte de l’utilisateur actuellement authentifié.'})
  @ApiOkResponse({ description: 'Compte supprimé avec succès.' })
  @ApiUnauthorizedResponse({ description: 'Token JWT manquant, invalide ou expiré.' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable en base de données.' })
  @Delete('me')
  deleteMe(@CurrentUser('sub') user_sub: string){
    return this.userService.remove(user_sub);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Création d\'un utilisateur', description: 'Créé un nouvel utilisateur'})
  @ApiCreatedResponse({description: 'Utilisateur créé avec succès'})
  @ApiBadRequestResponse({description: 'Données invalides'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @ApiForbiddenResponse({description: 'Rôle insuffisant'})
  @ApiConflictResponse({description: 'Utilisateur déjà existant'})
  @UseGuards(AuthGuard)
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @ApiBearerAuth()
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  @ApiOperation({
    summary: 'Lister tous les utilisateurs',
    description: 'Retourne la liste des utilisateurs',
  })
  @ApiOkResponse({
    description: 'Liste des utilisateurs récupérée avec succès',
  })
  @ApiForbiddenResponse({
    description: 'Rôle insuffisant',
  })
<<<<<<< HEAD
=======
  @ApiOperation({ summary: 'Lister tous les utilisateurs', description: 'Retourne la liste des utilisateurs'})
  @ApiOkResponse({description: 'Liste des utilisateurs récupérée avec succès'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @ApiForbiddenResponse({description: 'Rôle insuffisant'})
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  @UseGuards(AdminGuard)
  @Get()
  findAll() {
    return this.userService.findAll();
  }

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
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
  @ApiNotFoundResponse({
    description: 'Utilisateur introuvable',
  })
<<<<<<< HEAD
=======
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Récupérer un utilisateur par ID', description: 'Retourne l\'utilisateur associé à l\'identifiant fourni'})
  @ApiOkResponse({description: 'Utilisateur trouvé'})
  @ApiBadRequestResponse({description: 'Identifiant invalide'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @ApiNotFoundResponse({description: 'Utilisateur introuvable'})
  @UseGuards(AdminGuard)
  @ApiParam({ name: 'id', description: 'Identifiant de l\'utilisateur', example: '6501b2c3d4e5f6a7b8c9d0e1'})
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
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
  @ApiNotFoundResponse({
    description: 'Utilisateur introuvable',
  })
  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Identifiant de l\'utilisateur',
    example: '6501b2c3d4e5f6a7b8c9d0e1',
  })
<<<<<<< HEAD
=======
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Modifier un utilisateur', description: 'Met à jour les informations de l\'utilisateur associé à l\'identifiant fourni'})
  @ApiOkResponse({description: 'Utilisateur mis à jour avec succès'})
  @ApiBadRequestResponse({description: 'Identifiant ou données invalides'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @ApiNotFoundResponse({description: 'Utilisateur introuvable'})
  @ApiParam({ name: 'id', description: 'Identifiant de l\'utilisateur', example: '6501b2c3d4e5f6a7b8c9d0e1'})
  @UseGuards(AdminGuard)
  @Patch(':id')
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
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
  @UseGuards(AdminGuard)
<<<<<<< HEAD
=======
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Supprimer un utilisateur', description: 'Supprime l\'utilisateur associé à l\'identifiant fourni'})
  @ApiNoContentResponse({description: 'Utilisateur supprimé avec succès'})
  @ApiBadRequestResponse({description: 'Identifiant invalide'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @ApiForbiddenResponse({description: 'Rôle insuffisant'})
  @ApiNotFoundResponse({description: 'Utilisateur introuvable'})
  @ApiParam({ name: 'id', description: 'Identifiant de l\'utilisateur', example: '6501b2c3d4e5f6a7b8c9d0e1'})
  @UseGuards(AdminGuard)
  @Delete(':id')
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
