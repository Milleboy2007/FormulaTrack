import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { TrackService } from './track.service.js';
import { Circuit } from './schemas/circuit.schema.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

describe('TrackService', () => {
  let service: TrackService;
  let circuitModel: {
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    circuitModel = {
      find: vi.fn(),
      countDocuments: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrackService,
        {
          provide: getModelToken(Circuit.name),
          useValue: circuitModel,
        },
      ],
    }).compile();

    service = module.get<TrackService>(TrackService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated circuits sorted by shortName ascending', async () => {
      const items = [{ circuitKey: 7, shortName: 'Monza' }];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      circuitModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      circuitModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 2, limit: 5 } as unknown as PaginationQueryDto;
      const result = await service.findAll(query);

      expect(circuitModel.find).toHaveBeenCalledWith();
      expect(sort).toHaveBeenCalledWith({ shortName: 1 });
      expect(skip).toHaveBeenCalledWith(5);
      expect(limit).toHaveBeenCalledWith(5);
      expect(circuitModel.countDocuments).toHaveBeenCalledWith();
      expect(result).toEqual({ data: items, total: 1, page: 2, limit: 5 });
    });
  });

  describe('findOne', () => {
    it('should return circuit when found by circuitKey', async () => {
      const circuit = { circuitKey: 7, shortName: 'Monza' };
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(circuit) });

      const result = await service.findOne(7);

      expect(circuitModel.findOne).toHaveBeenCalledWith({ circuitKey: 7 });
      expect(result).toEqual(circuit);
    });

    it('should throw NotFoundException when circuit is not found', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const dto = { circuitKey: 7, shortName: 'Monza' } as unknown as CreateTrackDto;

    it('should create and return a circuit', async () => {
      const created = { _id: 'trk-1', ...dto };
      circuitModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(circuitModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate circuitKey (code 11000)', async () => {
      circuitModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      circuitModel.create.mockRejectedValue(new Error('DB error'));

      await expect(service.create(dto)).rejects.toThrow('DB error');
    });
  });

  describe('update', () => {
    it('should update and return circuit when found', async () => {
      const dto = { shortName: 'Monza GP' } as unknown as UpdateTrackDto;
      const updated = { circuitKey: 7, shortName: 'Monza GP' };
      circuitModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update(7, dto);

      expect(circuitModel.findOneAndUpdate).toHaveBeenCalledWith(
        { circuitKey: 7 },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when circuit is not found', async () => {
      circuitModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.update(999, {} as unknown as UpdateTrackDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete circuit when found', async () => {
      circuitModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ circuitKey: 7 }),
      });

      await expect(service.remove(7)).resolves.toBeUndefined();
      expect(circuitModel.findOneAndDelete).toHaveBeenCalledWith({ circuitKey: 7 });
    });

    it('should throw NotFoundException when circuit is not found', async () => {
      circuitModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});