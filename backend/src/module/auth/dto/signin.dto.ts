import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SigninDto {
  @ApiProperty({ example: 'sammi@getMaxListeners.com' })
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '*******' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  password: string;
}