import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';

export class PositionQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrer par identifiant de session',
    example: 9158,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sessionKey?: number;

  @ApiPropertyOptional({
    description: 'Filtrer par identifiant slug du pilote',
    example: 'charles-leclerc',
    pattern: '^[a-z0-9-]{2,60}$',
  })
  @IsOptional()
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  driverKey?: string;
}