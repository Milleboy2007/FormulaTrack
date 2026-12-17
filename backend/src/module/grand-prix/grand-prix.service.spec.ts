import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GrandPrixService } from './grand-prix.service.js';
import { GrandPrix } from './schemas/grand-prix.schema.js';

const resultat = (valeur: unknown) => ({ exec: vi.fn().mockResolvedValue(valeur) });

const requeteListe = (valeur: unknown) => ({
  sort: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  exec: vi.fn().mockResolvedValue(valeur),
});

describe('GrandPrixService', () => {
  let service: GrandPrixService;

  const grandPrixModel = {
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
        GrandPrixService,
        { provide: getModelToken(GrandPrix.name), useValue: grandPrixModel },
      ],
    }).compile();

    service = module.get(GrandPrixService);
  });

  describe('findAll', () => {
    it('renvoie tous les grands prix quand il n y a pas de filtre', async () => {
      grandPrixModel.find.mockReturnValue(requeteListe([{ meetingKey: 1255 }]));
      grandPrixModel.countDocuments.mockReturnValue(resultat(1));

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({ data: [{ meetingKey: 1255 }], total: 1, page: 1, limit: 10 });
      expect(grandPrixModel.find).toHaveBeenCalledWith({});
    });

    it('filtre par annee et par circuit', async () => {
      grandPrixModel.find.mockReturnValue(requeteListe([]));
      grandPrixModel.countDocuments.mockReturnValue(resultat(0));

      await service.findAll({ page: 1, limit: 10, year: 2025, circuitKey: 9 });

      expect(grandPrixModel.find).toHaveBeenCalledWith({ year: 2025, circuitKey: 9 });
      expect(grandPrixModel.countDocuments).toHaveBeenCalledWith({ year: 2025, circuitKey: 9 });
    });
  });

  describe('findOne', () => {
    it('renvoie le grand prix quand il existe', async () => {
      grandPrixModel.findOne.mockReturnValue(resultat({ meetingKey: 1255 }));

      const result = await service.findOne(1255);

      expect(result).toEqual({ meetingKey: 1255 });
      expect(grandPrixModel.findOne).toHaveBeenCalledWith({ meetingKey: 1255 });
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOne.mockReturnValue(resultat(null));

      await expect(service.findOne(99999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('renvoie le grand prix cree', async () => {
      grandPrixModel.create.mockResolvedValue({ meetingKey: 9999 });

      const result = await service.create({ meetingKey: 9999 } as never);

      expect(result).toEqual({ meetingKey: 9999 });
    });

    it('lance un 409 quand le meetingKey existe deja', async () => {
      grandPrixModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create({} as never)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs', async () => {
      const panne = new Error('panne');
      grandPrixModel.create.mockRejectedValue(panne);

      await expect(service.create({} as never)).rejects.toBe(panne);
    });
  });

  describe('update', () => {
    it('renvoie le grand prix modifie', async () => {
      grandPrixModel.findOneAndUpdate.mockReturnValue(resultat({ meetingKey: 1255, name: 'Nouveau nom' }));

      const result = await service.update(1255, { name: 'Nouveau nom' });

      expect(result).toEqual({ meetingKey: 1255, name: 'Nouveau nom' });
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(service.update(99999, { name: 'X' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('supprime le grand prix', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue(resultat({ meetingKey: 1255 }));

      await expect(service.remove(1255)).resolves.toBeUndefined();
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue(resultat(null));

      await expect(service.remove(99999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
