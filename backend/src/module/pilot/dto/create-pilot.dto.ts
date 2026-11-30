import { IsEmpty, IsNotEmpty, IsString, IsUrl } from "class-validator";
import { DriverSeason } from "../schemas/driver-season.entity.js";

export class CreatePilotDto {

    @IsNotEmpty()
    driverKey: string;
    
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsString()
    @IsEmpty()
    firstName: string;

    @IsString()
    @IsEmpty()
    lastName: string;

    @IsString()
    @IsNotEmpty()
    acronym: string;

    @IsUrl()
    pictureUrl?: string;

    @IsNotEmpty()
    seasons: DriverSeason[];
}
