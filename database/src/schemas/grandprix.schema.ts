import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class GrandPrix extends Document {
  @Prop({ type: Number, required: true, unique: true })
  meetingKey: number;

  @Prop({ type: Number, required: true })
  year: number;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String })
  officialName?: string;

  @Prop({ type: Number, required: true })
  circuitKey: number;

  @Prop({ type: Date, required: true })
  dateStart: Date;

  @Prop({ type: Date, required: true })
  dateEnd: Date;

  @Prop({ type: Number, required: true }) // offset de l'heure du circuit (GMT), pour afficher les horaires en heure locale du circuit, so genre GP de mtl va show le starting time de mtl, pas celui du uk par exemple
  gmtOffset: number;

  @Prop({ type: Boolean, default: false })
  isCanceled: boolean;
}

export const GrandPrixSchema = SchemaFactory.createForClass(GrandPrix);

GrandPrixSchema.index({ year: 1 }); // GP par année
GrandPrixSchema.index({ circuitKey: 1 }); // GP par circuit