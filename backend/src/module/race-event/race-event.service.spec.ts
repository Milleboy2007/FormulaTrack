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
  let raceEventModel: {
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };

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

  describe('findAll', () => {
    it('should return paginated race events with sessionKey, type, and driverKey filters', async () => {
      const items = [
        {
          eventKey: '9912-pit-leclerc-23',
          sessionKey: 9912,
          type: RaceEventType.PIT,
          driverKey: 'charles-leclerc',
        },
      ];
      const execFind = vi.fn().mockResolvedValue(items);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      raceEventModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(1);
      raceEventModel.countDocuments.mockReturnValue({ exec: execCount });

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
      expect(sort).toHaveBeenCalledWith({ date: 1 });
      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(raceEventModel.countDocuments).toHaveBeenCalledWith({
        sessionKey: 9912,
        type: RaceEventType.PIT,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual({ data: items, total: 1, page: 1, limit: 10 });
    });

    it('should omit optional type and driverKey filters when not provided', async () => {
      const execFind = vi.fn().mockResolvedValue([]);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      const sort = vi.fn().mockReturnValue({ skip });
      raceEventModel.find.mockReturnValue({ sort });

      const execCount = vi.fn().mockResolvedValue(0);
      raceEventModel.countDocuments.mockReturnValue({ exec: execCount });

      const query = { page: 2, limit: 5, sessionKey: 9912 } as unknown as RaceEventQueryDto;
      const result = await service.findAll(query);

      expect(raceEventModel.find).toHaveBeenCalledWith({ sessionKey: 9912 });
      expect(skip).toHaveBeenCalledWith(5);
      expect(limit).toHaveBeenCalledWith(5);
      expect(result).toEqual({ data: [], total: 0, page: 2, limit: 5 });
    });
  });

  describe('findOne', () => {
    it('should return event when found by eventKey', async () => {
      const event = { eventKey: '9912-pit-leclerc-23', type: RaceEventType.PIT };
      raceEventModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(event) });

      const result = await service.findOne('9912-pit-leclerc-23');

      expect(raceEventModel.findOne).toHaveBeenCalledWith({ eventKey: '9912-pit-leclerc-23' });
      expect(result).toEqual(event);
    });

    it('should throw NotFoundException when event is not found', async () => {
      raceEventModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const dto = {
      eventKey: '9912-pit-leclerc-23',
      sessionKey: 9912,
      type: RaceEventType.PIT,
      date: new Date('2026-10-04T07:25:12.000Z'),
    } as unknown as CreateRaceEventDto;

    it('should create and return a race event', async () => {
      const created = { _id: 'ev-1', ...dto };
      raceEventModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(raceEventModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate eventKey (code 11000)', async () => {
      raceEventModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      raceEventModel.create.mockRejectedValue(new Error('DB failure'));

      await expect(service.create(dto)).rejects.toThrow('DB failure');
    });
  });

  describe('update', () => {
    it('should update and return event when found', async () => {
      const dto = { type: RaceEventType.RACE_CONTROL } as unknown as UpdateRaceEventDto;
      const updated = { eventKey: '9912-pit-leclerc-23', type: RaceEventType.RACE_CONTROL };
      raceEventModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update('9912-pit-leclerc-23', dto);

      expect(raceEventModel.findOneAndUpdate).toHaveBeenCalledWith(
        { eventKey: '9912-pit-leclerc-23' },
        dto,
        { returnDocument: 'after', runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      raceEventModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(
        service.update('missing', {} as unknown as UpdateRaceEventDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete event when found', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ eventKey: '9912-pit-leclerc-23' }),
      });

      await expect(service.remove('9912-pit-leclerc-23')).resolves.toBeUndefined();
      expect(raceEventModel.findOneAndDelete).toHaveBeenCalledWith({
        eventKey: '9912-pit-leclerc-23',
      });
    });

    it('should throw NotFoundException when event does not exist', async () => {
      raceEventModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    });
  });
});