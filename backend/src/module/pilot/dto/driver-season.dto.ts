import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class DriverSeasonDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1951)
  @Max(2026)
  @ApiProperty({
    description: 'Année de la saison',
    minimum: 1951,
    maximum: 2026,
    example: 2026,
  })
  year: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  @ApiProperty({
    description: 'Nom de l\'écurie',
    maxLength: 40,
    example: 'Ferrari',
  })
  teamName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(6)
  @ApiProperty({
    description: 'Code couleur hexadécimal de l\'écurie (sans #)',
    maxLength: 6,
    example: 'E80020',
  })
  teamColour: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(99)
  @ApiProperty({
    description: 'Numéro de course du pilote pour la saison',
    minimum: 1,
    maximum: 99,
    example: 16,
  })
  number: number;
}