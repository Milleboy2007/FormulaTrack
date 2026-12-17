import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RaceEventService } from './race-event.service.js';
import { RaceEvent } from './schemas/race-event.schema.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { CreateRaceEventDto } from './dto/create-race-event.dto.js';
import { UpdateRaceEventDto } from './dto/update-race-event.dto.js';
import { RaceEventQueryDto } from './dto/race-event-query.dto.js';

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
    it('renvoie les evenements de la session sans filtres optionnels', async () => {
      const queryChain = requeteListe([]);
      raceEventModel.find.mockReturnValue(queryChain);
      raceEventModel.countDocuments.mockReturnValue(resultat(0));

      const query = { page: 2, limit: 5, sessionKey: 9912 } as unknown as RaceEventQueryDto;
      const result = await service.findAll(query);

      expect(raceEventModel.find).toHaveBeenCalledWith({ sessionKey: 9912 });
      expect(queryChain.skip).toHaveBeenCalledWith(5);
      expect(queryChain.limit).toHaveBeenCalledWith(5);
      expect(result).toEqual({ data: [], total: 0, page: 2, limit: 5 });
    });

    it('filtre par type et par pilote avec tri et pagination', async () => {
      const items = [
        {
          eventKey: '9912-pit-leclerc-23',
          sessionKey: 9912,
          type: RaceEventType.PIT,
          driverKey: 'charles-leclerc',
        },
      ];
      const queryChain = requeteListe(items);
      raceEventModel.find.mockReturnValue(queryChain);
      raceEventModel.countDocuments.mockReturnValue(resultat(1));

      const query = {
        page: 1,
        limit: 10,
        sessionKey: 9912,
        type: RaceEventType.PIT,
        driverKey: 'charles-leclerc',
      } as unknown as RaceEventQueryDto;
      const result = await service.findAll(query);

      expect(raceEventModel.find).toHaveBeenCalledWith({
        sessionKey: 9912,
        type: RaceEventType.PIT,
        driverKey: 'charles-leclerc',
      });
      expect(queryChain.sort).toHaveBeenCalledWith({ date: 1 });
      expect(queryChain.skip).toHaveBeenCalledWith(0);
      expect(queryChain.limit).toHaveBeenCalledWith(10);
      expect(raceEventModel.countDocuments).toHaveBeenCalledWith({
        sessionKey: 9912,
        type: RaceEventType.PIT,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual({ data: items, total: 1, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('renvoie l evenement quand il existe', async () => {
      const event = { eventKey: '9912-pit-leclerc-23', type: RaceEventType.PIT };
      raceEventModel.findOne.mockReturnValue(resultat(event));

      const result = await service.findOne('9912-pit-leclerc-23');

      expect(raceEventModel.findOne).toHaveBeenCalledWith({ eventKey: '9912-pit-leclerc-23' });
      expect(result).toEqual(event);
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOne.mockReturnValue(resultat(null));

      await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    const dto = {
      eventKey: '9912-pit-leclerc-23',
      sessionKey: 9912,
      type: RaceEventType.PIT,
      date: new Date('2026-10-04T07:25:12.000Z'),
    } as unknown as CreateRaceEventDto;

    it('renvoie l evenement cree', async () => {
      const created = { _id: 'ev-1', ...dto };
      raceEventModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(raceEventModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('lance un 409 quand l eventKey existe deja', async () => {
      raceEventModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('relance les autres erreurs', async () => {
      const panne = new Error('DB failure');
      raceEventModel.create.mockRejectedValue(panne);

      await expect(service.create(dto)).rejects.toBe(panne);
    });
  });

  describe('update', () => {
    it('renvoie l evenement modifie', async () => {
      const dto = { type: RaceEventType.RACE_CONTROL } as unknown as UpdateRaceEventDto;
      const updated = { eventKey: '9912-pit-leclerc-23', type: RaceEventType.RACE_CONTROL };
      raceEventModel.findOneAndUpdate.mockReturnValue(resultat(updated));

      const result = await service.update('9912-pit-leclerc-23', dto);

      expect(raceEventModel.findOneAndUpdate).toHaveBeenCalledWith(
        { eventKey: '9912-pit-leclerc-23' },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOneAndUpdate.mockReturnValue(resultat(null));

      await expect(
        service.update('missing', {} as unknown as UpdateRaceEventDto),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('supprime l evenement', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue(
        resultat({ eventKey: '9912-pit-leclerc-23' }),
      );

      await expect(service.remove('9912-pit-leclerc-23')).resolves.toBeUndefined();
      expect(raceEventModel.findOneAndDelete).toHaveBeenCalledWith({
        eventKey: '9912-pit-leclerc-23',
      });
    });

    it('lance un 404 quand l evenement est introuvable', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue(resultat(null));

      await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
