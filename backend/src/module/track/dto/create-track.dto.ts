import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, IsNumber, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CircuitType } from '../../../enums/circuit-type.enum.js';
import { CreateLayoutDto } from '../../layout/dto/create-layout.dto.js';

export class CreateTrackDto {
    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({
        description: 'L\'identifiant du circuit',
        example: '7',
    })
    circuitKey: number;

    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    @ApiProperty({ 
        description: 'Le nom commun du circuit',
        example: 'Spa-Francorchamps',
        maxLength: 255,
    })
    shortName: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    @ApiProperty({
        description: "la ville ou l'emplacement où le GP à lieu",
        example: 'Spa-Francorchamps',
        maxLength: 255,
    })
    location: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    @ApiProperty({
        description: "le pays ou l'emplacement où le GP à lieu",
        example: 'Belgique',
        maxLength: 255,
    })
    countryName: string;

    @IsNotEmpty()
    @IsEnum(CircuitType)
    @ApiProperty({
        description: "le type du circuit",
        example: CircuitType.PERMANENT,
    })
    circuitType: CircuitType;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    @ApiProperty({
        description: "url de l'image du circuit"
    })
    pictureUrl?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateLayoutDto)
    @ApiProperty({ type: [CreateLayoutDto], required: false })
    layouts?: CreateLayoutDto[]; //optional vu que le tracé est pas toujours retourné

}
