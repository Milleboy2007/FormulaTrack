import { IsArray, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, ValidateNested } from "class-validator";
import { DriverSeasonDto } from "./driver-season.dto.js";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class CreatePilotDto {
    @ApiProperty({ example: 'charle' })
    @IsString()
    @IsNotEmpty()
    driverKey: string;
    
    @ApiProperty({ example: 'Charles Leclerc' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    fullName: string;

    @ApiProperty({ example: 'Charles' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    firstName: string;

    @ApiProperty({ example: 'Leclerc' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    lastName: string;

    @ApiProperty({ example: 'LEC' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    acronym: string;

    @ApiProperty({ example: 'https://www.formula1.com/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png.transform/1col/image.png' })
    @IsString()
    @IsOptional()
    @IsUrl()
    pictureUrl?: string;

    @ApiProperty({ type: [DriverSeasonDto] })
    @IsNotEmpty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => DriverSeasonDto)
    seasons: DriverSeasonDto[];
}
