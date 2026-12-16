import { ApiProperty } from '@nestjs/swagger';

export enum TyreCompound {
  HARD = 'HARD',
  INTERMEDIATE = 'INTERMEDIATE',
  MEDIUM = 'MEDIUM',
  SOFT = 'SOFT',
}

export class QualiteDto {
  @ApiProperty({ example: 1145 }) toursSilver!: number;
  @ApiProperty({ example: 808 }) avantIQR!: number;
  @ApiProperty({ example: 685 }) retenus!: number;
  @ApiProperty({ example: true }) controleDisponible!: boolean;
  @ApiProperty({ example: 73 }) avecArret!: number;
  @ApiProperty({ example: 1072 }) sansArret!: number;
}

export class Q1PiloteDto {
  @ApiProperty({ example: 'max-verstappen' }) driverKey!: string;
  @ApiProperty({ example: 37 }) tours!: number;
  @ApiProperty({ example: 101.335 }) mediane!: number;
  @ApiProperty({ example: 3.498545 }) ecartType!: number;
  @ApiProperty({ example: 102.405622 }) moyenne!: number;
  @ApiProperty({ example: 98.22 }) meilleurTemps!: number;
  @ApiProperty({ example: 'Max VERSTAPPEN' }) pilote!: string;
}

export class Q2Dto {
  @ApiProperty({ example: 685 }) n!: number;
  @ApiProperty({ example: -0.578393 }) r!: number;
}

export class Q3TourDto {
  @ApiProperty({ example: 3 }) lapNumber!: number;
  @ApiProperty({ example: 2 }) n!: number;
  @ApiProperty({ example: 111.301 }) mediane!: number;
}

export class Q3PeriodeDto {
  @ApiProperty({ example: 'Debut' }) periode!: string;
  @ApiProperty({ example: 162 }) n!: number;
  @ApiProperty({ example: 105.49 }) mediane!: number;
}

export class Q3Dto {
  @ApiProperty({ type: [Q3TourDto] }) tours!: Q3TourDto[];
  @ApiProperty({ type: [Q3PeriodeDto] }) periodes!: Q3PeriodeDto[];
}

export class Q4ParAgeDto {
  @ApiProperty({ example: 0 }) tyreAge!: number;
  @ApiProperty({ example: 1 }) count!: number;
  @ApiProperty({ example: 100.47 }) median!: number;
}

export class Q4PneuDto {
  @ApiProperty({ example: 158 }) n!: number;
  @ApiProperty({ example: -0.400378 }) r!: number;
  @ApiProperty({ type: [Q4ParAgeDto] }) parAge!: Q4ParAgeDto[];
  @ApiProperty({ enum: TyreCompound, example: TyreCompound.HARD }) pneu!: TyreCompound;
  @ApiProperty({ example: 103.7115 }) mediane!: number;
}

export class Q5GroupeDto {
  @ApiProperty({ example: 'Plus froid' }) condition!: string;
  @ApiProperty({ example: 303 }) nombreTours!: number;
  @ApiProperty({ example: 103.234 }) tempsMoyenSec!: number;
  @ApiProperty({ example: 103.083 }) tempsMedianSec!: number;
}

export class Q5TemperatureTourStatsDto {
  @ApiProperty({ example: 685 }) n!: number;
  @ApiProperty({ example: 0.067404 }) r!: number;
}

export class Q5PiloteDto {
  @ApiProperty({ example: 25 }) n!: number;
  @ApiProperty({ example: 0.109242 }) r!: number;
  @ApiProperty({ example: 'alexander-albon' }) driverKey!: string;
  @ApiProperty({ example: 'Alexander ALBON' }) pilote!: string;
  @ApiProperty({ type: [Q5GroupeDto] }) groupes!: Q5GroupeDto[];
  @ApiProperty({ type: [Number], example: [33.7, 33.2] }) temperature!: number[];
  @ApiProperty({ type: [Number], example: [112.281, 109.321] }) temps!: number[];
}

export class Q5Dto {
  @ApiProperty({ example: 685 }) n!: number;
  @ApiProperty({ example: -0.064538 }) r!: number;
  @ApiProperty({ example: 33.4 }) medianeC!: number;
  @ApiProperty({ example: 0 }) minC!: number;
  @ApiProperty({ example: 34 }) maxC!: number;
  @ApiProperty({ type: Q5TemperatureTourStatsDto }) temperatureEtTour!: Q5TemperatureTourStatsDto;
  @ApiProperty({ type: [Q5GroupeDto] }) groupes!: Q5GroupeDto[];
  @ApiProperty({ type: [Q5PiloteDto] }) pilotes!: Q5PiloteDto[];
}

export class GoldCourseResponseDto {
  @ApiProperty({ example: 11731 }) _id!: number;
  @ApiProperty({ example: 11731 }) sessionKey!: number;
  @ApiProperty({ example: 2026 }) year!: number;
  @ApiProperty({ example: 'Kuala Lumpur' }) circuit!: string;
  @ApiProperty({ example: 12 }) circuitKey!: number;
  @ApiProperty({ type: QualiteDto }) qualite!: QualiteDto;
  @ApiProperty({ type: [Q1PiloteDto] }) q1!: Q1PiloteDto[];
  @ApiProperty({ type: Q2Dto }) q2!: Q2Dto;
  @ApiProperty({ type: Q3Dto }) q3!: Q3Dto;
  @ApiProperty({ type: [Q4PneuDto] }) q4!: Q4PneuDto[];
  @ApiProperty({ type: Q5Dto }) q5!: Q5Dto;
}