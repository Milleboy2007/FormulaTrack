import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class PodiumEntry {
  @Prop({ type: Number, required: true })
  position: number;

  @Prop({ type: String, required: true })
  driverKey: string;

  @Prop({ type: Number }) // secondes (temps total pour le 1er, écart au leader pour les autres)
  gapToLeader?: number;
}
export const PodiumEntrySchema = SchemaFactory.createForClass(PodiumEntry);

@Schema({ _id: false })
export class DriverRaceSummary {
  @Prop({ type: String, required: true })
  driverKey: string;

  @Prop({ type: Number }) // position de départ (starting_grid), absente si pas dispo
  startPosition?: number;

  @Prop({ type: Number }) // absente si DNS/DSQ
  finishPosition?: number;

  @Prop({ type: Number }) // finishPosition - startPosition, positif = a gagné des places
  positionsGained?: number;

  @Prop({ type: Number, default: 0 })
  pitStops: number;

  @Prop({ type: [String], default: [] }) // ordre des pneus, ex: ['MEDIUM', 'HARD']
  tyreSequence: string[];

  @Prop({ type: Number }) // secondes, meilleur tour de la course
  bestLapTime?: number;
}
export const DriverRaceSummarySchema = SchemaFactory.createForClass(DriverRaceSummary);

@Schema({ _id: false })
export class KeyMoment {
  @Prop({ type: String, enum: ['Overtake', 'PitStop', 'SafetyCar', 'Retirement'], required: true })
  type: string;

  @Prop({ type: Number, required: true })
  lapNumber: number;

  @Prop({ type: String }) // le pilote principal (celui qui dépasse, qui abandonne...)
  driverKey?: string;

  @Prop({ type: String }) // le pilote dépassé, si applicable
  otherDriverKey?: string;

  @Prop({ type: Number }) // virage où ça s'est joué, dérivé (absent si inconnu)
  cornerNumber?: number;

  @Prop({ type: String, enum: ['OnTrack', 'Pit', 'SafetyCar', 'Penalty', 'Unknown'], default: 'Unknown' }) // cause probable, dérivée (inférence, pas un fait de l'API)
  cause: string;

  @Prop({ type: String }) // lien vers l'événement source (RaceEvent.eventKey)
  eventKey?: string;
}
export const KeyMomentSchema = SchemaFactory.createForClass(KeyMoment);

@Schema({ timestamps: true })
export class RaceSummary extends Document {
  @Prop({ type: Number, required: true, unique: true }) // une seule fiche par session de course
  sessionKey: number;

  @Prop({ type: Number, required: true })
  meetingKey: number;

  @Prop({ type: Number, required: true })
  circuitKey: number;

  @Prop({ type: Number, required: true })
  year: number;

  @Prop({ type: String, enum: ['Race', 'Sprint'], required: true })
  sessionType: string;

  @Prop({ type: [PodiumEntrySchema], default: [] })
  podium: PodiumEntry[];

  @Prop({ type: String }) // 1er de la grille (starting_grid), absent si pas dispo
  poleDriverKey?: string;

  @Prop({ type: String }) // meilleur tour de la course
  fastestLapDriverKey?: string;

  @Prop({ type: Number }) // secondes
  fastestLapTime?: number;

  @Prop({ type: Number, default: 0 })
  totalOvertakes: number; // dépassements en piste seulement (pit/pénalités filtrés)

  @Prop({ type: Number, default: 0 })
  totalPitStops: number;

  @Prop({ type: Number, default: 0 })
  safetyCarPeriods: number; // SC + VSC

  @Prop({ type: Number, default: 0 })
  retirements: number; // nombre de DNF

  @Prop({ type: [KeyMomentSchema], default: [] })
  keyMoments: KeyMoment[];

  @Prop({ type: [DriverRaceSummarySchema], default: [] })
  drivers: DriverRaceSummary[];

  @Prop({ type: String, enum: ['Partial', 'Complete'], default: 'Partial' }) // 'Partial' tant que les résultats officiels ne sont pas publiés
  status: string;

  @Prop({ type: Number, default: 1 }) // version de la logique de génération, pour savoir quoi régénérer
  summaryVersion: number;

  @Prop({ type: Date }) // moment de la dernière génération
  generatedAt?: Date;
}

export const RaceSummarySchema = SchemaFactory.createForClass(RaceSummary);

RaceSummarySchema.index({ circuitKey: 1, year: 1 });
RaceSummarySchema.index({ meetingKey: 1 });