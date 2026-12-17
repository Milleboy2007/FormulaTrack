import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LapQueryDto extends PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant unique de la session (course, qualification, etc.)',
    type: Number,
    minimum: 1,
    example: 11731,
  })
  sessionKey: number;

  @IsOptional()
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  @ApiPropertyOptional({
    description: 'Clé normalisée du pilote (minuscules et tirets)',
    type: String,
    pattern: '^[a-z0-9-]{2,60}$',
    example: 'charles-leclerc',
  })
  driverKey?: string;
}
