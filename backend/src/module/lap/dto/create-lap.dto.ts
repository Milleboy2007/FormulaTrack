import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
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

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Identifiant du circuit', example: 7 })
    circuitKey: number;

    @IsInt() 
    @Min(1)
    @ApiProperty({ description: 'Numéro du tour', example: 12 })
    lapNumber: number;

    @IsOptional() 
    @IsNumber() 
    @Min(0)
    @ApiProperty({ description: 'Temps au tour (secondes)', example: 106.512, required: false })
    lapTime?: number;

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