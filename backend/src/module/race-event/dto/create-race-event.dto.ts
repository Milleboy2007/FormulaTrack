import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { RaceEventType } from '../../../enums/race-event-type.enum.js';
import { RaceEventCategory } from '../../../enums/race-event-category.enum.js';

export class CreateRaceEventDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Clé unique de l\'événement de course',
    maxLength: 255,
    example: '9912-pit-leclerc-23',
  })
  eventKey: string;

  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant de la session',
    minimum: 1,
    example: 9912,
  })
  sessionKey: number;

  @IsIn([RaceEventType.PIT, RaceEventType.RACE_CONTROL])
  @ApiProperty({
    description: 'Type d\'événement de course',
    enum: RaceEventType,
    example: RaceEventType.PIT,
  })
  type: RaceEventType;

  @Type(() => Date)
  @IsDate()
  @ApiProperty({
    description: 'Date de l\'événement (UTC)',
    example: '2026-10-04T07:25:12.000Z',
  })
  date: Date;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiPropertyOptional({
    description: 'Clé du pilote concerné',
    maxLength: 255,
    example: 'charles-leclerc',
  })
  driverKey?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({
    description: 'Numéro du tour',
    minimum: 1,
    example: 23,
  })
  lapNumber?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Durée dans la voie des stands (secondes)',
    minimum: 0,
    example: 22.4,
  })
  laneDuration?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Durée de l\'arrêt (secondes)',
    minimum: 0,
    example: 2.3,
  })
  stopDuration?: number;

  @IsOptional()
  @IsEnum(RaceEventCategory)
  @ApiPropertyOptional({
    description: 'Catégorie du message de direction de course',
    enum: RaceEventCategory,
    example: RaceEventCategory.FLAG,
  })
  category?: RaceEventCategory;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @ApiPropertyOptional({
    description: 'Type de drapeau',
    maxLength: 50,
    example: 'YELLOW',
  })
  flag?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ApiPropertyOptional({
    description: 'Message de la direction de course',
    maxLength: 500,
    example: 'YELLOW IN TRACK SECTOR 2',
  })
  message?: string;
}