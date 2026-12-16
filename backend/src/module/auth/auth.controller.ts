import { Body, Controller, Post, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { CurrentUser } from '../user/decorators/current-user.dto.js';
import { User } from '../user/entities/user.schema.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiTooManyRequestsResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connexion utilisateur', description: 'Authentifie un utilisateur et retourne un jeton d\'accès'})
  @ApiOkResponse({description: 'Connexion réussie'})
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides'})
  @ApiTooManyRequestsResponse({description: 'Trop de tentatives de connexion (maximum 5 par minute).'})
  @Throttle({default: {limit: 5, ttl: 60000}})
  @Post('/signin')
  Signing(@Body() data: SigninDto){
    return this.authService.signin(data);
  }

  @ApiOperation({ summary: 'Inscription utilisateur', description: 'Crée un nouveau compte utilisateur'})
  @ApiCreatedResponse({description: 'Compte créé avec succès'})
  @ApiBadRequestResponse({description: 'Données invalides'})
  @ApiConflictResponse({description: 'Utilisateur déjà existant'})
  @ApiTooManyRequestsResponse({description: 'Trop de tentatives de connexion (maximum 5 par minute).'})
  @Throttle({default: {limit: 5, ttl: 60000}})
  @Post('/signup')
  Signup(@Body() data: SignupDto){
    return this.authService.signup(data);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Utilisateur courant', description: 'Retourne les informations de l\'utilisateur authentifié'})
  @ApiOkResponse({description: 'Profil de l\'utilisateur connecté'})
  @ApiUnauthorizedResponse({description: 'Token manquant ou invalide'})
  @UseGuards(AuthGuard)
  @Get('/whoami')
  whoami(@CurrentUser() user: User){
    return user;
  }
}
