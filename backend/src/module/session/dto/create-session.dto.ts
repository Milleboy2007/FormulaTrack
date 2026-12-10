// dto/create-session.dto.ts
import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator';
import { SessionType } from '../../../enums/session-type.enum.js';
import { Weather } from '../../../enums/weather.enum.js';

export class WeatherSummaryDto {
    @IsOptional() 
    @IsNumber()
    @ApiProperty({ description: "Température moyenne de l'air (°C)", example: 21.4, required: false })
    airTempAvg?: number;

    @IsOptional() 
    @IsNumber()
    @ApiProperty({ description: 'Température moyenne de la piste (°C)', example: 33.8, required: false })
    trackTempAvg?: number;

    @IsOptional() 
    @IsEnum(Weather)
    @ApiProperty({ enum: Weather, required: false })
    conditions?: Weather;
}

export class CreateSessionDto {
    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant de la session OpenF1', example: 9912 })
    sessionKey: number;

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant du meeting', example: 1255 })
    meetingKey: number;

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant du circuit', example: 7 })
    circuitKey: number;

    @IsInt() 
    @Min(2023) //api commence en 2023
    @ApiProperty({ description: 'Année', example: 2025 })
    year: number;

    @IsNotEmpty() 
    @IsString() 
    @MaxLength(255)
    @ApiProperty({ description: 'Nom de la session', example: 'Race' })
    name: string;

    @IsEnum(SessionType)
    @ApiProperty({ enum: SessionType, example: SessionType.RACE })
    type: SessionType;

    @Type(() => Date) 
    @IsDate()
    @ApiProperty({ description: 'Début (UTC)' })
    startDateTime: Date;

    @Type(() => Date) 
    @IsDate()
    @ApiProperty({ description: 'Fin (UTC)' })
    endDateTime: Date;

    @IsBoolean()
    @ApiProperty({ description: 'Session annulée', example: false })
    isCanceled: boolean;

    @IsOptional() 
    @ValidateNested() 
    @Type(() => WeatherSummaryDto)
    @ApiProperty({ type: WeatherSummaryDto, required: false })
    weather?: WeatherSummaryDto;
}
