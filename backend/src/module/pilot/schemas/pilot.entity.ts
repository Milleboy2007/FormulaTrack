import { DriverSeason } from "./driver-season.entity.js";

export class Pilot {
    driverKey: string;
       
    fullName: string;
   
    firstName: string;
   
    lastName: string;
   
    acronym: string;

    pictureUrl?: string;
   
    seasons: DriverSeason[]; 
}
