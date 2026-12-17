import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { UserLapController } from './user-lap.controller.js';
import { UserLapService } from './user-lap.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CreateUserLapDto } from './dto/create-user-lap.dto.js';
import { UserLapQueryDto } from './dto/user-lap-query.dto.js';
import { CompareUserLapQueryDto } from './dto/compare-user-lap-query.dto.js';

describe('UserLapController', () => {
  let controller: UserLapController;
  let userLapService: {
    create: ReturnType<typeof vi.fn>;
    findMyHistory: ReturnType<typeof vi.fn>;
    findMyBestByCircuit: ReturnType<typeof vi.fn>;
    compareWithF1Drivers: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const userId = 'user-123';
  const lapId = '6501b2c3d4e5f6a7b8c9d0e1';

  beforeEach(async () => {
    userLapService = {
      create: vi.fn(),
      findMyHistory: vi.fn(),
      findMyBestByCircuit: vi.fn(),
      compareWithF1Drivers: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserLapController],
      providers: [
        {
          provide: UserLapService,
          useValue: userLapService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserLapController>(UserLapController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should delegate to userLapService.create with userId and dto', async () => {
      const dto = { circuitKey: 10, lapTime: 81.45 } as unknown as CreateUserLapDto;
      const expected = { _id: lapId, userId, ...dto };
      userLapService.create.mockResolvedValue(expected);

      const result = await controller.create(userId, dto);

      expect(userLapService.create).toHaveBeenCalledWith(userId, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findMyHistory', () => {
    it('should delegate to userLapService.findMyHistory with userId and query', async () => {
      const query = { page: 1, limit: 10, circuitKey: 10 } as unknown as UserLapQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      userLapService.findMyHistory.mockResolvedValue(expected);

      const result = await controller.findMyHistory(userId, query);

      expect(userLapService.findMyHistory).toHaveBeenCalledWith(userId, query);
      expect(result).toEqual(expected);
    });
  });

  describe('findMyBest', () => {
    it('should delegate to userLapService.findMyBestByCircuit with userId and circuitKey', async () => {
      const expected = { _id: lapId, userId, circuitKey: 10, lapTime: 80.1 };
      userLapService.findMyBestByCircuit.mockResolvedValue(expected);

      const result = await controller.findMyBest(userId, 10);

      expect(userLapService.findMyBestByCircuit).toHaveBeenCalledWith(userId, 10);
      expect(result).toEqual(expected);
    });
  });

  describe('compareWithF1', () => {
    it('should delegate to userLapService.compareWithF1Drivers with userId, circuitKey and query', async () => {
      const query = { year: 2025, driverKey: 'charles-leclerc' } as unknown as CompareUserLapQueryDto;
      const expected = { virtualRank: 15, totalComparedDrivers: 20 };
      userLapService.compareWithF1Drivers.mockResolvedValue(expected);

      const result = await controller.compareWithF1(userId, 10, query);

      expect(userLapService.compareWithF1Drivers).toHaveBeenCalledWith(userId, 10, query);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to userLapService.remove with userId and id', async () => {
      userLapService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(userId, lapId);

      expect(userLapService.remove).toHaveBeenCalledWith(userId, lapId);
      expect(result).toBeUndefined();
    });
  });
});