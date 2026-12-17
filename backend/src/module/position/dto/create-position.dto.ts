import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, Matches, Min } from 'class-validator';

export class CreatePositionDto {
  @Type(() => Date)
  @IsDate()
  date: Date;

  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  driverKey: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  meetingKey?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  sessionKey: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  position?: number;
}