import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CompareUserLapQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2023)
  @ApiProperty({ description: 'Filtrer les chronos F1 par année', example: 2025, required: false})
  year?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Comparer avec un pilote F1 spécifique (ex: VER, LEC, HAM)', example: 'VER', required: false})
  driverKey?: string;
}