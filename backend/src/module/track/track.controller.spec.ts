import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackController } from './track.controller.js';
import { TrackService } from './track.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

describe('TrackController', () => {
  let controller: TrackController;
  let trackService: {
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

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

  describe('findAll', () => {
    it('should delegate to trackService.findAll with query', async () => {
      const query = { page: 1, limit: 10 } as unknown as PaginationQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      trackService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(trackService.findAll).toHaveBeenCalledTimes(1);
      expect(trackService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should delegate to trackService.findOne with circuitKey', async () => {
      const expected = { circuitKey: 7, shortName: 'Monza' };
      trackService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(7);

      expect(trackService.findOne).toHaveBeenCalledTimes(1);
      expect(trackService.findOne).toHaveBeenCalledWith(7);
      expect(result).toEqual(expected);
    });
  });

  describe('create', () => {
    it('should delegate to trackService.create with dto', async () => {
      const dto = { circuitKey: 7, shortName: 'Monza' } as unknown as CreateTrackDto;
      const expected = { _id: 'trk-1', ...dto };
      trackService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(trackService.create).toHaveBeenCalledTimes(1);
      expect(trackService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should delegate to trackService.update with circuitKey and dto', async () => {
      const dto = { shortName: 'Autodromo Nazionale Monza' } as unknown as UpdateTrackDto;
      const expected = { circuitKey: 7, ...dto };
      trackService.update.mockResolvedValue(expected);

      const result = await controller.update(7, dto);

      expect(trackService.update).toHaveBeenCalledTimes(1);
      expect(trackService.update).toHaveBeenCalledWith(7, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to trackService.remove with circuitKey', async () => {
      trackService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(7);

      expect(trackService.remove).toHaveBeenCalledTimes(1);
      expect(trackService.remove).toHaveBeenCalledWith(7);
      expect(result).toBeUndefined();
    });
  });
});