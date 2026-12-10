import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SignupDto {
  @ApiProperty({ example: 'Sammi' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'sammi@gmail.com' })
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '*******' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}