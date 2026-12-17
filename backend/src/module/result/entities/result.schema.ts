import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Result extends Document {
  @Prop({ type: Number, required: true })
  sessionKey: number;
  
  @Prop({ type: Number, required: false })
  meetingKey?: number; //si tu l'a pas, tu peux utiliser Session.meetingKey 

  @Prop({ type: String, required: true })
  driverKey: string;

  @Prop({ type: String, required: true })
  teamName: string; //la team du driver au moment de la course (so une course de lewis hamilton en 2024 va show mercedes, mais une course de lui en 2026 va show ferrari)

  @Prop({ type: Number }) // peut être null dans les cas dns/dsq
  position?: number;

  @Prop({ type: Number }) // même chose, peut être null dans les cas dns/dsq
  startPosition?: number;

  @Prop({ type: Boolean, default: false })
  dnf: boolean;

  @Prop({ type: Boolean, default: false })
  dns: boolean;

  @Prop({ type: Boolean, default: false })
  dsq: boolean;

  @Prop({ type: Number }) // même chose, peut être null dans les cas dns/dsq
  numberOfLaps?: number;

  @Prop({ type: Number }) // temps de la course au complet si une race, best lap time si pratique ou qualif
  durationSeconds?: number;

  @Prop({ type: [Number], default: undefined }) // Q1-Q3, seulement pour les qualifying sessions
  qualifyingTimes?: number[];

  @Prop({ type: Number }) // secondes
  gapToLeader?: number;

  @Prop({ type: Number }) // le N de '+N LAP(S)', absent si 0
  lapsBehind?: number;

  @Prop({ type: Number }) // optional, peut être mis plus tard
  points?: number;

  @Prop({ type: Number }) // secondes, pris de laps
  fastestLapTime?: number;
}

export const ResultSchema = SchemaFactory.createForClass(Result);

ResultSchema.index({ sessionKey: 1, driverKey: 1 }, { unique: true });
ResultSchema.index({ driverKey: 1 });