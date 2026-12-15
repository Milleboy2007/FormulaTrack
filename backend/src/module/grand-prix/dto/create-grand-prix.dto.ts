import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateGrandPrixDto {
    @IsInt() @Min(1)
    @ApiProperty({ description: 'Identifiant du meeting OpenF1', example: 1255 })
    meetingKey: number;

    @IsInt() @Min(2023)
    @ApiProperty({ description: 'Année', example: 2025 })
    year: number;

    @IsNotEmpty() @IsString() @MaxLength(255)
    @ApiProperty({ description: 'Nom du Grand Prix', example: 'Belgian Grand Prix' })
    name: string;

    @IsOptional() @IsString() @MaxLength(255)
    @ApiProperty({ description: 'Nom officiel', required: false })
    officialName?: string;

    @IsInt() @Min(1)
    @ApiProperty({ description: 'Identifiant du circuit', example: 7 })
    circuitKey: number;

    @Type(() => Date) @IsDate()
    @ApiProperty({ description: 'Début du week-end (UTC)' })
    dateStart: Date;

    @Type(() => Date) @IsDate()
    @ApiProperty({ description: 'Fin du week-end (UTC)' })
    dateEnd: Date;

    @IsInt()
    @ApiProperty({ description: 'Décalage horaire local en minutes', example: 120 })
    gmtOffset: number;

    @IsBoolean()
    @ApiProperty({ description: 'Grand Prix annulé', example: false })
    isCanceled: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateGrandPrixDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Identifiant du meeting OpenF1', example: 1255 })
  meetingKey: number;

  @IsInt()
  @Min(2023)
  @ApiProperty({ description: 'Année', example: 2025 })
  year: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({ description: 'Nom du Grand Prix', example: 'Belgian Grand Prix' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Nom officiel',
    example: 'Formula 1 Rolex Belgian Grand Prix 2025',
    required: false,
  })
  officialName?: string;

  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Identifiant du circuit', example: 7 })
  circuitKey: number;

  @Type(() => Date)
  @IsDate()
  @ApiProperty({
    description: 'Début du week-end (UTC)',
    example: '2025-07-25T11:30:00.000Z',
  })
  dateStart: Date;

  @Type(() => Date)
  @IsDate()
  @ApiProperty({
    description: 'Fin du week-end (UTC)',
    example: '2025-07-27T15:00:00.000Z',
  })
  dateEnd: Date;

  @IsInt()
  @ApiProperty({ description: 'Décalage horaire local en minutes', example: 120 })
  gmtOffset: number;

  @IsBoolean()
  @ApiProperty({ description: 'Grand Prix annulé', example: false })
  isCanceled: boolean;
}