import { ApiProperty } from '@nestjs/swagger';

export enum TyreCompound {
  HARD = 'HARD',
  INTERMEDIATE = 'INTERMEDIATE',
  MEDIUM = 'MEDIUM',
  SOFT = 'SOFT',
}

export class QualiteDto {
  @ApiProperty({ description: 'Nombre total de tours en Silver', example: 1145 })
  toursSilver!: number;

  @ApiProperty({ description: 'Nombre de tours avant application du filtre IQR', example: 808 })
  avantIQR!: number;

  @ApiProperty({ description: 'Nombre de tours retenus après filtrage', example: 685 })
  retenus!: number;

  @ApiProperty({ description: 'Indique si les données de contrôle de course sont disponibles', example: true })
  controleDisponible!: boolean;

  @ApiProperty({ description: 'Nombre de tours avec arrêt aux stands', example: 73 })
  avecArret!: number;

  @ApiProperty({ description: 'Nombre de tours sans arrêt aux stands', example: 1072 })
  sansArret!: number;
}

export class Q1PiloteDto {
  @ApiProperty({ description: 'Clé normalisée du pilote', example: 'max-verstappen' })
  driverKey!: string;

  @ApiProperty({ description: 'Nombre de tours retenus', example: 37 })
  tours!: number;

  @ApiProperty({ description: 'Temps médian au tour (secondes)', example: 101.335 })
  mediane!: number;

  @ApiProperty({ description: 'Écart type des temps au tour (secondes)', example: 3.498545 })
  ecartType!: number;

  @ApiProperty({ description: 'Temps moyen au tour (secondes)', example: 102.405622 })
  moyenne!: number;

  @ApiProperty({ description: 'Meilleur temps au tour (secondes)', example: 98.22 })
  meilleurTemps!: number;

  @ApiProperty({ description: 'Nom affiché du pilote', example: 'Max VERSTAPPEN' })
  pilote!: string;
}

export class Q2Dto {
  @ApiProperty({ description: 'Nombre d\'observations analysées', example: 685 })
  n!: number;

  @ApiProperty({ description: 'Coefficient de corrélation de Pearson vitesse radar / chrono', example: -0.578393 })
  r!: number;
}

export class Q3TourDto {
  @ApiProperty({ description: 'Numéro du tour', example: 3 })
  lapNumber!: number;

  @ApiProperty({ description: 'Nombre d\'observations', example: 2 })
  n!: number;

  @ApiProperty({ description: 'Temps médian du tour (secondes)', example: 111.301 })
  mediane!: number;
}

export class Q3PeriodeDto {
  @ApiProperty({ description: 'Période de la course', example: 'Debut' })
  periode!: string;

  @ApiProperty({ description: 'Nombre d\'observations', example: 162 })
  n!: number;

  @ApiProperty({ description: 'Temps médian de la période (secondes)', example: 105.49 })
  mediane!: number;
}

export class Q3Dto {
  @ApiProperty({ description: 'Statistiques par tour', type: [Q3TourDto] })
  tours!: Q3TourDto[];

  @ApiProperty({ description: 'Statistiques par période de course', type: [Q3PeriodeDto] })
  periodes!: Q3PeriodeDto[];
}

export class Q4ParAgeDto {
  @ApiProperty({ description: 'Âge du pneu (en tours)', example: 0 })
  tyreAge!: number;

  @ApiProperty({ description: 'Nombre d\'observations', example: 1 })
  count!: number;

  @ApiProperty({ description: 'Temps médian (secondes)', example: 100.47 })
  median!: number;
}

export class Q4PneuDto {
  @ApiProperty({ description: 'Nombre de tours sur cette gomme', example: 158 })
  n!: number;

  @ApiProperty({ description: 'Corrélation de Pearson entre âge du pneu et chrono', example: -0.400378 })
  r!: number;

  @ApiProperty({ description: 'Détail par âge de pneu', type: [Q4ParAgeDto] })
  parAge!: Q4ParAgeDto[];

  @ApiProperty({ description: 'Type de gomme', enum: TyreCompound, example: TyreCompound.HARD })
  pneu!: TyreCompound;

  @ApiProperty({ description: 'Temps médian pour cette gomme (secondes)', example: 103.7115 })
  mediane!: number;
}

export class Q5GroupeDto {
  @ApiProperty({ description: 'Groupe de température', example: 'Plus froid' })
  condition!: string;

  @ApiProperty({ description: 'Nombre de tours', example: 303 })
  nombreTours!: number;

  @ApiProperty({ description: 'Temps moyen au tour (secondes)', example: 103.234 })
  tempsMoyenSec!: number;

  @ApiProperty({ description: 'Temps médian au tour (secondes)', example: 103.083 })
  tempsMedianSec!: number;
}

export class Q5TemperatureTourStatsDto {
  @ApiProperty({ description: 'Nombre d\'observations', example: 685 })
  n!: number;

  @ApiProperty({ description: 'Corrélation température / numéro de tour', example: 0.067404 })
  r!: number;
}

export class Q5PiloteDto {
  @ApiProperty({ description: 'Nombre de tours', example: 25 })
  n!: number;

  @ApiProperty({ description: 'Corrélation température / chrono pour le pilote', example: 0.109242 })
  r!: number;

  @ApiProperty({ description: 'Clé normalisée du pilote', example: 'alexander-albon' })
  driverKey!: string;

  @ApiProperty({ description: 'Nom affiché du pilote', example: 'Alexander ALBON' })
  pilote!: string;

  @ApiProperty({ description: 'Groupes par température pour le pilote', type: [Q5GroupeDto] })
  groupes!: Q5GroupeDto[];

  @ApiProperty({ description: 'Températures relevées (°C)', type: [Number], example: [33.7, 33.2] })
  temperature!: number[];

  @ApiProperty({ description: 'Temps au tour correspondants (secondes)', type: [Number], example: [112.281, 109.321] })
  temps!: number[];
}

export class Q5Dto {
  @ApiProperty({ description: 'Nombre d\'observations', example: 685 })
  n!: number;

  @ApiProperty({ description: 'Corrélation globale température / chrono', example: -0.064538 })
  r!: number;

  @ApiProperty({ description: 'Température médiane de la piste (°C)', example: 33.4 })
  medianeC!: number;

  @ApiProperty({ description: 'Température minimale (°C)', example: 0 })
  minC!: number;

  @ApiProperty({ description: 'Température maximale (°C)', example: 34 })
  maxC!: number;

  @ApiProperty({ description: 'Relation température et numéro de tour', type: Q5TemperatureTourStatsDto })
  temperatureEtTour!: Q5TemperatureTourStatsDto;

  @ApiProperty({ description: 'Répartition globale par groupe de température', type: [Q5GroupeDto] })
  groupes!: Q5GroupeDto[];

  @ApiProperty({ description: 'Détail par pilote', type: [Q5PiloteDto] })
  pilotes!: Q5PiloteDto[];
}

export class GoldCourseResponseDto {
  @ApiProperty({ description: 'Identifiant du document (sessionKey)', example: 11731 })
  _id!: number;

  @ApiProperty({ description: 'Identifiant unique de la session', example: 11731 })
  sessionKey!: number;

  @ApiProperty({ description: 'Année de la saison', example: 2026 })
  year!: number;

  @ApiProperty({ description: 'Nom du circuit', example: 'Kuala Lumpur' })
  circuit!: string;

  @ApiProperty({ description: 'Identifiant du circuit', example: 12 })
  circuitKey!: number;

  @ApiProperty({ description: 'Métriques de qualité des données', type: QualiteDto })
  qualite!: QualiteDto;

  @ApiProperty({ description: 'Analyse Q1 : rythme et régularité par pilote', type: [Q1PiloteDto] })
  q1!: Q1PiloteDto[];

  @ApiProperty({ description: 'Analyse Q2 : corrélation vitesse radar et chrono', type: Q2Dto })
  q2!: Q2Dto;

  @ApiProperty({ description: 'Analyse Q3 : évolution du rythme par tour et période', type: Q3Dto })
  q3!: Q3Dto;

  @ApiProperty({ description: 'Analyse Q4 : impact des pneus et de leur âge', type: [Q4PneuDto] })
  q4!: Q4PneuDto[];

  @ApiProperty({ description: 'Analyse Q5 : impact de la température de piste', type: Q5Dto })
  q5!: Q5Dto;
}