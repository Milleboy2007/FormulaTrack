import { Controller, Get } from '@nestjs/common';
import { TrackService } from './track.service.js';

@Controller({ path: 'circuits', version: '1' })
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @Get()
  findAll() {
    return this.trackService.findAll();
  }
}
