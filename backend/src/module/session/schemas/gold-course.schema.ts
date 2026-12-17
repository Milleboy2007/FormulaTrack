import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GoldCourseDocument = HydratedDocument<GoldCourse>;

@Schema({ _id: false })
export class Qualite {
  @Prop({ required: true }) toursSilver!: number;
  @Prop({ required: true }) avantIQR!: number;
  @Prop({ required: true }) retenus!: number;
  @Prop({ required: true }) controleDisponible!: boolean;
  @Prop({ required: true }) avecArret!: number;
  @Prop({ required: true }) sansArret!: number;
}

@Schema({ _id: false })
export class Q1Pilote {
  @Prop({ required: true }) driverKey!: string;
  @Prop({ required: true }) tours!: number;
  @Prop({ required: true }) mediane!: number;
  @Prop({ required: true }) ecartType!: number;
  @Prop({ required: true }) moyenne!: number;
  @Prop({ required: true }) meilleurTemps!: number;
  @Prop({ required: true }) pilote!: string;
}

@Schema({ _id: false })
export class Q2Stats {
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;
}

@Schema({ _id: false })
export class Q3Tour {
  @Prop({ required: true }) lapNumber!: number;
  @Prop({ required: true }) n!: number;
  @Prop({ required: true }) mediane!: number;
}

@Schema({ _id: false })
export class Q3Periode {
  @Prop({ required: true }) periode!: string;
  @Prop({ required: true }) n!: number;
  @Prop({ required: true }) mediane!: number;
}

@Schema({ _id: false })
export class Q3Stats {
  @Prop({ type: [Q3Tour], required: true }) tours!: Q3Tour[];
  @Prop({ type: [Q3Periode], required: true }) periodes!: Q3Periode[];
}

@Schema({ _id: false })
export class Q4ParAge {
  @Prop({ required: true }) tyreAge!: number;
  @Prop({ required: true }) count!: number;
  @Prop({ required: true }) median!: number;
}

@Schema({ _id: false })
export class Q4Pneu {
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;

  @Prop({ type: [Q4ParAge], required: true }) parAge!: Q4ParAge[];
  @Prop({ required: true }) pneu!: string;
  @Prop({ required: true }) mediane!: number;
}

@Schema({ _id: false })
export class Q5Groupe {
  @Prop({ required: true }) condition!: string;
  @Prop({ required: true }) nombreTours!: number;
  @Prop({ required: true }) tempsMoyenSec!: number;
  @Prop({ required: true }) tempsMedianSec!: number;
}

@Schema({ _id: false })
export class Q5TemperatureTourStats {
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;
}

@Schema({ _id: false })
export class Q5Pilote {
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;

  @Prop({ required: true }) driverKey!: string;
  @Prop({ required: true }) pilote!: string;
  @Prop({ type: [Q5Groupe], required: true }) groupes!: Q5Groupe[];
  @Prop({ type: [Number], required: true }) temperature!: number[];
  @Prop({ type: [Number], required: true }) temps!: number[];
}

@Schema({ _id: false })
export class Q5Stats {
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;

  @Prop({ required: true }) medianeC!: number;
  @Prop({ required: true }) minC!: number;
  @Prop({ required: true }) maxC!: number;
  @Prop({ type: Q5TemperatureTourStats, required: true }) temperatureEtTour!: Q5TemperatureTourStats;
  @Prop({ type: [Q5Groupe], required: true }) groupes!: Q5Groupe[];
  @Prop({ type: [Q5Pilote], required: true }) pilotes!: Q5Pilote[];
}

@Schema({ _id: false })
export class Q6Facteur {
  @Prop({ required: true }) facteur!: string;
  @Prop({ required: true }) n!: number;

  @Prop({ type: Number, default: null })
  r!: number | null;
}

@Schema({ _id: false })
export class Q7DetailArret {
  @Prop({ required: true }) driverKey!: string;
  @Prop({ required: true }) tour!: number;
  @Prop({ required: true }) avant!: number;
  @Prop({ required: true }) apres!: number;
  @Prop({ required: true }) gain!: number;

  @Prop({ type: Number, default: null })
  toursRetour!: number | null;

  @Prop({ type: Number, default: null })
  passageSec!: number | null;
}

@Schema({ _id: false })
export class Q7Pilote {
  @Prop({ required: true }) driverKey!: string;
  @Prop({ required: true }) pilote!: string;
  @Prop({ required: true }) compares!: number;
  @Prop({ required: true }) gains!: number;
  @Prop({ required: true }) pertes!: number;
  @Prop({ required: true }) sansChangement!: number;

  @Prop({ type: Number, default: null })
  gainMoyen!: number | null;

  @Prop({ type: Number, default: null })
  gainMedian!: number | null;
}

@Schema({ _id: false })
export class Q7Stats {
  @Prop({ required: true }) compares!: number;
  @Prop({ required: true }) gains!: number;
  @Prop({ required: true }) pertes!: number;
  @Prop({ required: true }) sansChangement!: number;

  @Prop({ type: Number, default: null })
  gainMoyen!: number | null;

  @Prop({ type: Number, default: null })
  gainMedian!: number | null;

  @Prop({ required: true }) arrets!: number;
  @Prop({ required: true }) retours!: number;

  @Prop({ type: Number, default: null })
  retourMedian!: number | null;

  @Prop({ type: Q2Stats, required: true }) dureeEtPerte!: Q2Stats;
  @Prop({ type: [Q7DetailArret], required: true }) details!: Q7DetailArret[];
  @Prop({ type: [Q7Pilote], required: true }) pilotes!: Q7Pilote[];
}

@Schema({ _id: false })
export class ClassementPilote {
  @Prop({ required: true }) driverKey!: string;
  @Prop({ required: true }) pilote!: string;
  @Prop({ type: [Number], required: true }) positions!: (number | null)[];
}

@Schema({ _id: false })
export class ClassementStats {
  @Prop({ type: [Number], required: true }) tours!: number[];
  @Prop({ type: [ClassementPilote], required: true }) pilotes!: ClassementPilote[];
}

@Schema({ _id: false })
export class SyntheseStats {
  @Prop({ required: true }) tours!: number;

  @Prop({ type: String, default: null })
  plusRapide?: string | null;

  @Prop({ type: String, default: null })
  plusRegulier?: string | null;

  @Prop({ type: Number, default: null })
  correlationVitesse!: number | null;

  @Prop({ required: true }) periodeRapide!: string;

  @Prop({ type: String, default: null })
  pneuRapide?: string | null;

  @Prop({ type: Number, default: null })
  temperatureMediane!: number | null;

  @Prop({ type: Number, default: null })
  correlationTemperature!: number | null;

  @Prop({ type: String, default: null })
  facteurPrincipal?: string | null;

  @Prop({ type: Number, default: null })
  correlationFacteur?: number | null;

  @Prop({ required: true }) compares!: number;
  @Prop({ required: true }) gains!: number;
  @Prop({ required: true }) pertes!: number;
  @Prop({ required: true }) sansChangement!: number;

  @Prop({ type: Number, default: null })
  gainMoyen!: number | null;

  @Prop({ required: true }) pilotes!: number;
}

@Schema({ collection: 'gold_courses', strict: false })
export class GoldCourse {
  @Prop({ type: Number, required: true })
  _id!: number;

  @Prop({ required: true })
  sessionKey!: number;

  @Prop({ required: true })
  year!: number;

  @Prop({ type: String, default: null })
  circuit!: string | null;

  @Prop({ required: true })
  circuitKey!: number;

  @Prop({ type: Qualite, required: true })
  qualite!: Qualite;

  @Prop({ type: [Q1Pilote], required: true })
  q1!: Q1Pilote[];

  @Prop({ type: Q2Stats, required: true })
  q2!: Q2Stats;

  @Prop({ type: Q3Stats, required: true })
  q3!: Q3Stats;

  @Prop({ type: [Q4Pneu], required: true })
  q4!: Q4Pneu[];

  @Prop({ type: Q5Stats, required: true })
  q5!: Q5Stats;

  @Prop({ type: [Q6Facteur], required: true })
  q6!: Q6Facteur[];

  @Prop({ type: Object, required: true })
  matrice!: Record<string, Record<string, number | null>>;

  @Prop({ type: Q7Stats, required: true })
  q7!: Q7Stats;

  @Prop({ type: ClassementStats, required: true })
  classement!: ClassementStats;

  @Prop({ type: SyntheseStats, required: true })
  synthese!: SyntheseStats;

  @Prop({ type: Date, default: null })
  updatedAt!: Date | null;
}

export const GoldCourseSchema = SchemaFactory.createForClass(GoldCourse);