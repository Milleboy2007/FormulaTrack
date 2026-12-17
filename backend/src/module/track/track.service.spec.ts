import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackService } from './track.service.js';
import { Circuit } from './schemas/circuit.schema.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

const resultat = (valeur: unknown) => ({ exec: vi.fn().mockResolvedValue(valeur) });

const requeteListe = (valeur: unknown) => ({
  sort: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  exec: vi.fn().mockResolvedValue(valeur),
});

describe('TrackService', () => {
  let service: TrackService;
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
    it('renvoie une page de circuits triés par shortName croissant avec le total', async () => {
      const circuits = [{ circuitKey: 9, shortName: 'Austin' }, { circuitKey: 144, shortName: 'Monza' }];
      const requete = requeteListe(circuits);
      circuitModel.find.mockReturnValue(requete);
      circuitModel.countDocuments.mockReturnValue(resultat(26));

      const query = { page: 2, limit: 5 } as unknown as PaginationQueryDto;
      const result = await service.findAll(query);

      expect(result).toEqual({ data: circuits, total: 26, page: 2, limit: 5 });
      expect(circuitModel.find).toHaveBeenCalledWith();
      expect(requete.sort).toHaveBeenCalledWith({ shortName: 1 });
      expect(requete.skip).toHaveBeenCalledWith(5);
      expect(requete.limit).toHaveBeenCalledWith(5);
      expect(circuitModel.countDocuments).toHaveBeenCalledWith();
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
    const dto = {
      circuitKey: 9999,
      shortName: 'Test',
      location: 'Montréal',
      countryName: 'Canada',
      circuitType: 'Permanent',
    } as unknown as CreateTrackDto;

    it('renvoie le circuit créé', async () => {
      const created = { _id: 'trk-1', ...dto };
      circuitModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(result).toEqual(created);
      expect(circuitModel.create).toHaveBeenCalledWith(dto);
    });

    it('lance un 409 quand le circuitKey existe déjà', async () => {
      circuitModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs telles quelles', async () => {
      const panne = new Error('base indisponible');
      circuitModel.create.mockRejectedValue(panne);

      await expect(service.create(dto)).rejects.toBe(panne);
    });
  });

  describe('update', () => {
    it('renvoie le circuit modifié', async () => {
      const dto = { shortName: 'COTA' } as unknown as UpdateTrackDto;
      const modifie = { circuitKey: 9, shortName: 'COTA' };
      circuitModel.findOneAndUpdate.mockReturnValue(resultat(modifie));

      const result = await service.update(9, dto);

      expect(result).toEqual(modifie);
      expect(circuitModel.findOneAndUpdate).toHaveBeenCalledWith(
        { circuitKey: 9 },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
    });

    it('lance un 404 quand le circuit est introuvable', async () => {
      circuitModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(service.update(99999, { shortName: 'X' } as unknown as UpdateTrackDto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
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
});
