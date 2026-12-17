import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RaceEventService } from './race-event.service.js';
import { RaceEvent } from './schemas/race-event.schema.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';

const resultat = (valeur: unknown) => ({ exec: vi.fn().mockResolvedValue(valeur) });

const requeteListe = (valeur: unknown) => ({
  sort: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  exec: vi.fn().mockResolvedValue(valeur),
});

describe('RaceEventService', () => {
  let service: RaceEventService;

  const raceEventModel = {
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
        RaceEventService,
        { provide: getModelToken(RaceEvent.name), useValue: raceEventModel },
      ],
    }).compile();

    service = module.get(RaceEventService);
  });

  describe('findAll', () => {
    it('renvoie les evenements de la session', async () => {
      raceEventModel.find.mockReturnValue(requeteListe([{ eventKey: 'a' }]));
      raceEventModel.countDocuments.mockReturnValue(resultat(1));

      const result = await service.findAll({ page: 1, limit: 10, sessionKey: 9095 });

      expect(result).toEqual({ data: [{ eventKey: 'a' }], total: 1, page: 1, limit: 10 });
      expect(raceEventModel.find).toHaveBeenCalledWith({ sessionKey: 9095 });
    });

    it('filtre par type et par pilote', async () => {
      raceEventModel.find.mockReturnValue(requeteListe([]));
      raceEventModel.countDocuments.mockReturnValue(resultat(0));

      await service.findAll({ page: 1, limit: 10, sessionKey: 9095, type: RaceEventType.PIT, driverKey: 'fernando-alonso' });

      expect(raceEventModel.find).toHaveBeenCalledWith({ sessionKey: 9095, type: 'Pit', driverKey: 'fernando-alonso' });
    });
  });

  describe('findOne', () => {
    it('renvoie l evenement quand il existe', async () => {
      raceEventModel.findOne.mockReturnValue(resultat({ eventKey: 'test-pit-1' }));

      const result = await service.findOne('test-pit-1');

      expect(result).toEqual({ eventKey: 'test-pit-1' });
      expect(raceEventModel.findOne).toHaveBeenCalledWith({ eventKey: 'test-pit-1' });
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOne.mockReturnValue(resultat(null));

      await expect(service.findOne('inexistant')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('renvoie l evenement cree', async () => {
      raceEventModel.create.mockResolvedValue({ eventKey: 'test-pit-1' });

      const result = await service.create({ eventKey: 'test-pit-1' } as never);

      expect(result).toEqual({ eventKey: 'test-pit-1' });
    });

    it('lance un 409 quand l eventKey existe deja', async () => {
      raceEventModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create({} as never)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs', async () => {
      const panne = new Error('panne');
      raceEventModel.create.mockRejectedValue(panne);

      await expect(service.create({} as never)).rejects.toBe(panne);
    });
  });

  describe('update', () => {
    it('renvoie l evenement modifie', async () => {
      raceEventModel.findOneAndUpdate.mockReturnValue(resultat({ eventKey: 'test-pit-1', stopDuration: 2.8 }));

      const result = await service.update('test-pit-1', { stopDuration: 2.8 });

      expect(result).toEqual({ eventKey: 'test-pit-1', stopDuration: 2.8 });
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(service.update('inexistant', { stopDuration: 2.8 })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('supprime l evenement', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue(resultat({ eventKey: 'test-pit-1' }));

      await expect(service.remove('test-pit-1')).resolves.toBeUndefined();
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue(resultat(null));

      await expect(service.remove('inexistant')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
