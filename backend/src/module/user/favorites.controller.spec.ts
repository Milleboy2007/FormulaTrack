import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { DriverKeyParamDto } from './dto/driver-key-param.dto.js';

describe('FavoritesController', () => {
  let controller: FavoritesController;
  let favoritesService: {
    findAll: ReturnType<typeof vi.fn>;
    addDriver: ReturnType<typeof vi.fn>;
    removeDriver: ReturnType<typeof vi.fn>;
    addCircuit: ReturnType<typeof vi.fn>;
    removeCircuit: ReturnType<typeof vi.fn>;
    addRace: ReturnType<typeof vi.fn>;
    removeRace: ReturnType<typeof vi.fn>;
  };

  const user = { sub: 'user-123', role: 'user' } as unknown as JwtPayload;

  beforeEach(async () => {
    favoritesService = {
      findAll: vi.fn(),
      addDriver: vi.fn(),
      removeDriver: vi.fn(),
      addCircuit: vi.fn(),
      removeCircuit: vi.fn(),
      addRace: vi.fn(),
      removeRace: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FavoritesController],
      providers: [
        {
          provide: FavoritesService,
          useValue: favoritesService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<FavoritesController>(FavoritesController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should delegate to favoritesService.findAll with user.sub', async () => {
      const expected = { pilotes: ['max-verstappen'], circuits: [61], courses: [9158] };
      favoritesService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(user);

      expect(favoritesService.findAll).toHaveBeenCalledWith('user-123');
      expect(result).toEqual(expected);
    });
  });

  describe('addDriver', () => {
    it('should delegate to favoritesService.addDriver with user.sub and driverKey', async () => {
      const param = { driverKey: 'max-verstappen' } as DriverKeyParamDto;
      const expected = { pilotes: ['max-verstappen'], circuits: [], courses: [] };
      favoritesService.addDriver.mockResolvedValue(expected);

      const result = await controller.addDriver(user, param);

      expect(favoritesService.addDriver).toHaveBeenCalledWith('user-123', 'max-verstappen');
      expect(result).toEqual(expected);
    });
  });

  describe('removeDriver', () => {
    it('should delegate to favoritesService.removeDriver with user.sub and driverKey', async () => {
      const param = { driverKey: 'max-verstappen' } as DriverKeyParamDto;
      const expected = { pilotes: [], circuits: [], courses: [] };
      favoritesService.removeDriver.mockResolvedValue(expected);

      const result = await controller.removeDriver(user, param);

      expect(favoritesService.removeDriver).toHaveBeenCalledWith('user-123', 'max-verstappen');
      expect(result).toEqual(expected);
    });
  });

  describe('addCircuit', () => {
    it('should delegate to favoritesService.addCircuit with user.sub and circuitKey', async () => {
      const expected = { pilotes: [], circuits: [61], courses: [] };
      favoritesService.addCircuit.mockResolvedValue(expected);

      const result = await controller.addCircuit(user, 61);

      expect(favoritesService.addCircuit).toHaveBeenCalledWith('user-123', 61);
      expect(result).toEqual(expected);
    });
  });

  describe('removeCircuit', () => {
    it('should delegate to favoritesService.removeCircuit with user.sub and circuitKey', async () => {
      const expected = { pilotes: [], circuits: [], courses: [] };
      favoritesService.removeCircuit.mockResolvedValue(expected);

      const result = await controller.removeCircuit(user, 61);

      expect(favoritesService.removeCircuit).toHaveBeenCalledWith('user-123', 61);
      expect(result).toEqual(expected);
    });
  });

  describe('addRace', () => {
    it('should delegate to favoritesService.addRace with user.sub and sessionKey', async () => {
      const expected = { pilotes: [], circuits: [], courses: [9158] };
      favoritesService.addRace.mockResolvedValue(expected);

      const result = await controller.addRace(user, 9158);

      expect(favoritesService.addRace).toHaveBeenCalledWith('user-123', 9158);
      expect(result).toEqual(expected);
    });
  });

  describe('removeRace', () => {
    it('should delegate to favoritesService.removeRace with user.sub and sessionKey', async () => {
      const expected = { pilotes: [], circuits: [], courses: [] };
      favoritesService.removeRace.mockResolvedValue(expected);

      const result = await controller.removeRace(user, 9158);

      expect(favoritesService.removeRace).toHaveBeenCalledWith('user-123', 9158);
      expect(result).toEqual(expected);
    });
  });
});