import { IsEmpty, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class DriverSeason {
    @IsNumber()
    @IsNotEmpty()
    year: number;

    @IsString()
    @IsNotEmpty()
    teamName: string;

    @IsString()
    @IsEmpty()
    teamColour: string;

    @IsNumber()
    @IsNotEmpty()
    number: number;
}