import { PartialType } from '@nestjs/swagger';
import { CreateLapDto } from './create-lap.dto.js';

export class UpdateLapDto extends PartialType(CreateLapDto) {}