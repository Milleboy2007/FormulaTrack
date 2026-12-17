import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, Matches, Min } from 'class-validator';

export class CreatePositionDto {
  @ApiProperty({
    description: 'Horodatage de la position',
    example: '2026-05-24T14:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  @Type(() => Date)
  @IsDate()
  date: Date;

  @ApiProperty({
    description: 'Identifiant slug du pilote',
    example: 'charles-leclerc',
    pattern: '^[a-z0-9-]{2,60}$',
  })
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: charles-leclerc)' })
  driverKey: string;

  @ApiPropertyOptional({
    description: 'Identifiant du Grand Prix (meetingKey)',
    example: 1200,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  meetingKey?: number;

  @ApiProperty({
    description: 'Identifiant de la session',
    example: 9158,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sessionKey: number;

  @ApiPropertyOptional({
    description: 'Position du pilote au classement',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  position?: number;
}