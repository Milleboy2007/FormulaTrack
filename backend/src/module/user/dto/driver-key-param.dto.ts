import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class DriverKeyParamDto {
  @ApiProperty({
    example: 'max-verstappen',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: max-verstappen)' })
  driverKey: string;
}