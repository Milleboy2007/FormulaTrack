import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DriverSeasonDto } from './driver-season.dto.js';

export class CreatePilotDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Clé normalisée du pilote',
    example: 'charle',
  })
  driverKey: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @ApiProperty({
    description: 'Nom complet du pilote',
    maxLength: 50,
    example: 'Charles Leclerc',
  })
  fullName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  @ApiProperty({
    description: 'Prénom du pilote',
    maxLength: 30,
    example: 'Charles',
  })
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  @ApiProperty({
    description: 'Nom de famille du pilote',
    maxLength: 30,
    example: 'Leclerc',
  })
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  @ApiProperty({
    description: 'Code à 3 lettres ou acronyme du pilote',
    maxLength: 10,
    example: 'LEC',
  })
  acronym: string;

  @IsString()
  @IsOptional()
  @IsUrl()
  @ApiPropertyOptional({
    description: 'URL de la photo du pilote',
    example: 'https://www.formula1.com/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png.transform/1col/image.png',
  })
  pictureUrl?: string;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DriverSeasonDto)
  @ApiProperty({
    description: 'Liste des saisons associées au pilote',
    type: [DriverSeasonDto],
  })
  seasons: DriverSeasonDto[];
}