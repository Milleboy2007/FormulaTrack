import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Weather extends Document{
    @Prop({ type: Number, required: true })
    sessionKey: number;

    @Prop({ type: Number, required: false })
    meetingKey?: number; //tu peux use session.meetingKey si c'est pas là

    @Prop({ type: Date, required: true })
    date: Date; //utc, iso 8601

    @Prop({ type: Number })
    airTemperature?: number; //en Celsius

    @Prop({ type: Number })
    humidity?: number; // en %

    @Prop({ type: Number })
    pressure?: number; //mbar

    @Prop({ type: Boolean })
    rainfall?: boolean;

    @Prop({ type: Number })
    trackTemperature?: number;//celcius

    @Prop({ type: Number })
    windDirection?: number; // de 0-359 degrés

    @Prop({ type: Number })
    windSpeed?: number; // en m/s

}

export const WeatherSchema = SchemaFactory.createForClass(Weather);

WeatherSchema.index({ sessionKey: 1, date: 1 }, { unique: true }); //une mesure par session à cette timestamp