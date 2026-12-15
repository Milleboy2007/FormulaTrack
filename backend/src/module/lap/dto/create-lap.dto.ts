import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsDate, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateLapDto {
    @Type(() => Date) 
    @IsDate()
    @ApiProperty({ description: 'Début du tour (UTC)' })
    dateStart: Date;

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant de la session', example: 9912 })
    sessionKey: number;

    @IsNotEmpty() 
    @IsString() 
    @MaxLength(255)
    @ApiProperty({ description: 'Clé du pilote', example: 'charles-leclerc' })
    driverKey: string;

    @IsOptional()
    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant du circuit', example: 7, required: false })
    circuitKey?: number;

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Numéro du tour', example: 12 })
    lapNumber: number;

    @IsOptional() 
    @IsNumber() 
    @Min(0)
    @ApiProperty({ description: 'Temps au tour (secondes)', example: 106.512, required: false })
    lapTime?: number;

    @IsNumber()
    @Min(0)
    @ApiProperty({ description: 'Vitesse au speed trap (km/h)', example: 312.4 })
    stSpeed: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @ApiProperty({ description: 'Vitesse maximale du tour (km/h)', example: 328.1, required: false })
    topSpeed?: number;

    @IsOptional() 
    @IsArray() 
    @ArrayMaxSize(3) 
    @IsNumber({}, { each: true })
    @ApiProperty({ description: 'Temps des secteurs 1/2/3 (secondes)', type: [Number], required: false })
    sectors?: number[];

    @IsBoolean()
    @ApiProperty({ description: 'Tour de sortie des stands', example: false })
    isPitOutLap: boolean;

    @IsOptional()
    @IsBoolean()
    @ApiProperty({ description: 'Tour normal, sans incident', example: true, required: false })
    isCleanLap?: boolean;

    @IsOptional() 
    @IsNumber() 
    @Min(0)
    @ApiProperty({ description: 'Vitesse au point intermédiaire 1 (km/h)', required: false })
    intermediateSpeed1?: number;

    @IsOptional() 
    @IsNumber() 
    @Min(0)
    @ApiProperty({ description: 'Vitesse au point intermédiaire 2 (km/h)', required: false })
    intermediateSpeed2?: number;

    @IsOptional() 
    @IsString() 
    @MaxLength(50)
    @ApiProperty({ description: 'Type de pneu', example: 'MEDIUM', required: false })
    tyreCompound?: string;

    @IsOptional() 
    @IsInt() 
    @Min(0)
    @ApiProperty({ description: 'Âge du pneu (tours)', required: false })
    tyreAge?: number;
}