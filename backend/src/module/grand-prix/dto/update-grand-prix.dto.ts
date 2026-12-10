import { PartialType } from '@nestjs/swagger';
import { CreateGrandPrixDto } from './create-grand-prix.dto.js';

export class UpdateGrandPrixDto extends PartialType(CreateGrandPrixDto) {}
