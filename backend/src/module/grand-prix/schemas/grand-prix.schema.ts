<<<<<<< HEAD
<<<<<<< HEAD
import { Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ timestamps: true })
export class GrandPrix {
        
}

export const GrandPrixSchema = SchemaFactory.createForClass(GrandPrix)
=======
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'grandprixes' })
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

  @Prop({ type: Boolean, default: false })
  isCanceled: boolean;
}

export const GrandPrixSchema = SchemaFactory.createForClass(GrandPrix);

GrandPrixSchema.index({ year: 1 }); // GP par année
GrandPrixSchema.index({ circuitKey: 1 }); // GP par circuit
<<<<<<< HEAD
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
