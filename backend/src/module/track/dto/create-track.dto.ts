import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CircuitType } from '../../../enums/circuit-type.enum.js';

export class CreateTrackDto {
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant du circuit',
    minimum: 1,
    example: 7,
  })
  circuitKey: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Nom commun du circuit',
    maxLength: 255,
    example: 'Spa-Francorchamps',
  })
  shortName: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Ville ou emplacement où le Grand Prix a lieu',
    maxLength: 255,
    example: 'Spa-Francorchamps',
  })
  location: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Pays où le Grand Prix a lieu',
    maxLength: 255,
    example: 'Belgique',
  })
  countryName: string;

  @IsNotEmpty()
  @IsEnum(CircuitType)
  @ApiProperty({
    description: 'Type du circuit',
    enum: CircuitType,
    example: CircuitType.PERMANENT,
  })
  circuitType: CircuitType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ApiPropertyOptional({
    description: 'URL de l\'image du circuit',
    maxLength: 500,
    example: 'https://example.com/circuits/spa.png',
  })
  pictureUrl?: string;
}