import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from "class-validator";

export class DriverSeasonDto {
    @ApiProperty({ example: 2026 })
    @IsNumber()
    @IsNotEmpty()
    @Min(1951)
    @Max(2026)
    year: number;

    @ApiProperty({ example: 'Ferrari' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(40)
    teamName: string;

    @ApiProperty({ example: 'E80020' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(6)
    teamColour: string;

    @ApiProperty({ example: 16 })
    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    @Max(99)
    number: number;
}
