import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';

export class LapQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sessionKey: number;

  @IsOptional()
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  driverKey?: string;
}
