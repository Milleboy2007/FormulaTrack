import { PartialType } from '@nestjs/swagger';
import { CreateLayoutDto } from './create-layout.dto.js';

export class UpdateLayoutDto extends PartialType(CreateLayoutDto) {}
