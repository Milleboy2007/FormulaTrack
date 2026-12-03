import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsEmpty, IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from "class-validator";
import { HydratedDocument } from "mongoose";

export type DriverSeasonDocument = HydratedDocument<DriverSeason>;

@Schema({ timestamps: true })
export class DriverSeason {
    @IsNumber()
    @IsNotEmpty()
    @Max(4)
    @Prop({ required: true})
    year: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(15)
    @Prop({ required: true})
    teamName: string;

    @IsString()
    @IsEmpty()
    @MaxLength(10)
    @Prop({ required: true})
    teamColour: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(2)
    @Prop({ required: true})
    number: number;
}

export const DriverSeasonSchema = SchemaFactory.createForClass(DriverSeason);