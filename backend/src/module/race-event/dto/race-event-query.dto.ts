import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto.js';
import { RaceEventType } from '../../../enums/race-event-type.enum.js';

export class RaceEventQueryDto extends PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sessionKey: number;

  @IsOptional()
  @IsIn([RaceEventType.PIT, RaceEventType.RACE_CONTROL])
  type?: RaceEventType;

  @IsOptional()
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  driverKey?: string;
}