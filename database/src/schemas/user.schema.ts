import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop ({type: String, required: true})
  role:string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  @Prop({ type: [String], default: [] })
  favoriteDriverKeys: string[];

  @Prop({ type: [Number], default: [] })
  favoriteCircuitKeys: number[];

  @Prop({ type: [Number], default: [] })
  favoriteSessionKeys: number[];
}

export const UserSchema = SchemaFactory.createForClass(User);