import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from "class-validator";
import { HydratedDocument } from "mongoose";

export type DriverSeasonDocument = HydratedDocument<DriverSeason>;

@Schema({ timestamps: true })
export class DriverSeason {
    @IsNumber()
    @IsNotEmpty()
    @Min(1951)
    @Max(2026)
    @Prop({ required: true})
    year: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(15)
    @Prop({ required: true})
    teamName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    @Prop({ required: true})
    teamColour: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    @Max(99)
    @Prop({ required: true})
    number: number;
}

export const DriverSeasonSchema = SchemaFactory.createForClass(DriverSeason);