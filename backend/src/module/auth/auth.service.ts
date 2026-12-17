import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly userService: UserService
    ){}

    async signin(data: SigninDto){
        const user = await this.userService.findByEmail(data.email);
        const isPasswordValid = user && (await bcrypt.compare(data.password, user.passwordHash));

        if(isPasswordValid){
            const payload = {
                sub: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            }
            return{
                token: await this.jwtService.signAsync(payload)
            }
        }

        throw new BadRequestException('User invalide');
    }

    async signup(data: SignupDto){
        const email = await this.userService.findByEmail(data.email);
        if(email) throw new BadRequestException('L\'email existe déjà')

        const passHash = await bcrypt.hash(data.password, 10);
        
        const user = await this.userService.create({
            name: data.name,
            email: data.email,
            passwordHash: passHash
        })

        const payload = {
            sub: user.id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        }
        return{
            token: await this.jwtService.signAsync(payload)
        }
    }
}
