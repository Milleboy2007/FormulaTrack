import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateUserLapDto {
  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant du circuit',
    minimum: 1,
    example: 10,
  })
  circuitKey: number;

  @ValidateIf((o) => !o.sectors || o.sectors.length === 0)
  @IsNumber()
  @IsPositive()
  @ApiPropertyOptional({
    description: 'Temps total au tour en secondes (optionnel si les 3 secteurs sont fournis)',
    example: 78.452,
  })
  lapTime?: number;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsNumber({}, { each: true })
  @IsPositive({ each: true })
  @ApiPropertyOptional({
    description: 'Temps des 3 secteurs en secondes [S1, S2, S3]',
    type: [Number],
    example: [27.12, 18.432, 32.9],
  })
  sectors?: number[];

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @ApiPropertyOptional({
    description: 'Type de gomme utilisé',
    maxLength: 50,
    example: 'SOFT',
  })
  tyreCompound?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiPropertyOptional({
    description: 'Note optionnelle (simulateur, conditions, voiture)',
    maxLength: 255,
    example: 'F1 25 - Temps sec - Setup Qualif',
  })
  notes?: string;
}