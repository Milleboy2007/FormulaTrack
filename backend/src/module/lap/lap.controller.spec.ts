import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { LapController } from './lap.controller.js';
import { LapService } from './lap.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateLapDto } from './dto/create-lap.dto.js';
import { UpdateLapDto } from './dto/update-lap.dto.js';
import { LapQueryDto } from './dto/lap-query.dto.js';

describe('LapController', () => {
  let controller: LapController;
  let lapService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    lapService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LapController],
      providers: [
        {
          provide: LapService,
          useValue: lapService,
        },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<LapController>(LapController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call lapService.create with dto and return result', async () => {
      const dto = { sessionKey: 9158, driverKey: '1', lapNumber: 1 } as CreateLapDto;
      const expected = { _id: '507f1f77bcf86cd799439011', ...dto };
      lapService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(lapService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should call lapService.findAll with query', async () => {
      const query = { page: 1, limit: 20, sessionKey: 9158, driverKey: '1' } as LapQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 20 };
      lapService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(lapService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should call lapService.findOne with id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const expected = { _id: id, lapNumber: 5 };
      lapService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(id);

      expect(lapService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call lapService.update with id and dto', async () => {
      const id = '507f1f77bcf86cd799439011';
      const dto = { lapTime: 78.412 } as UpdateLapDto;
      const expected = { _id: id, lapTime: 78.412 };
      lapService.update.mockResolvedValue(expected);

      const result = await controller.update(id, dto);

      expect(lapService.update).toHaveBeenCalledWith(id, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should call lapService.remove with id', async () => {
      const id = '507f1f77bcf86cd799439011';
      lapService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(id);

      expect(lapService.remove).toHaveBeenCalledWith(id);
      expect(result).toBeUndefined();
    });
  });
});