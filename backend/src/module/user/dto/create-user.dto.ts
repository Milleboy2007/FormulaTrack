import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateUserDto {
      @ApiProperty({ example: 'Sammi' })
      @IsString()
      @IsNotEmpty()
      @MaxLength(20)
      name: string;
    
      @ApiProperty({ example: 'sammi@gmail.com' })
      @IsEmail()
      @IsString()
      @IsNotEmpty()
      email: string;
    
      @ApiProperty({ example: '*******' })
      @IsString()
      @IsNotEmpty()
      passwordHash: string;

}
