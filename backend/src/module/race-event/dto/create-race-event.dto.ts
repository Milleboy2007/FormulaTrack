import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { RaceEventType } from '../../../enums/race-event-type.enum.js';
import { RaceEventCategory } from '../../../enums/race-event-category.enum.js';

export class CreateRaceEventDto {
    @IsNotEmpty() @IsString() @MaxLength(255)
    @ApiProperty({ description: "Clé unique de l'événement", example: '9912-pit-leclerc-23' })
    eventKey: string;

    @IsInt() @Min(1)
    @ApiProperty({ description: 'Identifiant de la session', example: 9912 })
    sessionKey: number;

    @IsEnum(RaceEventType)
    @ApiProperty({ enum: RaceEventType, example: RaceEventType.PIT })
    type: RaceEventType;

    @Type(() => Date) @IsDate()
    @ApiProperty({ description: "Date de l'événement (UTC)" })
    date: Date;

    @IsOptional() @IsString() @MaxLength(255)
    @ApiProperty({ description: 'Clé du pilote concerné', required: false })
    driverKey?: string;

    @IsOptional() @IsInt() @Min(1)
    @ApiProperty({ description: 'Numéro du tour', required: false })
    lapNumber?: number;

    @IsOptional() @IsNumber() @Min(0)
    @ApiProperty({ description: 'Durée dans la voie des stands (secondes)', required: false })
    laneDuration?: number;

    @IsOptional() @IsNumber() @Min(0)
    @ApiProperty({ description: "Durée de l'arrêt (secondes)", required: false })
    stopDuration?: number;

    @IsOptional() @IsString() @MaxLength(255)
    @ApiProperty({ description: 'Clé du pilote dépassé', required: false })
    overtakenDriverKey?: string;

    @IsOptional() @IsInt() @Min(1)
    @ApiProperty({ description: 'Nouvelle position après le dépassement', required: false })
    newPosition?: number;

    @IsOptional() @IsInt() @Min(1)
    @ApiProperty({ description: 'Numéro du virage', required: false })
    cornerNumber?: number;

    @IsOptional() @IsEnum(RaceEventCategory)
    @ApiProperty({ enum: RaceEventCategory, required: false })
    category?: RaceEventCategory;

    @IsOptional() @IsString() @MaxLength(50)
    @ApiProperty({ description: 'Type de drapeau', example: 'YELLOW', required: false })
    flag?: string;

    @IsOptional() @IsString() @MaxLength(500)
    @ApiProperty({ description: 'Message de la direction de course', required: false })
    message?: string;
}