import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { PositionController } from './position.controller.js';
import { PositionService } from './position.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreatePositionDto } from './dto/create-position.dto.js';
import { UpdatePositionDto } from './dto/update-position.dto.js';
import { PositionQueryDto } from './dto/position-query.dto.js';

describe('PositionController', () => {
  let controller: PositionController;
  let positionService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    positionService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PositionController],
      providers: [
        {
          provide: PositionService,
          useValue: positionService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PositionController>(PositionController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should delegate to positionService.create with dto', async () => {
      const dto: CreatePositionDto = {
        date: new Date('2026-05-24T14:00:00.000Z'),
        driverKey: 'charles-leclerc',
        meetingKey: 1200,
        sessionKey: 9158,
        position: 1,
      };
      const expected = { _id: '507f1f77bcf86cd799439011', ...dto };
      positionService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(positionService.create).toHaveBeenCalledTimes(1);
      expect(positionService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should delegate to positionService.findAll with query', async () => {
      const query: PositionQueryDto = {
        page: 1,
        limit: 10,
        sessionKey: 9158,
        driverKey: 'charles-leclerc',
      };
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      positionService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(positionService.findAll).toHaveBeenCalledTimes(1);
      expect(positionService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should delegate to positionService.findOne with id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const expected = { _id: id, driverKey: 'charles-leclerc', position: 1 };
      positionService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(id);

      expect(positionService.findOne).toHaveBeenCalledTimes(1);
      expect(positionService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should delegate to positionService.update with id and dto', async () => {
      const id = '507f1f77bcf86cd799439011';
      const dto = { position: 2 } as UpdatePositionDto;
      const expected = { _id: id, position: 2 };
      positionService.update.mockResolvedValue(expected);

      const result = await controller.update(id, dto);

      expect(positionService.update).toHaveBeenCalledTimes(1);
      expect(positionService.update).toHaveBeenCalledWith(id, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to positionService.remove with id', async () => {
      const id = '507f1f77bcf86cd799439011';
      positionService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(id);

      expect(positionService.remove).toHaveBeenCalledTimes(1);
      expect(positionService.remove).toHaveBeenCalledWith(id);
      expect(result).toBeUndefined();
    });
  });
});