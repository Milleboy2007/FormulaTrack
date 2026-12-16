import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackController } from './track.controller.js';
import { TrackService } from './track.service.js';

describe('TrackController', () => {
  let controller: TrackController;

  const trackService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TrackController],
      providers: [
        { provide: TrackService, useValue: trackService },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();

    controller = module.get(TrackController);
  });

  it('findAll transmet la pagination au service', async () => {
    const page = { data: [], total: 0, page: 1, limit: 10 };
    trackService.findAll.mockResolvedValue(page);

    await expect(controller.findAll({ page: 1, limit: 10 })).resolves.toEqual(page);
    expect(trackService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
  });

  it('findOne transmet le circuitKey au service', async () => {
    trackService.findOne.mockResolvedValue({ circuitKey: 9 });

    await expect(controller.findOne(9)).resolves.toEqual({ circuitKey: 9 });
    expect(trackService.findOne).toHaveBeenCalledWith(9);
  });

  it('create transmet le DTO au service', async () => {
    const dto = { circuitKey: 9999 } as never;
    trackService.create.mockResolvedValue(dto);

    await controller.create(dto);

    expect(trackService.create).toHaveBeenCalledWith(dto);
  });

  it('update transmet le circuitKey et le DTO au service', async () => {
    trackService.update.mockResolvedValue({ circuitKey: 9, shortName: 'COTA' });

    await controller.update(9, { shortName: 'COTA' });

    expect(trackService.update).toHaveBeenCalledWith(9, { shortName: 'COTA' });
  });

  it('remove transmet le circuitKey au service', async () => {
    trackService.remove.mockResolvedValue(undefined);

    await controller.remove(9);

    expect(trackService.remove).toHaveBeenCalledWith(9);
  });
});
