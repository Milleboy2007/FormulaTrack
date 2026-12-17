import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { GrandPrixController } from './grand-prix.controller.js';
import { GrandPrixService } from './grand-prix.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';

describe('GrandPrixController', () => {
  let controller: GrandPrixController;
  let grandPrixService: {
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    grandPrixService = {
      findAll: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GrandPrixController],
      providers: [
        {
          provide: GrandPrixService,
          useValue: grandPrixService,
        },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<GrandPrixController>(GrandPrixController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should call grandPrixService.findAll with query', async () => {
      const query = { page: 1, limit: 10, year: 2026 } as GrandPrixQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      grandPrixService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(grandPrixService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should call grandPrixService.findOne with meetingKey', async () => {
      const expected = { meetingKey: 1200, name: 'Monaco GP' };
      grandPrixService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(1200);

      expect(grandPrixService.findOne).toHaveBeenCalledWith(1200);
      expect(result).toEqual(expected);
    });
  });

  describe('create', () => {
    it('should call grandPrixService.create with dto', async () => {
      const dto = { meetingKey: 1201, name: 'Canada GP' } as CreateGrandPrixDto;
      const expected = { _id: '1', ...dto };
      grandPrixService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(grandPrixService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call grandPrixService.update with meetingKey and dto', async () => {
      const dto = { name: 'Canada GP Updated' } as UpdateGrandPrixDto;
      const expected = { meetingKey: 1201, ...dto };
      grandPrixService.update.mockResolvedValue(expected);

      const result = await controller.update(1201, dto);

      expect(grandPrixService.update).toHaveBeenCalledWith(1201, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should call grandPrixService.remove with meetingKey', async () => {
      grandPrixService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(1201);

      expect(grandPrixService.remove).toHaveBeenCalledWith(1201);
      expect(result).toBeUndefined();
    });
  });
});