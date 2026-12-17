import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from './session.service.js';
import { Session } from './schemas/session.schema.js';
import { GoldCourse } from './schemas/gold-course.schema.js';
import { Result } from '../result/entities/result.schema.js';
import { LapService } from '../lap/lap.service.js';
import { RaceEventService } from '../race-event/race-event.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionQueryDto } from './dto/session-query.dto.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';

describe('SessionService', () => {
  let service: SessionService;
  let sessionModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };
  let goldCourseModel: {
    findOne: ReturnType<typeof vi.fn>;
  };
  let resultModel: {
    find: ReturnType<typeof vi.fn>;
  };
  let lapService: {
    findAll: ReturnType<typeof vi.fn>;
    findOneBySessionDriverLap: ReturnType<typeof vi.fn>;
    findBySession: ReturnType<typeof vi.fn>;
    compareDrivers: ReturnType<typeof vi.fn>;
  };
  let raceEventService: {
    findAll: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    sessionModel = {
      create: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
      findOne: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
    };

    goldCourseModel = {
      findOne: vi.fn(),
    };

    resultModel = {
      find: vi.fn(),
    };

    lapService = {
      findAll: vi.fn(),
      findOneBySessionDriverLap: vi.fn(),
      findBySession: vi.fn(),
      compareDrivers: vi.fn(),
    };

    raceEventService = {
      findAll: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        { provide: getModelToken(Session.name), useValue: sessionModel },
        { provide: getModelToken(GoldCourse.name), useValue: goldCourseModel },
        { provide: getModelToken(Result.name), useValue: resultModel },
        { provide: LapService, useValue: lapService },
        { provide: RaceEventService, useValue: raceEventService },
      ],
    }).compile();

    service = module.get<SessionService>(SessionService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a session', async () => {
      const dto = { sessionKey: 11731, sessionType: 'Race' } as unknown as CreateSessionDto;
      const created = { _id: 's-1', ...dto };
      sessionModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(sessionModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate sessionKey (code 11000)', async () => {
      const dto = { sessionKey: 11731 } as unknown as CreateSessionDto;
      sessionModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      const dto = { sessionKey: 11731 } as unknown as CreateSessionDto;
      sessionModel.create.mockRejectedValue(new Error('DB failure'));

      await expect(service.create(dto)).rejects.toThrow('DB failure');
    });
  });

  describe('findAll', () => {
    it('should return paginated sessions with circuitKey and type filters', async () => {
      const items = [{ sessionKey: 11731, circuitKey: 7, sessionType: 'Race' }];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      sessionModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      sessionModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 1, limit: 10, circuitKey: 7, type: 'Race' } as unknown as SessionQueryDto;
      const result = await service.findAll(query);

      expect(sessionModel.find).toHaveBeenCalledWith({ circuitKey: 7, sessionType: 'Race' });
      expect(sort).toHaveBeenCalledWith({ startDateTime: 1 });
      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(sessionModel.countDocuments).toHaveBeenCalledWith({ circuitKey: 7, sessionType: 'Race' });
      expect(result).toEqual({ data: items, total: 1, page: 1, limit: 10 });
    });

    it('should use defaults when query fields are omitted', async () => {
      const execFind = vi.fn().mockResolvedValue([]);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      sessionModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(0);
      sessionModel.countDocuments.mockReturnValue({ exec: execCount });

      const result = await service.findAll({} as SessionQueryDto);

      expect(sessionModel.find).toHaveBeenCalledWith({});
      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('should return session when found', async () => {
      const session = { sessionKey: 11731, sessionType: 'Race' };
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(session) });

      const result = await service.findOne(11731);

      expect(sessionModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(result).toEqual(session);
    });

    it('should throw NotFoundException when session is not found', async () => {
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne(9999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return session when found', async () => {
      const dto = { sessionType: 'Sprint' } as unknown as UpdateSessionDto;
      const updated = { sessionKey: 11731, sessionType: 'Sprint' };
      sessionModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update(11731, dto);

      expect(sessionModel.findOneAndUpdate).toHaveBeenCalledWith(
        { sessionKey: 11731 },
        { $set: dto },
        { new: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when session is not found', async () => {
      sessionModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.update(9999, {} as unknown as UpdateSessionDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete and return session when found', async () => {
      const deleted = { sessionKey: 11731 };
      sessionModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(deleted),
      });

      const result = await service.remove(11731);

      expect(sessionModel.findOneAndDelete).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(result).toEqual(deleted);
    });

    it('should throw NotFoundException when session is not found', async () => {
      sessionModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove(9999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getGold', () => {
    it('should return gold document when found', async () => {
      const gold = { sessionKey: 11731, laps: [] };
      const exec = vi.fn().mockResolvedValue(gold);
      const lean = vi.fn().mockReturnValue({ exec });
      goldCourseModel.findOne.mockReturnValue({ lean });

      const result = await service.getGold(11731);

      expect(goldCourseModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(lean).toHaveBeenCalled();
      expect(result).toEqual(gold);
    });

    it('should throw NotFoundException when gold document is missing', async () => {
      const exec = vi.fn().mockResolvedValue(null);
      const lean = vi.fn().mockReturnValue({ exec });
      goldCourseModel.findOne.mockReturnValue({ lean });

      await expect(service.getGold(11731)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getSessionLap', () => {
    it('should verify session exists and delegate to lapService.findAll', async () => {
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ sessionKey: 11731 }) });
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      lapService.findAll.mockResolvedValue(expected);

      const result = await service.getSessionLap(11731, 'charles-leclerc', 1, 10);

      expect(sessionModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(lapService.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        sessionKey: 11731,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual(expected);
    });
  });

  describe('getOneLap', () => {
    it('should verify session exists and delegate to lapService.findOneBySessionDriverLap', async () => {
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ sessionKey: 11731 }) });
      const expected = { lapNumber: 5, driverKey: 'charles-leclerc' };
      lapService.findOneBySessionDriverLap.mockResolvedValue(expected);

      const result = await service.getOneLap(11731, 'charles-leclerc', 5);

      expect(sessionModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(lapService.findOneBySessionDriverLap).toHaveBeenCalledWith(
        11731,
        'charles-leclerc',
        5,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('getRaceEvent', () => {
    it('should verify session exists and delegate to raceEventService.findAll', async () => {
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ sessionKey: 11731 }) });
      const expected = { data: [], total: 0, page: 1, limit: 50 };
      raceEventService.findAll.mockResolvedValue(expected);

      const result = await service.getRaceEvent(11731, RaceEventType.PIT, 'charles-leclerc', 1, 50);

      expect(sessionModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(raceEventService.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 50,
        sessionKey: 11731,
        type: RaceEventType.PIT,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual(expected);
    });
  });

  describe('getRaceSummary', () => {
    it('should compute podium, retirements, fastest lap and event counts', async () => {
      const session = { sessionKey: 11731, sessionType: 'Race' };
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(session) });

      const results = [
        { driverKey: 'd1', position: 1, dnf: false, dns: false, dsq: false },
        { driverKey: 'd2', position: 2, dnf: false, dns: false, dsq: false },
        { driverKey: 'd3', position: 3, dnf: false, dns: false, dsq: false },
        { driverKey: 'd4', position: 4, dnf: true, dns: false, dsq: false },
        { driverKey: 'd5', position: null, dnf: false, dns: true, dsq: false },
      ];
      resultModel.find.mockReturnValue({ exec: vi.fn().mockResolvedValue(results) });

      const laps = [
        { driverKey: 'd1', lapNumber: 10, lapTime: 82.4, tyreCompound: 'SOFT' },
        { driverKey: 'd2', lapNumber: 14, lapTime: 80.1 },
        { driverKey: 'd3', lapNumber: 2, lapTime: 0 },
        { driverKey: 'd4', lapNumber: 3, lapTime: null },
      ];
      lapService.findBySession.mockResolvedValue(laps);

      raceEventService.findAll.mockResolvedValue({
        data: [
          { type: 'Pit' },
          { type: 'Pit' },
          { type: 'RaceControl' },
          { type: 'Other' },
        ],
        total: 4,
        page: 1,
        limit: 500,
      });

      const summary = await service.getRaceSummary(11731);

      expect(raceEventService.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 500,
        sessionKey: 11731,
      });
      expect(summary).toEqual({
        session,
        podium: results.slice(0, 3),
        totalDrivers: 5,
        retirementsCount: 2,
        fastestLap: {
          driverKey: 'd2',
          lapNumber: 14,
          lapTime: 80.1,
          tyreCompound: null,
        },
        pitStopsCount: 2,
        raceControlCount: 1,
      });
    });

    it('should return null fastestLap when there are no valid positive lapTimes', async () => {
      const session = { sessionKey: 11731 };
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(session) });
      resultModel.find.mockReturnValue({ exec: vi.fn().mockResolvedValue([]) });
      lapService.findBySession.mockResolvedValue([{ driverKey: 'd1', lapNumber: 1, lapTime: null }]);
      raceEventService.findAll.mockResolvedValue({ data: [], total: 0, page: 1, limit: 500 });

      const summary = await service.getRaceSummary(11731);

      expect(summary.fastestLap).toBeNull();
      expect(summary.podium).toEqual([]);
      expect(summary.totalDrivers).toBe(0);
      expect(summary.retirementsCount).toBe(0);
      expect(summary.pitStopsCount).toBe(0);
      expect(summary.raceControlCount).toBe(0);
    });
  });

  describe('getComparisonOfTwoDriver', () => {
    it('should verify session exists and delegate to lapService.compareDrivers', async () => {
      sessionModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue({ sessionKey: 11731 }) });
      const expected = { pilote1: 'charles-leclerc', pilote2: 'max-verstappen' };
      lapService.compareDrivers.mockResolvedValue(expected);

      const result = await service.getComparisonOfTwoDriver(
        11731,
        'charles-leclerc',
        'max-verstappen',
        10,
      );

      expect(sessionModel.findOne).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(lapService.compareDrivers).toHaveBeenCalledWith(
        11731,
        'charles-leclerc',
        'max-verstappen',
        10,
      );
      expect(result).toEqual(expected);
    });
  });
});