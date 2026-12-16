import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RaceEventController } from './race-event.controller.js';
import { RaceEventService } from './race-event.service.js';

describe('RaceEventController', () => {
  let controller: RaceEventController;

  const raceEventService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RaceEventController],
      providers: [
        { provide: RaceEventService, useValue: raceEventService },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();

    controller = module.get(RaceEventController);
  });

  it('findAll appelle le service avec les filtres', async () => {
    await controller.findAll({ page: 1, limit: 10, sessionKey: 9095 });

    expect(raceEventService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10, sessionKey: 9095 });
  });

  it('findOne appelle le service avec l eventKey', async () => {
    await controller.findOne('test-pit-1');

    expect(raceEventService.findOne).toHaveBeenCalledWith('test-pit-1');
  });

  it('create appelle le service avec le DTO', async () => {
    const dto = { eventKey: 'test-pit-1' } as never;

    await controller.create(dto);

    expect(raceEventService.create).toHaveBeenCalledWith(dto);
  });

  it('update appelle le service avec l eventKey et le DTO', async () => {
    await controller.update('test-pit-1', { stopDuration: 2.8 });

    expect(raceEventService.update).toHaveBeenCalledWith('test-pit-1', { stopDuration: 2.8 });
  });

  it('remove appelle le service avec l eventKey', async () => {
    await controller.remove('test-pit-1');

    expect(raceEventService.remove).toHaveBeenCalledWith('test-pit-1');
  });
});
