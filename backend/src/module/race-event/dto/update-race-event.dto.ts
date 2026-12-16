import { PartialType } from '@nestjs/mapped-types';
import { CreateRaceEventDto } from './create-race-event.dto.js';

export class UpdateRaceEventDto extends PartialType(CreateRaceEventDto) {}
