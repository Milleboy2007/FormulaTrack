import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateRaceEventDto } from './create-race-event.dto.js';

export class UpdateRaceEventDto extends PartialType(OmitType(CreateRaceEventDto, ['eventKey'] as const)) {}