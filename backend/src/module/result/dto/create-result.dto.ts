import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateResultDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({
    description: 'Identifiant du meeting (auto-rempli depuis Session si absent)',
    example: 1255,
  })
  meetingKey?: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Clé du pilote',
    maxLength: 255,
    example: 'charles-leclerc',
  })
  driverKey: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Écurie du pilote lors de la session',
    maxLength: 255,
    example: 'Ferrari',
  })
  teamName: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({
    description: 'Position finale',
    minimum: 1,
    example: 3,
  })
  position?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({
    description: 'Position de départ',
    minimum: 1,
    example: 2,
  })
  startPosition?: number;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    description: 'Abandon (DNF)',
    example: false,
    default: false,
  })
  dnf?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    description: 'Non partant (DNS)',
    example: false,
    default: false,
  })
  dns?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    description: 'Disqualifié (DSQ)',
    example: false,
    default: false,
  })
  dsq?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Nombre de tours complétés',
    minimum: 0,
    example: 58,
  })
  numberOfLaps?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Durée totale (secondes)',
    minimum: 0,
    example: 5412.345,
  })
  durationSeconds?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3)
  @IsNumber({}, { each: true })
  @ApiPropertyOptional({
    description: 'Temps Q1/Q2/Q3 (secondes)',
    type: [Number],
    example: [78.12, 77.65, 77.21],
  })
  qualifyingTimes?: number[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Écart avec le leader (secondes)',
    minimum: 0,
    example: 8.412,
  })
  gapToLeader?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Tours de retard',
    minimum: 0,
    example: 0,
  })
  lapsBehind?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Points obtenus',
    minimum: 0,
    example: 15,
  })
  points?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Meilleur tour (secondes)',
    minimum: 0,
    example: 79.842,
  })
  fastestLapTime?: number;
}