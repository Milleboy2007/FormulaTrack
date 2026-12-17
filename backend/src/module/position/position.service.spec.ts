import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { PositionService } from './position.service.js';
import { Position } from './schemas/position.schema.js';
import { CreatePositionDto } from './dto/create-position.dto.js';
import { UpdatePositionDto } from './dto/update-position.dto.js';
import { PositionQueryDto } from './dto/position-query.dto.js';

describe('PositionService', () => {
  let service: PositionService;
  let positionModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findByIdAndUpdate: ReturnType<typeof vi.fn>;
    findByIdAndDelete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    positionModel = {
      create: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
      findById: vi.fn(),
      findByIdAndUpdate: vi.fn(),
      findByIdAndDelete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PositionService,
        {
          provide: getModelToken(Position.name),
          useValue: positionModel,
        },
      ],
    }).compile();

    service = module.get<PositionService>(PositionService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto: CreatePositionDto = {
      date: new Date('2026-05-24T14:00:00.000Z'),
      driverKey: 'charles-leclerc',
      meetingKey: 1200,
      sessionKey: 9158,
      position: 1,
    };

    it('should create and return a position', async () => {
      const created = { _id: 'pos-1', ...dto };
      positionModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(positionModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate error (code 11000)', async () => {
      positionModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      positionModel.create.mockRejectedValue(new Error('DB error'));

      await expect(service.create(dto)).rejects.toThrow('DB error');
    });
  });

  describe('findAll', () => {
    it('should return paginated positions filtered by sessionKey and driverKey', async () => {
      const items = [{ driverKey: 'charles-leclerc', sessionKey: 9158, position: 1 }];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      positionModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      positionModel.countDocuments.mockReturnValue({ exec: execCount });

      const query: PositionQueryDto = {
        page: 2,
        limit: 5,
        sessionKey: 9158,
        driverKey: 'charles-leclerc',
      };
      const result = await service.findAll(query);

      expect(positionModel.find).toHaveBeenCalledWith({
        sessionKey: 9158,
        driverKey: 'charles-leclerc',
      });
      expect(sort).toHaveBeenCalledWith({ date: 1, position: 1 });
      expect(skip).toHaveBeenCalledWith(5);
      expect(limit).toHaveBeenCalledWith(5);
      expect(positionModel.countDocuments).toHaveBeenCalledWith({
        sessionKey: 9158,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual({ data: items, total: 1, page: 2, limit: 5 });
    });

    it('should use default page and limit when omitted and empty filter', async () => {
      const execFind = vi.fn().mockResolvedValue([]);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      positionModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(0);
      positionModel.countDocuments.mockReturnValue({ exec: execCount });

      const result = await service.findAll({} as PositionQueryDto);

      expect(positionModel.find).toHaveBeenCalledWith({});
      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('should return position when found', async () => {
      const pos = { _id: 'pos-1', driverKey: 'charles-leclerc', position: 1 };
      positionModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(pos) });

      const result = await service.findOne('pos-1');

      expect(positionModel.findById).toHaveBeenCalledWith('pos-1');
      expect(result).toEqual(pos);
    });

    it('should throw NotFoundException when position is not found', async () => {
      positionModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return position', async () => {
      const dto = { position: 3 } as UpdatePositionDto;
      const updated = { _id: 'pos-1', position: 3 };
      positionModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update('pos-1', dto);

      expect(positionModel.findByIdAndUpdate).toHaveBeenCalledWith('pos-1', dto, {
        returnDocument: 'after',
        runValidators: true,
      });
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when position is not found', async () => {
      positionModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.update('missing', {} as UpdatePositionDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException on duplicate error (code 11000)', async () => {
      positionModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockRejectedValue({ code: 11000 }),
      });

      await expect(service.update('pos-1', {} as UpdatePositionDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('should delete position when found', async () => {
      positionModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: 'pos-1' }),
      });

      await expect(service.remove('pos-1')).resolves.toBeUndefined();
      expect(positionModel.findByIdAndDelete).toHaveBeenCalledWith('pos-1');
    });

    it('should throw NotFoundException when position is not found', async () => {
      positionModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    });
  });
});