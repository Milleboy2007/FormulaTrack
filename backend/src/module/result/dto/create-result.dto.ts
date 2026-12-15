import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min} from 'class-validator';

export class CreateResultDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Identifiant du meeting (auto-rempli depuis Session si absent)', example: 1255, required: false})
  meetingKey?: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({ description: 'Clé du pilote', example: 'charles-leclerc' })
  driverKey: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({ description: 'Écurie du pilote lors de la session', example: 'Ferrari' })
  teamName: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Position finale', example: 3, required: false })
  position?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Position de départ', example: 2, required: false })
  startPosition?: number;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: 'Abandon (DNF)', example: false, default: false, required: false })
  dnf?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: 'Non partant (DNS)', example: false, default: false, required: false })
  dns?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: 'Disqualifié (DSQ)', example: false, default: false, required: false })
  dsq?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ description: 'Nombre de tours complétés', required: false })
  numberOfLaps?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Durée totale (secondes)', required: false })
  durationSeconds?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3)
  @IsNumber({}, { each: true })
  @ApiProperty({ description: 'Temps Q1/Q2/Q3 (secondes)', type: [Number], required: false })
  qualifyingTimes?: number[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Écart avec le leader (secondes)', required: false })
  gapToLeader?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ description: 'Tours de retard', required: false })
  lapsBehind?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Points obtenus', required: false })
  points?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Meilleur tour (secondes)', required: false })
  fastestLapTime?: number;
}