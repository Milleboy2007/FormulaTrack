import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayNotEmpty, IsArray, IsEnum, IsInt, IsNotEmpty, IsNumber,
    IsString, IsUrl, Max, MaxLength, Min, ValidateNested,
} from 'class-validator';
import { CornerDirection } from '../../../enums/corner-direction.enum.js';


export class CornerDto {
    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Numéro du virage', example: 1 })
    cornerNumber: number;

    @IsNumber()
    @ApiProperty({ description: 'Coordonnée x (décimètres)', example: 1250 })
    xCoord: number;

    @IsNumber()
    @ApiProperty({ description: 'Coordonnée y (décimètres)', example: -830 })
    yCoord: number;

    @IsNumber() 
    @Min(0)
    @ApiProperty({ description: 'Distance depuis la ligne de départ (décimètres)', example: 8200 })
    distanceFromStart: number;

    @IsNumber() 
    @Min(-360) 
    @Max(360)
    @ApiProperty({ description: 'Angle du virage (degrés)', example: 94 })
    angle: number;

    @IsEnum(CornerDirection)
    @ApiProperty({ description: 'Direction du virage', example: CornerDirection.LEFT })
    direction: CornerDirection;
}

export class OutlineDto {
    @IsArray() 
    @ArrayNotEmpty() 
    @IsNumber({}, { each: true })
    @ApiProperty({ description: 'Coordonnées x du tracé', type: [Number] })
    x: number[];

    @IsArray() @ArrayNotEmpty() @IsNumber({}, { each: true })
    @ApiProperty({ description: 'Coordonnées y du tracé', type: [Number] })
    y: number[];
}

export class LayoutDto {
    @IsInt() 
    @Min(2023)
    @ApiProperty({ description: 'Année du tracé', example: 2025 })
    year: number;

    @ValidateNested() 
    @Type(() => OutlineDto)
    @ApiProperty({ type: OutlineDto })
    outline: OutlineDto;

    @IsArray() 
    @ValidateNested({ each: true }) 
    @Type(() => CornerDto)
    @ApiProperty({ type: [CornerDto] })
    corners: CornerDto[];

    @IsString() 
    @IsUrl() 
    @MaxLength(500)
    @ApiProperty({ description: 'URL du JSON source (circuit_info_url)' })
    infoUrl: string;
}