import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { DriverSeason, DriverSeasonSchema } from "./driver-season.schema.js";
import { IsEmpty, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { HydratedDocument } from "mongoose";

export type PilotDocument = HydratedDocument<Pilot>;

@Schema({ timestamps: true})
export class Pilot{
    @Prop({ required: true, unique: true})
    driverKey: string;
    
    @Prop({ required: true})
    fullName: string;
   
    @Prop({ required: true})
    firstName: string;
   
    @Prop({ required: true})
    lastName: string;
    
    @Prop({ required: true})
    acronym: string;

    @Prop({ required: false})
    pictureUrl?: string;
   
    @Prop({ type: [DriverSeasonSchema], default: [] })
    seasons: DriverSeason[]; 
}

export const PilotSchema = SchemaFactory.createForClass(Pilot);
