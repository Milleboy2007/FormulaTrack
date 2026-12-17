import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Position extends Document {
    @Prop({ type: Date, required: true}) //utc, ISO 8601
    date: Date;

    @Prop({ type: String, required: true })
    driverKey: string;

    @Prop({ type: Number, required: false })
    meetingKey: number;

    @Prop({ type: Number, required: true})
    sessionKey: number;

    @Prop({ type: Number, required: false})
    position?: number;
}

export const PositionSchema = SchemaFactory.createForClass(Position);
PositionSchema.index({ sessionKey: 1, driverKey: 1, date: 1 }, { unique: true });