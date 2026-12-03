import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { DriverSeason, DriverSeasonSchema } from "./driver-season.schema.js";
import { IsEmpty, IsNotEmpty, IsString, MaxLength } from "class-validator";
import { HydratedDocument } from "mongoose";

export type PilotDocument = HydratedDocument<Pilot>;

@Schema({ timestamps: true})
export class Pilot{
    @IsString()
    @IsNotEmpty()
    @Prop({ required: true, unique: true})
    driverKey: string;
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @Prop({ required: true})
    fullName: string;
   
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @Prop({ required: true})
    firstName: string;
   
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @Prop({ required: true})
    lastName: string;
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    @Prop({ required: true})
    acronym: string;

    @IsString()
    @IsEmpty()
    @Prop({ required: false})
    pictureUrl?: string;
   
    @Prop({ type: [DriverSeasonSchema], default: [] })
    seasons: DriverSeason[]; 
}

export const PilotSchema = SchemaFactory.createForClass(Pilot);
