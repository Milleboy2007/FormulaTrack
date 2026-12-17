import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CompareUserLapQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2023)
  @ApiPropertyOptional({
    description: 'Filtrer les chronos F1 par année',
    type: Number,
    minimum: 2023,
    example: 2025,
  })
  year?: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'Comparer avec un pilote F1 spécifique (ex. VER, LEC, HAM)',
    type: String,
    example: 'VER',
  })
  driverKey?: string;
}