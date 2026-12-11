import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class WeatherSummary {
  @Prop({ type: Number }) // température de l'extérieur
  airTempAvg?: number;

  @Prop({ type: Number }) // température de la piste/du sol
  trackTempAvg?: number;

  @Prop({ type: String, enum: ['Dry', 'Wet', 'Mixed'] })
  conditions?: string;
}
export const WeatherSummarySchema = SchemaFactory.createForClass(WeatherSummary);

@Schema({ timestamps: true })
export class Session extends Document {
  @Prop({ type: Number, required: true, unique: true })
  sessionKey: number;

  @Prop({ type: Number, required: true })
  meetingKey: number;

  @Prop({ type: Number, required: true })
  circuitKey: number;

  @Prop({ type: Number, required: true })
  year: number;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({
    type: String,
    enum: ['Practice', 'Qualifying', 'Sprint Qualifying', 'Sprint', 'Race'],
    required: true,
  })
  sessionType: string;

  @Prop({ type: Date, required: true })
  startDateTime: Date;

  @Prop({ type: Date, required: true })
  endDateTime: Date;

  @Prop({ type: Boolean, default: false })
  isCanceled: boolean;

  @Prop({ type: WeatherSummarySchema })
  weather?: WeatherSummary;
}

export const SessionSchema = SchemaFactory.createForClass(Session);

SessionSchema.index({ meetingKey: 1 }); // sessions par grand prix
SessionSchema.index({ circuitKey: 1, sessionType: 1 }); // sessions par type, par circuit