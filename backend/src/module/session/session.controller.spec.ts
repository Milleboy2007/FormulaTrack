import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { SessionController } from './session.controller.js';
import { SessionService } from './session.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionQueryDto } from './dto/session-query.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { GoldCourseResponseDto } from './dto/gold-course-response.dto.js';

describe('SessionController', () => {
  let controller: SessionController;
  let sessionService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    getGold: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
    getSessionLap: ReturnType<typeof vi.fn>;
    getOneLap: ReturnType<typeof vi.fn>;
    getRaceEvent: ReturnType<typeof vi.fn>;
    getRaceSummary: ReturnType<typeof vi.fn>;
    getComparisonOfTwoDriver: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    sessionService = {
      create: vi.fn(),
      findAll: vi.fn(),
      getGold: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
      getSessionLap: vi.fn(),
      getOneLap: vi.fn(),
      getRaceEvent: vi.fn(),
      getRaceSummary: vi.fn(),
      getComparisonOfTwoDriver: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SessionController],
      providers: [
        {
          provide: SessionService,
          useValue: sessionService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<SessionController>(SessionController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should delegate to sessionService.create with dto', async () => {
      const dto = { sessionKey: 11731, sessionType: 'Race' } as unknown as CreateSessionDto;
      const expected = { _id: 'sess-1', ...dto };
      sessionService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(sessionService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should delegate to sessionService.findAll with query', async () => {
      const query = { page: 1, limit: 10, circuitKey: 7 } as unknown as SessionQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      sessionService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(sessionService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('getGold', () => {
    it('should delegate to sessionService.getGold with sessionKey', async () => {
      const expected = { sessionKey: 11731 } as unknown as GoldCourseResponseDto;
      sessionService.getGold.mockResolvedValue(expected);

      const result = await controller.getGold(11731);

      expect(sessionService.getGold).toHaveBeenCalledWith(11731);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should delegate to sessionService.findOne with sessionKey', async () => {
      const expected = { sessionKey: 11731, sessionType: 'Race' };
      sessionService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(11731);

      expect(sessionService.findOne).toHaveBeenCalledWith(11731);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should delegate to sessionService.update with sessionKey and dto', async () => {
      const dto = { sessionType: 'Qualifying' } as unknown as UpdateSessionDto;
      const expected = { sessionKey: 11731, ...dto };
      sessionService.update.mockResolvedValue(expected);

      const result = await controller.update(11731, dto);

      expect(sessionService.update).toHaveBeenCalledWith(11731, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to sessionService.remove with sessionKey', async () => {
      sessionService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(11731);

      expect(sessionService.remove).toHaveBeenCalledWith(11731);
      expect(result).toBeUndefined();
    });
  });

  describe('getSessionLaps', () => {
    it('should delegate to sessionService.getSessionLap with pagination params', async () => {
      const pagination = { page: 2, limit: 20 } as unknown as PaginationQueryDto;
      const expected = { data: [], total: 0, page: 2, limit: 20 };
      sessionService.getSessionLap.mockResolvedValue(expected);

      const result = await controller.getSessionLaps(11731, 'charles-leclerc', pagination);

      expect(sessionService.getSessionLap).toHaveBeenCalledWith(11731, 'charles-leclerc', 2, 20);
      expect(result).toEqual(expected);
    });
  });

  describe('getOneLap', () => {
    it('should delegate to sessionService.getOneLap with sessionKey, driverKey and lapNumber', async () => {
      const expected = { lapNumber: 12, driverKey: 'charles-leclerc' };
      sessionService.getOneLap.mockResolvedValue(expected);

      const result = await controller.getOneLap(11731, 'charles-leclerc', 12);

      expect(sessionService.getOneLap).toHaveBeenCalledWith(11731, 'charles-leclerc', 12);
      expect(result).toEqual(expected);
    });
  });

  describe('getRaceEvents', () => {
    it('should delegate to sessionService.getRaceEvent with filters and pagination', async () => {
      const pagination = { page: 1, limit: 50 } as unknown as PaginationQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 50 };
      sessionService.getRaceEvent.mockResolvedValue(expected);

      const result = await controller.getRaceEvents(
        11731,
        RaceEventType.PIT,
        'charles-leclerc',
        pagination,
      );

      expect(sessionService.getRaceEvent).toHaveBeenCalledWith(
        11731,
        RaceEventType.PIT,
        'charles-leclerc',
        1,
        50,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('getRaceSummary', () => {
    it('should delegate to sessionService.getRaceSummary with sessionKey', async () => {
      const expected = { sessionKey: 11731, totalDrivers: 20 };
      sessionService.getRaceSummary.mockResolvedValue(expected);

      const result = await controller.getRaceSummary(11731);

      expect(sessionService.getRaceSummary).toHaveBeenCalledWith(11731);
      expect(result).toEqual(expected);
    });
  });

  describe('getDriversComparison', () => {
    it('should convert lap query param to number when provided', async () => {
      const expected = { lap: 15 };
      sessionService.getComparisonOfTwoDriver.mockResolvedValue(expected);

      const result = await controller.getDriversComparison(
        11731,
        'charles-leclerc',
        'max-verstappen',
        '15',
      );

      expect(sessionService.getComparisonOfTwoDriver).toHaveBeenCalledWith(
        11731,
        'charles-leclerc',
        'max-verstappen',
        15,
      );
      expect(result).toEqual(expected);
    });

    it('should pass undefined for lap when omitted', async () => {
      const expected = { summary: true };
      sessionService.getComparisonOfTwoDriver.mockResolvedValue(expected);

      const result = await controller.getDriversComparison(
        11731,
        'charles-leclerc',
        'max-verstappen',
      );

      expect(sessionService.getComparisonOfTwoDriver).toHaveBeenCalledWith(
        11731,
        'charles-leclerc',
        'max-verstappen',
        undefined,
      );
      expect(result).toEqual(expected);
    });
  });
});