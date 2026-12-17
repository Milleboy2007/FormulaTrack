import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { FavoritesService } from './favorites.service.js';
import { User } from './schemas/user.schema.js';

const FAVORITE_FIELDS = 'favoriteDriverKeys favoriteCircuitKeys favoriteSessionKeys';

describe('FavoritesService', () => {
  let service: FavoritesService;
  let userModel: {
    findById: ReturnType<typeof vi.fn>;
    findByIdAndUpdate: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    userModel = {
      findById: vi.fn(),
      findByIdAndUpdate: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FavoritesService,
        {
          provide: getModelToken(User.name),
          useValue: userModel,
        },
      ],
    }).compile();

    service = module.get<FavoritesService>(FavoritesService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return formatted favorites for an existing user', async () => {
      const doc = {
        favoriteDriverKeys: ['max-verstappen'],
        favoriteCircuitKeys: [61],
        favoriteSessionKeys: [9158],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findById.mockReturnValue({ select });

      const result = await service.findAll('user-123');

      expect(userModel.findById).toHaveBeenCalledWith('user-123');
      expect(select).toHaveBeenCalledWith(FAVORITE_FIELDS);
      expect(result).toEqual({
        pilotes: ['max-verstappen'],
        circuits: [61],
        courses: [9158],
      });
    });

    it('should throw NotFoundException when user is not found', async () => {
      const exec = vi.fn().mockResolvedValue(null);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findById.mockReturnValue({ select });

      await expect(service.findAll('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('addDriver / removeDriver', () => {
    it('should add a driver using $addToSet', async () => {
      const doc = {
        favoriteDriverKeys: ['charles-leclerc'],
        favoriteCircuitKeys: [],
        favoriteSessionKeys: [],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      const result = await service.addDriver('user-123', 'charles-leclerc');

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        { $addToSet: { favoriteDriverKeys: 'charles-leclerc' } },
        { returnDocument: 'after' },
      );
      expect(select).toHaveBeenCalledWith(FAVORITE_FIELDS);
      expect(result).toEqual({ pilotes: ['charles-leclerc'], circuits: [], courses: [] });
    });

    it('should remove a driver using $pull', async () => {
      const doc = {
        favoriteDriverKeys: [],
        favoriteCircuitKeys: [],
        favoriteSessionKeys: [],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      const result = await service.removeDriver('user-123', 'charles-leclerc');

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        { $pull: { favoriteDriverKeys: 'charles-leclerc' } },
        { returnDocument: 'after' },
      );
      expect(result).toEqual({ pilotes: [], circuits: [], courses: [] });
    });
  });

  describe('addCircuit / removeCircuit', () => {
    it('should add a circuit using $addToSet', async () => {
      const doc = {
        favoriteDriverKeys: [],
        favoriteCircuitKeys: [61],
        favoriteSessionKeys: [],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      const result = await service.addCircuit('user-123', 61);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        { $addToSet: { favoriteCircuitKeys: 61 } },
        { returnDocument: 'after' },
      );
      expect(result).toEqual({ pilotes: [], circuits: [61], courses: [] });
    });

    it('should remove a circuit using $pull', async () => {
      const doc = {
        favoriteDriverKeys: [],
        favoriteCircuitKeys: [],
        favoriteSessionKeys: [],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      const result = await service.removeCircuit('user-123', 61);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        { $pull: { favoriteCircuitKeys: 61 } },
        { returnDocument: 'after' },
      );
      expect(result).toEqual({ pilotes: [], circuits: [], courses: [] });
    });
  });

  describe('addRace / removeRace', () => {
    it('should add a race session using $addToSet', async () => {
      const doc = {
        favoriteDriverKeys: [],
        favoriteCircuitKeys: [],
        favoriteSessionKeys: [9158],
      };
      const exec = vi.fn().mockResolvedValue(doc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      const result = await service.addRace('user-123', 9158);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        { $addToSet: { favoriteSessionKeys: 9158 } },
        { returnDocument: 'after' },
      );
      expect(result).toEqual({ pilotes: [], circuits: [], courses: [9158] });
    });

    it('should remove a race session using $pull and throw NotFoundException when missing', async () => {
      const exec = vi.fn().mockResolvedValue(null);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findByIdAndUpdate.mockReturnValue({ select });

      await expect(service.removeRace('missing', 9158)).rejects.toThrow(NotFoundException);
    });
  });
});