import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Circuit extends Document {
  @Prop({ type: Number, required: true, unique: true })
  circuitKey: number;

  @Prop({ type: String, required: true })
  shortName: string;

  @Prop({ type: String, required: true })
  location: string;

  @Prop({ type: String, required: true })
  countryName: string;

  @Prop({
    type: String,
    enum: ['Permanent', 'Temporary - Street', 'Temporary - Road'], // suit les types de l'api
    required: true,
  })
  circuitType: string;

  @Prop({type: String}) // au cas où l'url est missing
  pictureUrl?: string;
}

export const CircuitSchema = SchemaFactory.createForClass(Circuit);