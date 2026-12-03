import { Body, Controller, Post, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { CurrentUser } from '../user/decorators/current-user.dto.js';
import { User } from '../user/entities/user.schema.js';
import { AuthGuard } from '../../guard/auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signin')
  Signing(@Body() data: SigninDto){
    return this.authService.signin(data);
  }

  @Post('/signup')
  Signup(@Body() data: SignupDto){
    return this.authService.signup(data);
  }

  @UseGuards(AuthGuard)
  @Get('/whoami')
  whoami(@CurrentUser() user: User){
    return user;
  }
}
