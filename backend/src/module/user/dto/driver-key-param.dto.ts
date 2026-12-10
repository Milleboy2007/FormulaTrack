import { Matches } from 'class-validator';

export class DriverKeyParamDto {
  @Matches(/^[a-z0-9-]{2,60}$/, { message: 'driverKey invalide (ex: max-verstappen)' })
  driverKey: string;
}