import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class UserLap extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Number, required: true })
  circuitKey: number;

  @Prop({ type: Number, required: true })
  lapTime: number; // en secondes (calculé depuis sectors si fourni)

  @Prop({ type: [Number], default: undefined })
  sectors?: number[]; // [secteur1, secteur2, secteur3] en secondes

  @Prop({ type: String })
  tyreCompound?: string; // SOFT, MEDIUM, HARD...

  @Prop({ type: String })
  notes?: string; // ex: jeu/simu, conditions, réglages

  @Prop({ type: Boolean, default: false })
  isPersonalBest: boolean;
}

export const UserLapSchema = SchemaFactory.createForClass(UserLap);

UserLapSchema.index({ userId: 1, circuitKey: 1, lapTime: 1 });
UserLapSchema.index({ userId: 1, createdAt: -1 });