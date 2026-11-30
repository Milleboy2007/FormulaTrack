import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';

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
}
