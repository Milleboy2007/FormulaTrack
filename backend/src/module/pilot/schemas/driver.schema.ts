import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { DriverSeason, DriverSeasonSchema } from "./driver-season.schema.js";
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Driver extends Document {
  @Prop({ type: String, required: true, unique: true }) // key faite avec nom du driver, permet de checker les duplicates avant de pull de l'api
  driverKey: string;

  @Prop({ type: String, required: true })
  fullName: string;

  @Prop({ type: String, required: false }) // au cas où y a juste le fullName
  firstName?: string;

  @Prop({ type: String, required: false }) // au cas où y a juste le fullName
  lastName?: string;

  @Prop({ type: String, required: true })
  acronym: string;

  @Prop({ type: String }) // au cas où l'url est vide/missing
  pictureUrl?: string;

  @Prop({ type: [DriverSeasonSchema], default: [] })
  seasons: DriverSeason[];
}

export const DriverSchema = SchemaFactory.createForClass(Driver);

DriverSchema.index({ 'seasons.year': 1 });