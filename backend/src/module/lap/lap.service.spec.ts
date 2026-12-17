import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { LapService } from './lap.service.js';
import { Lap } from './schemas/lap.schema.js';
import { CreateLapDto } from './dto/create-lap.dto.js';
import { UpdateLapDto } from './dto/update-lap.dto.js';
import { LapQueryDto } from './dto/lap-query.dto.js';

describe('LapService', () => {
  let service: LapService;
  let lapModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findByIdAndUpdate: ReturnType<typeof vi.fn>;
    findByIdAndDelete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    lapModel = {
      create: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
      findById: vi.fn(),
      findOne: vi.fn(),
      findByIdAndUpdate: vi.fn(),
      findByIdAndDelete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LapService,
        {
          provide: getModelToken(Lap.name),
          useValue: lapModel,
        },
      ],
    }).compile();

    service = module.get<LapService>(LapService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a lap', async () => {
      const dto = { sessionKey: 9158, driverKey: '1', lapNumber: 1 } as CreateLapDto;
      const created = { _id: 'lap-1', ...dto };
      lapModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(lapModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate error (code 11000)', async () => {
      const dto = { sessionKey: 9158, driverKey: '1', lapNumber: 1 } as CreateLapDto;
      lapModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should filter by sessionKey and optional driverKey with pagination', async () => {
      const laps = [{ sessionKey: 9158, driverKey: '1', lapNumber: 1 }];
      const execFind = vi.fn().mockResolvedValue(laps);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      lapModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      lapModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 1, limit: 10, sessionKey: 9158, driverKey: '1' } as LapQueryDto;
      const result = await service.findAll(query);

      expect(lapModel.find).toHaveBeenCalledWith({ sessionKey: 9158, driverKey: '1' });
      expect(sort).toHaveBeenCalledWith({ driverKey: 1, lapNumber: 1 });
      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(lapModel.countDocuments).toHaveBeenCalledWith({ sessionKey: 9158, driverKey: '1' });
      expect(result).toEqual({ data: laps, total: 1, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('should return lap by id', async () => {
      const lap = { _id: 'lap-1', lapNumber: 3 };
      lapModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(lap) });

      await expect(service.findOne('lap-1')).resolves.toEqual(lap);
    });

    it('should throw NotFoundException if lap not found', async () => {
      lapModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return lap', async () => {
      const dto = { lapTime: 80.5 } as UpdateLapDto;
      const updated = { _id: 'lap-1', lapTime: 80.5 };
      lapModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update('lap-1', dto);

      expect(lapModel.findByIdAndUpdate).toHaveBeenCalledWith('lap-1', dto, {
        returnDocument: 'after',
        runValidators: true,
      });
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException if lap to update does not exist', async () => {
      lapModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.update('missing', {} as UpdateLapDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException on duplicate error during update', async () => {
      lapModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockRejectedValue({ code: 11000 }),
      });

      await expect(service.update('lap-1', {} as UpdateLapDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('should delete lap when found', async () => {
      lapModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: 'lap-1' }),
      });

      await expect(service.remove('lap-1')).resolves.toBeUndefined();
    });

    it('should throw NotFoundException if lap to delete does not exist', async () => {
      lapModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findBySession', () => {
    it('should return laps for session sorted by driverKey and lapNumber', async () => {
      const laps = [{ sessionKey: 9158, driverKey: '4', lapNumber: 1 }];
      const sort = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(laps) });
      lapModel.find.mockReturnValue({ sort });

      const result = await service.findBySession(9158, '4');

      expect(lapModel.find).toHaveBeenCalledWith({ sessionKey: 9158, driverKey: '4' });
      expect(sort).toHaveBeenCalledWith({ driverKey: 1, lapNumber: 1 });
      expect(result).toEqual(laps);
    });
  });

  describe('findOneBySessionDriverLap', () => {
    it('should return matching lap', async () => {
      const lap = { sessionKey: 9158, driverKey: '1', lapNumber: 12 };
      lapModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(lap) });

      await expect(service.findOneBySessionDriverLap(9158, '1', 12)).resolves.toEqual(lap);
    });

    it('should throw NotFoundException when lap is missing', async () => {
      lapModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOneBySessionDriverLap(9158, '1', 12)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('compareDrivers', () => {
    it('should return prompt message when pilote1 or pilote2 is missing', async () => {
      const result = await service.compareDrivers(9158, '1', undefined);

      expect(result).toEqual({
        sessionKey: 9158,
        message: 'Veuillez fournir les paramètres pilote1 et pilote2',
      });
    });

    it('should return single_lap stats when lapNumber is specified', async () => {
      const lap1 = { driverKey: '1', lapNumber: 10, lapTime: 79.1 };
      lapModel.findOne
        .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(lap1) })
        .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(null) });

      const result = await service.compareDrivers(9158, '1', '44', 10);

      expect(result).toEqual({
        sessionKey: 9158,
        driver1: { driverKey: '1', mode: 'single_lap', lap: lap1 },
        driver2: { driverKey: '44', mode: 'single_lap', lap: null },
      });
    });

    it('should compute session_summary with bestLap, avgLapTime, and maxSpeed', async () => {
      const d1Laps = [
        { driverKey: '1', lapNumber: 1, lapTime: 82.0, topSpeed: 310 },
        { driverKey: '1', lapNumber: 2, lapTime: 80.0, stSpeed: 325 },
      ];
      const d2Laps = [
        { driverKey: '4', lapNumber: 1, lapTime: 81.0, topSpeed: 318 },
      ];

      lapModel.find
        .mockReturnValueOnce({
          sort: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(d1Laps) }),
        })
        .mockReturnValueOnce({
          sort: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(d2Laps) }),
        });

      const result = await service.compareDrivers(9158, '1', '4');

      expect(result).toEqual({
        sessionKey: 9158,
        driver1: {
          driverKey: '1',
          mode: 'session_summary',
          totalLaps: 2,
          bestLapTime: 80.0,
          bestLapNumber: 2,
          avgLapTime: 81,
          maxSpeed: 325,
          laps: d1Laps,
        },
        driver2: {
          driverKey: '4',
          mode: 'session_summary',
          totalLaps: 1,
          bestLapTime: 81.0,
          bestLapNumber: 1,
          avgLapTime: 81,
          maxSpeed: 318,
          laps: d2Laps,
        },
      });
    });
  });
});