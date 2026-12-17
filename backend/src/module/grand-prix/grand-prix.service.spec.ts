import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GrandPrixService } from './grand-prix.service.js';
import { GrandPrix } from './schemas/grand-prix.schema.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';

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

      const result = await service.findAll({ page: 1, limit: 10 } as GrandPrixQueryDto);

      expect(result).toEqual({ data: [{ meetingKey: 1255 }], total: 1, page: 1, limit: 10 });
      expect(grandPrixModel.find).toHaveBeenCalledWith({});
    });

    it('filtre par annee et par circuit avec pagination et tri', async () => {
      const items = [{ meetingKey: 1200, year: 2026, circuitKey: 63 }];
      const queryChain = requeteListe(items);
      grandPrixModel.find.mockReturnValue(queryChain);
      grandPrixModel.countDocuments.mockReturnValue(resultat(1));

      const result = await service.findAll({
        page: 2,
        limit: 5,
        year: 2026,
        circuitKey: 63,
      } as GrandPrixQueryDto);

      expect(grandPrixModel.find).toHaveBeenCalledWith({ year: 2026, circuitKey: 63 });
      expect(queryChain.sort).toHaveBeenCalledWith({ dateStart: 1 });
      expect(queryChain.skip).toHaveBeenCalledWith(5);
      expect(queryChain.limit).toHaveBeenCalledWith(5);
      expect(grandPrixModel.countDocuments).toHaveBeenCalledWith({ year: 2026, circuitKey: 63 });
      expect(result).toEqual({ data: items, total: 1, page: 2, limit: 5 });
    });
  });

  describe('findOne', () => {
    it('renvoie le grand prix quand il existe', async () => {
      const mockGp = { meetingKey: 1200, name: 'Monaco GP' };
      grandPrixModel.findOne.mockReturnValue(resultat(mockGp));

      const result = await service.findOne(1200);

      expect(result).toEqual(mockGp);
      expect(grandPrixModel.findOne).toHaveBeenCalledWith({ meetingKey: 1200 });
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOne.mockReturnValue(resultat(null));

      await expect(service.findOne(9999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('renvoie le grand prix cree', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      const created = { _id: 'abc', ...dto };
      grandPrixModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(grandPrixModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('lance un 409 quand le meetingKey existe deja', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      grandPrixModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs', async () => {
      const dto = { meetingKey: 1200, name: 'Monaco GP' } as CreateGrandPrixDto;
      const dbError = new Error('DB connection lost');
      grandPrixModel.create.mockRejectedValue(dbError);

      await expect(service.create(dto)).rejects.toBe(dbError);
    });
  });

  describe('update', () => {
    it('renvoie le grand prix modifie', async () => {
      const dto = { name: 'Updated GP' } as UpdateGrandPrixDto;
      const updated = { meetingKey: 1200, name: 'Updated GP' };
      grandPrixModel.findOneAndUpdate.mockReturnValue(resultat(updated));

      const result = await service.update(1200, dto);

      expect(grandPrixModel.findOneAndUpdate).toHaveBeenCalledWith(
        { meetingKey: 1200 },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(service.update(9999, { name: 'X' } as UpdateGrandPrixDto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('supprime le grand prix', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue(resultat({ meetingKey: 1200 }));

      await expect(service.remove(1200)).resolves.toBeUndefined();
      expect(grandPrixModel.findOneAndDelete).toHaveBeenCalledWith({ meetingKey: 1200 });
    });

    it('lance un 404 quand le grand prix est introuvable', async () => {
      grandPrixModel.findOneAndDelete.mockReturnValue(resultat(null));

      await expect(service.remove(9999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
