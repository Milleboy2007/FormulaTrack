import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { UserLapService } from './user-lap.service.js';
import { UserLap } from './schemas/user-lap.schema.js';
import { Circuit } from '../track/schemas/circuit.schema.js';
import { Lap } from '../lap/schemas/lap.schema.js';
import { Session } from '../session/schemas/session.schema.js';
import { CreateUserLapDto } from './dto/create-user-lap.dto.js';
import { UserLapQueryDto } from './dto/user-lap-query.dto.js';
import { CompareUserLapQueryDto } from './dto/compare-user-lap-query.dto.js';

const USER_ID = 'user-123';
const VALID_LAP_ID = '6501b2c3d4e5f6a7b8c9d0e1';

describe('UserLapService', () => {
  let service: UserLapService;
  let userLapModel: {
    findOne: ReturnType<typeof vi.fn>;
    updateMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };
  let circuitModel: {
    findOne: ReturnType<typeof vi.fn>;
  };
  let lapModel: {
    aggregate: ReturnType<typeof vi.fn>;
  };
  let sessionModel: {
    find: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    userLapModel = {
      findOne: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
      findOneAndDelete: vi.fn(),
    };

    circuitModel = {
      findOne: vi.fn(),
    };

    lapModel = {
      aggregate: vi.fn(),
    };

    sessionModel = {
      find: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserLapService,
        { provide: getModelToken(UserLap.name), useValue: userLapModel },
        { provide: getModelToken(Circuit.name), useValue: circuitModel },
        { provide: getModelToken(Lap.name), useValue: lapModel },
        { provide: getModelToken(Session.name), useValue: sessionModel },
      ],
    }).compile();

    service = module.get<UserLapService>(UserLapService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should throw NotFoundException if circuit does not exist', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(
        service.create(USER_ID, { circuitKey: 999, lapTime: 80 } as unknown as CreateUserLapDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if neither valid lapTime nor 3 sectors are provided', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ circuitKey: 10 }) });

      await expect(
        service.create(USER_ID, { circuitKey: 10, lapTime: 0 } as unknown as CreateUserLapDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should compute lapTime from 3 sectors and set isPersonalBest=true on first lap', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ circuitKey: 10 }) });
      userLapModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });
      const created = { _id: VALID_LAP_ID, lapTime: 80.123, isPersonalBest: true };
      userLapModel.create.mockResolvedValue(created);

      const dto = {
        circuitKey: 10,
        sectors: [25.1, 27.023, 28],
        tyreCompound: 'SOFT',
        notes: 'Good lap',
      } as unknown as CreateUserLapDto;

      const result = await service.create(USER_ID, dto);

      expect(userLapModel.create).toHaveBeenCalledWith({
        userId: USER_ID,
        circuitKey: 10,
        lapTime: 80.123,
        sectors: [25.1, 27.023, 28],
        tyreCompound: 'SOFT',
        notes: 'Good lap',
        isPersonalBest: true,
      });
      expect(result).toEqual(created);
    });

    it('should reset previous personal bests when a faster lap is recorded', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ circuitKey: 10 }) });
      userLapModel.findOne.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: 'old-best', lapTime: 82.5, isPersonalBest: true }),
      });
      userLapModel.updateMany.mockReturnValue({ exec: vi.fn().mockResolvedValue({ modifiedCount: 1 }) });
      userLapModel.create.mockResolvedValue({ _id: 'new-best', lapTime: 81.0, isPersonalBest: true });

      const result = await service.create(USER_ID, {
        circuitKey: 10,
        lapTime: 81.0,
      } as unknown as CreateUserLapDto);

      expect(userLapModel.updateMany).toHaveBeenCalledWith(
        { userId: USER_ID, circuitKey: 10 },
        { $set: { isPersonalBest: false } },
      );
      expect(result.isPersonalBest).toBe(true);
    });

    it('should set isPersonalBest=false when lapTime is slower than current best', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ circuitKey: 10 }) });
      userLapModel.findOne.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: 'best', lapTime: 79.5, isPersonalBest: true }),
      });
      userLapModel.create.mockResolvedValue({ _id: 'slower', lapTime: 80.2, isPersonalBest: false });

      const result = await service.create(USER_ID, {
        circuitKey: 10,
        lapTime: 80.2,
      } as unknown as CreateUserLapDto);

      expect(userLapModel.updateMany).not.toHaveBeenCalled();
      expect(userLapModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ lapTime: 80.2, isPersonalBest: false }),
      );
      expect(result.isPersonalBest).toBe(false);
    });
  });

  describe('findMyHistory', () => {
    it('should return paginated user laps filtered by circuitKey', async () => {
      const items = [{ _id: VALID_LAP_ID, userId: USER_ID, circuitKey: 10, lapTime: 80.5 }];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      userLapModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      userLapModel.countDocuments.mockReturnValue({ exec: execCount });

      const result = await service.findMyHistory(USER_ID, {
        page: 1,
        limit: 10,
        circuitKey: 10,
      } as unknown as UserLapQueryDto);

      expect(userLapModel.find).toHaveBeenCalledWith({ userId: USER_ID, circuitKey: 10 });
      expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(userLapModel.countDocuments).toHaveBeenCalledWith({ userId: USER_ID, circuitKey: 10 });
      expect(result).toEqual({ data: items, total: 1, page: 1, limit: 10 });
    });
  });

  describe('findMyBestByCircuit', () => {
    it('should return best lap for user and circuit', async () => {
      const best = { _id: VALID_LAP_ID, userId: USER_ID, circuitKey: 10, lapTime: 79.8 };
      const exec = vi.fn().mockResolvedValue(best);
      const sort = vi.fn().mockReturnValue({ exec });
      userLapModel.findOne.mockReturnValue({ sort });

      const result = await service.findMyBestByCircuit(USER_ID, 10);

      expect(userLapModel.findOne).toHaveBeenCalledWith({ userId: USER_ID, circuitKey: 10 });
      expect(sort).toHaveBeenCalledWith({ lapTime: 1 });
      expect(result).toEqual(best);
    });

    it('should throw NotFoundException when no lap exists', async () => {
      const exec = vi.fn().mockResolvedValue(null);
      const sort = vi.fn().mockReturnValue({ exec });
      userLapModel.findOne.mockReturnValue({ sort });

      await expect(service.findMyBestByCircuit(USER_ID, 10)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should throw BadRequestException for an invalid ObjectId', async () => {
      await expect(service.remove(USER_ID, 'invalid-id')).rejects.toThrow(BadRequestException);
      expect(userLapModel.findOneAndDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when lap is not found', async () => {
      userLapModel.findOneAndDelete.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.remove(USER_ID, VALID_LAP_ID)).rejects.toThrow(NotFoundException);
    });

    it('should promote next best lap when deleting a personal best', async () => {
      userLapModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({
          _id: VALID_LAP_ID,
          userId: USER_ID,
          circuitKey: 10,
          isPersonalBest: true,
        }),
      });

      const saveMock = vi.fn().mockResolvedValue(undefined);
      const nextBest = { _id: 'next-best', isPersonalBest: false, save: saveMock };
      const execNext = vi.fn().mockResolvedValue(nextBest);
      const sortNext = vi.fn().mockReturnValue({ exec: execNext });
      userLapModel.findOne.mockReturnValue({ sort: sortNext });

      await service.remove(USER_ID, VALID_LAP_ID);

      expect(nextBest.isPersonalBest).toBe(true);
      expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it('should not query next best when deleted lap was not a personal best', async () => {
      userLapModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({
          _id: VALID_LAP_ID,
          userId: USER_ID,
          circuitKey: 10,
          isPersonalBest: false,
        }),
      });

      await service.remove(USER_ID, VALID_LAP_ID);

      expect(userLapModel.findOne).not.toHaveBeenCalled();
    });
  });

  describe('compareWithF1Drivers', () => {
    it('should throw NotFoundException if circuit is not found', async () => {
      circuitModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(
        service.compareWithF1Drivers(USER_ID, 999, {} as CompareUserLapQueryDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should compute deltas, virtualRank and sectorDeltas against F1 best laps', async () => {
      circuitModel.findOne.mockReturnValue({
        exec: vi.fn().mockResolvedValue({
          circuitKey: 10,
          shortName: 'Silverstone',
          location: 'Silverstone',
          countryName: 'United Kingdom',
        }),
      });

      const userBest = {
        _id: VALID_LAP_ID,
        lapTime: 81.0,
        sectors: [26.5, 27.5, 28.0],
        tyreCompound: 'SOFT',
        notes: 'Quali sim',
        createdAt: new Date('2026-05-01T00:00:00Z'),
      };
      userLapModel.findOne.mockReturnValue({
        sort: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue(userBest),
        }),
      });

      const sessions = [
        { sessionKey: 501, year: 2025, name: 'British GP Race', sessionType: 'Race' },
      ];
      sessionModel.find.mockReturnValue({
        select: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue(sessions),
        }),
      });

      const f1Agg = [
        {
          driverKey: 'max-verstappen',
          lapTime: 80.0,
          sectors: [26.0, 27.0, 27.0],
          sessionKey: 501,
          tyreCompound: 'MEDIUM',
        },
        {
          driverKey: 'slower-driver',
          lapTime: 82.0,
          sectors: [27.0, 27.5, 27.5],
          sessionKey: 501,
          tyreCompound: 'HARD',
        },
      ];
      lapModel.aggregate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(f1Agg),
      });

      const result = await service.compareWithF1Drivers(USER_ID, 10, {
        year: 2025,
      } as CompareUserLapQueryDto);

      expect(result.circuit.shortName).toBe('Silverstone');
      expect(result.virtualRank).toBe(2);
      expect(result.totalComparedDrivers).toBe(2);
      expect(result.referenceFastestF1?.driverKey).toBe('max-verstappen');
      expect(result.comparison[0]).toMatchObject({
        driverKey: 'max-verstappen',
        deltaSeconds: 1,
        sectorDeltas: [0.5, 0.5, 1],
        year: 2025,
        sessionName: 'British GP Race',
      });
    });
  });
});