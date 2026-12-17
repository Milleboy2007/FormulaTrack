import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { SessionType } from '../../../enums/session-type.enum.js';
import { Weather } from '../../../enums/weather.enum.js';

export class WeatherSummaryDto {
  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'Température moyenne de l\'air (°C)',
    example: 21.4,
  })
  airTempAvg?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'Température moyenne de la piste (°C)',
    example: 33.8,
  })
  trackTempAvg?: number;

  @IsOptional()
  @IsEnum(Weather)
  @ApiPropertyOptional({
    description: 'Conditions météo globales de la session',
    enum: Weather,
    example: Weather.DRY,
  })
  conditions?: Weather;
}

export class CreateSessionDto {
  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant de la session OpenF1',
    minimum: 1,
    example: 9912,
  })
  sessionKey: number;

  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant du meeting',
    minimum: 1,
    example: 1255,
  })
  meetingKey: number;

  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant du circuit',
    minimum: 1,
    example: 7,
  })
  circuitKey: number;

  @IsInt()
  @Min(2023)
  @ApiProperty({
    description: 'Année de la saison',
    minimum: 2023,
    example: 2025,
  })
  year: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Nom de la session',
    maxLength: 255,
    example: 'Race',
  })
  name: string;

  @IsEnum(SessionType)
  @ApiProperty({
    description: 'Type de session',
    enum: SessionType,
    example: SessionType.RACE,
  })
  sessionType: SessionType;

  @Type(() => Date)
  @IsDate()
  @ApiProperty({
    description: 'Date et heure de début (UTC)',
    example: '2025-03-16T04:00:00Z',
  })
  startDateTime: Date;

  @Type(() => Date)
  @IsDate()
  @ApiProperty({
    description: 'Date et heure de fin (UTC)',
    example: '2025-03-16T06:00:00Z',
  })
  endDateTime: Date;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    description: 'Indique si la session est annulée',
    example: false,
    default: false,
  })
  isCanceled?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => WeatherSummaryDto)
  @ApiPropertyOptional({
    description: 'Résumé météo de la session',
    type: WeatherSummaryDto,
  })
  weather?: WeatherSummaryDto;
}