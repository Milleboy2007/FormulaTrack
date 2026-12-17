import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { GrandPrixService } from './grand-prix.service.js';
import { GrandPrix } from './schemas/grand-prix.schema.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';

describe('GrandPrixService', () => {
  let service: GrandPrixService;
  let grandPrixModel: {
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    grandPrixModel = {
      find: vi.fn(),
      countDocuments: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GrandPrixService,
        {
          provide: getModelToken(GrandPrix.name),
          useValue: grandPrixModel,
        },
      ],
    }).compile();

    service = module.get<GrandPrixService>(GrandPrixService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated grand prix filtered by year and circuitKey', async () => {
      const items = [{ meetingKey: 1200, year: 2026, circuitKey: 63 }];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      grandPrixModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      grandPrixModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 2, limit: 5, year: 2026, circuitKey: 63 } as GrandPrixQueryDto;
      const result = await service.findAll(query);

      expect(grandPrixModel.find).toHaveBeenCalledWith({ year: 2026, circuitKey: 63 });
      expect(sort).toHaveBeenCalledWith({ dateStart: 1 });
      expect(skip).toHaveBeenCalledWith(5);
      expect(limit).toHaveBeenCalledWith(5);
      expect(grandPrixModel.countDocuments).toHaveBeenCalledWith({ year: 2026, circuitKey: 63 });
      expect(result).toEqual({ data: items, total: 1, page: 2, limit: 5 });
    });

    it('should query with empty filter when optional filters are omitted', async () => {
      const execFind = vi.fn().mockResolvedValue([]);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      grandPrixModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(0);
      grandPrixModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 1, limit: 10 } as GrandPrixQueryDto;
      const result = await service.findAll(query);

      expect(grandPrixModel.find).toHaveBeenCalledWith({});
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('should return the grand prix when found', async () => {
      const mockGp = { meetingKey: 1200, name: 'Monaco GP' };
      grandPrixModel.findOne.mockReturnValue({
        exec: vi.fn().mockResolvedValue(mockGp),
      });

      const result = await service.findOne(1200);

      expect(grandPrixModel.findOne).toHaveBeenCalledWith({ meetingKey: 1200 });
      expect(result).toEqual(mockGp);
    });

    it('should throw NotFoundException when grand prix is not found', async () => {
      grandPrixModel.findOne.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.findOne(9999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a grand prix', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      const created = { _id: 'abc', ...dto };
      grandPrixModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(grandPrixModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate key error (code 11000)', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      grandPrixModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      const dbError = new Error('DB connection lost');
      grandPrixModel.create.mockRejectedValue(dbError);

      await expect(service.create(dto)).rejects.toThrow('DB connection lost');
    });
  });

  describe('update', () => {
    it('should update and return the updated grand prix', async () => {
      const dto = { name: 'Updated GP' } as UpdateGrandPrixDto;
      const updated = { meetingKey: 1200, name: 'Updated GP' };
      grandPrixModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update(1200, dto);

      expect(grandPrixModel.findOneAndUpdate).toHaveBeenCalledWith(
        { meetingKey: 1200 },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException if grand prix does not exist', async () => {
      grandPrixModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.update(9999, {} as UpdateGrandPrixDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete the grand prix when found', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ meetingKey: 1200 }),
      });

      await expect(service.remove(1200)).resolves.toBeUndefined();
      expect(grandPrixModel.findOneAndDelete).toHaveBeenCalledWith({ meetingKey: 1200 });
    });

    it('should throw NotFoundException if grand prix does not exist', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove(9999)).rejects.toThrow(NotFoundException);
    });
  });
});