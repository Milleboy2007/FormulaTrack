import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly userService: UserService
    ){}

    async signin(data: SigninDto){
        const user = await this.userService.findByEmail(data.email);

        if(user && user.password === data.password){
            const payload = {
                sub: user.id.toString(),
                name: user.name,
                email: user.email
            }
            return{
                token: await this.jwtService.signAsync(payload)
            }
        }

        throw new BadRequestException('User invalide');
    }

    async signup(data: SignupDto){
        const email = await this.userService.findByEmail(data.email);
        if(email) throw new BadRequestException("L'email existe déjà")

        const user = await this.userService.create({
            name: data.name,
            email: data.email,
            password: data.password
        })

        const payload = {
            sub: user.id.toString(),
            name: user.name,
            email: user.email
        }
        return{
            token: await this.jwtService.signAsync(payload)
        }
    }
}
