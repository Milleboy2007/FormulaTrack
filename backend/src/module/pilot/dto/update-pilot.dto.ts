import { PartialType } from '@nestjs/swagger';
import { CreatePilotDto } from './create-pilot.dto.js';

export class UpdatePilotDto extends PartialType(CreatePilotDto) {}
