import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GrandPrixQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2023)
  @ApiPropertyOptional({ description: 'Année du Grand Prix (minimum 20223)', example: 2026 })
  year?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ description: 'Identifiant du circuit', example: 61 })
  circuitKey?: number;
}