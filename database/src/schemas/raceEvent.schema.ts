import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class RaceEvent extends Document {
  @Prop({ type: String, required: true, unique: true }) // clé crée quand on insert les données pour éviter les doublons
  eventKey: string;

  @Prop({ type: Number, required: true })
  sessionKey: number;

  @Prop({ type: String, enum: ['Pit', 'Overtake', 'RaceControl'], required: true })
  type: string;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: String }) // vide pour les événements de piste (drapeau jaune, safety car, vsc)
  driverKey?: string;

  @Prop({ type: Number })
  lapNumber?: number;

  // info par rapport aux pit stopes
  @Prop({ type: Number }) // secondes dans la voie des stands
  laneDuration?: number;

  @Prop({ type: Number }) // secondes en arrêt, dispo seulement depuis le GP des États-Unis 2024 (so plus vieux ont pas)
  stopDuration?: number;

  // info overtake
  @Prop({ type: String }) // le pilote dépassé (driverKey = celui qui dépasse)
  overtakenDriverKey?: string;

  @Prop({ type: Number }) // position du pilote qui dépasse après l'overtake
  newPosition?: number;

  @Prop({ type: Number }) // calculé plus tard (à partir de location + virages), pas fourni par l'API
  cornerNumber?: number;

  // info raceControl
  @Prop({ type: String }) // 'Flag', 'SafetyCar', etc. (catégorie de l'API)
  category?: string;

  @Prop({ type: String }) // 'YELLOW', 'RED', 'GREEN', etc.
  flag?: string;

  @Prop({ type: String })
  message?: string;
}

export const RaceEventSchema = SchemaFactory.createForClass(RaceEvent);

RaceEventSchema.index({ sessionKey: 1, type: 1, date: 1 }); // timeline d'une session, filtrée par type
RaceEventSchema.index({ sessionKey: 1, driverKey: 1 }); // tout ce qui concerne un pilote dans une course