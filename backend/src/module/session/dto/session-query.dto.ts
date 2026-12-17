import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';

export class SessionQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({
    description: 'Identifiant du circuit pour filtrer les sessions',
    type: Number,
    minimum: 1,
    example: 7,
  })
  circuitKey?: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'Type de session (ex. Race, Qualifying, Sprint)',
    type: String,
    example: 'Race',
  })
  type?: string;
}