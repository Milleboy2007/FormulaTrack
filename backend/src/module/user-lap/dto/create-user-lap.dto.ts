import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsNumber, IsOptional, IsPositive, IsString, MaxLength, Min, ValidateIf} from 'class-validator';

export class CreateUserLapDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Identifiant du circuit', example: 10 })
  circuitKey: number;

  @ValidateIf((o) => !o.sectors || o.sectors.length === 0)
  @IsNumber()
  @IsPositive()
  @ApiProperty({ description: 'Temps total au tour en secondes (optionnel si les 3 secteurs sont fournis)', example: 78.452, required: false})
  lapTime?: number;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsNumber({}, { each: true })
  @IsPositive({ each: true })
  @ApiProperty({ description: 'Temps des 3 secteurs en secondes [S1, S2, S3]', example: [27.12, 18.432, 32.9], required: false, type: [Number]})
  sectors?: number[];

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @ApiProperty({ description: 'Type de gomme utilisé', example: 'SOFT', required: false})
  tyreCompound?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiProperty({ description: 'Note optionnelle (simulateur, conditions, voiture)', example: 'F1 25 - Temps sec - Setup Qualif', required: false})
  notes?: string;
}