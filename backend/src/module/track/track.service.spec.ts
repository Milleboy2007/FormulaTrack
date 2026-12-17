import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackService } from './track.service.js';
import { Circuit } from './schemas/circuit.schema.js';

const resultat = (valeur: unknown) => ({ exec: vi.fn().mockResolvedValue(valeur) });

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

  const circuitModel = {
    find: vi.fn(),
    countDocuments: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findOneAndUpdate: vi.fn(),
    findOneAndDelete: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrackService,
        { provide: getModelToken(Circuit.name), useValue: circuitModel },
      ],
    }).compile();

    service = module.get(TrackService);
  });

  describe('findAll', () => {
    it('renvoie une page de circuits avec le total', async () => {
      const circuits = [{ circuitKey: 9 }, { circuitKey: 144 }];
      const requete = {
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        exec: vi.fn().mockResolvedValue(circuits),
      };
      circuitModel.find.mockReturnValue(requete);
      circuitModel.countDocuments.mockReturnValue(resultat(26));

      const result = await service.findAll({ page: 2, limit: 5 });

      expect(result).toEqual({ data: circuits, total: 26, page: 2, limit: 5 });
      expect(requete.sort).toHaveBeenCalledWith({ shortName: 1 });
      expect(requete.skip).toHaveBeenCalledWith(5);
      expect(requete.limit).toHaveBeenCalledWith(5);
    });
  });

  describe('findOne', () => {
    it('renvoie le circuit quand il existe', async () => {
      const austin = { circuitKey: 9, shortName: 'Austin' };
      circuitModel.findOne.mockReturnValue(resultat(austin));

      const result = await service.findOne(9);

      expect(result).toEqual(austin);
      expect(circuitModel.findOne).toHaveBeenCalledWith({ circuitKey: 9 });
    });

    it('lance un 404 quand le circuit est introuvable', async () => {
      circuitModel.findOne.mockReturnValue(resultat(null));

      await expect(service.findOne(99999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('renvoie le circuit créé', async () => {
      const dto = { circuitKey: 9999, shortName: 'Test', location: 'Montréal', countryName: 'Canada', circuitType: 'Permanent' };
      circuitModel.create.mockResolvedValue(dto);

      const result = await service.create(dto as never);

      expect(result).toEqual(dto);
      expect(circuitModel.create).toHaveBeenCalledWith(dto);
    });

    it('lance un 409 quand le circuitKey existe déjà', async () => {
      circuitModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create({} as never)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs telles quelles', async () => {
      const panne = new Error('base indisponible');
      circuitModel.create.mockRejectedValue(panne);

      await expect(service.create({} as never)).rejects.toBe(panne);
    });
  });

  describe('update', () => {
    it('renvoie le circuit modifié', async () => {
      const modifie = { circuitKey: 9, shortName: 'COTA' };
      circuitModel.findOneAndUpdate.mockReturnValue(resultat(modifie));

      const result = await service.update(9, { shortName: 'COTA' });

      expect(result).toEqual(modifie);
      expect(circuitModel.findOneAndUpdate).toHaveBeenCalledWith(
        { circuitKey: 9 },
        { shortName: 'COTA' },
        { returnDocument: 'after', runValidators: true },
      );
    });

    it('lance un 404 quand le circuit est introuvable', async () => {
      circuitModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(service.update(99999, { shortName: 'X' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('supprime le circuit', async () => {
      circuitModel.findOneAndDelete.mockReturnValue(resultat({ circuitKey: 9 }));

      await expect(service.remove(9)).resolves.toBeUndefined();
      expect(circuitModel.findOneAndDelete).toHaveBeenCalledWith({ circuitKey: 9 });
    });

    it('lance un 404 quand le circuit est introuvable', async () => {
      circuitModel.findOneAndDelete.mockReturnValue(resultat(null));

      await expect(service.remove(99999)).rejects.toBeInstanceOf(NotFoundException);
    });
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