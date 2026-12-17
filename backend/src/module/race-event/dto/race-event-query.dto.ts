import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';
import { RaceEventType } from '../../../enums/race-event-type.enum.js';

export class RaceEventQueryDto extends PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({
    description: 'Identifiant unique de la session',
    type: Number,
    minimum: 1,
    example: 11731,
  })
  sessionKey: number;

  @IsOptional()
  @IsIn([RaceEventType.PIT, RaceEventType.RACE_CONTROL])
  @ApiPropertyOptional({
    description: 'Filtrer par type d\'événement',
    enum: RaceEventType,
    example: RaceEventType.PIT,
  })
  type?: RaceEventType;

  @IsOptional()
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  @ApiPropertyOptional({
    description: 'Clé normalisée du pilote',
    type: String,
    pattern: '^[a-z0-9-]{2,60}$',
    example: 'charles-leclerc',
  })
  driverKey?: string;
}