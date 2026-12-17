import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PilotService } from './pilot.service.js';
import { Driver } from './schemas/driver.schema.js';
import type { CreatePilotDto } from './dto/create-pilot.dto.js';
import type { UpdatePilotDto } from './dto/update-pilot.dto.js';

describe('PilotService', () => {
  let service: PilotService;

  const model = {
    create: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    deleteOne: vi.fn(),
    countDocuments: vi.fn(),
  };

  const withExec = (value: unknown) => ({ exec: vi.fn().mockResolvedValue(value) });

  const mockFindChain = (value: unknown) => {
    const execMock = vi.fn().mockResolvedValue(value);
    const limitMock = vi.fn().mockReturnValue({ exec: execMock });
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock, limit: limitMock, exec: execMock });
    model.find.mockReturnValue({
      skip: skipMock,
      limit: limitMock,
      sort: sortMock,
      exec: execMock,
    });
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [PilotService, { provide: getModelToken(Driver.name), useValue: model }],
    }).compile();

    service = moduleRef.get(PilotService);
  });

  describe('create', () => {
    const dto = { driverKey: 'charle' } as unknown as CreatePilotDto;

    it('crée le pilote et retourne le résultat', async () => {
      model.create.mockResolvedValue({ _id: 'abc', driverKey: 'charle' });

      await expect(service.create(dto)).resolves.toEqual({ _id: 'abc', driverKey: 'charle' });
      expect(model.create).toHaveBeenCalledWith(dto);
    });

    it('lance ConflictException si la driverKey existe déjà', async () => {
      model.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('laisse passer les autres erreurs', async () => {
      model.create.mockRejectedValue(new Error('connexion perdue'));

      await expect(service.create(dto)).rejects.toThrow('connexion perdue');
    });
  });

  describe('findAll', () => {
    it('retourne la liste des pilotes', async () => {
      const pilots = [{ driverKey: 'a' }, { driverKey: 'b' }];
      mockFindChain(pilots);
      model.countDocuments.mockReturnValue(withExec(2));

      const result = await service.findAll({ page: 1, limit: 10 });
      const list = Array.isArray(result) ? result : result.data;
      expect(list).toHaveLength(2);
    });

    it('retourne une liste vide quand il n’y a aucun pilote', async () => {
      mockFindChain([]);
      model.countDocuments.mockReturnValue(withExec(0));

      const result = await service.findAll({ page: 1, limit: 10 });
      const list = Array.isArray(result) ? result : result.data;
      expect(list).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('cherche le pilote par driverKey', async () => {
      model.findOne.mockReturnValue(withExec({ driverKey: 'charle' }));

      await expect(service.findOne('charle')).resolves.toEqual({ driverKey: 'charle' });
      expect(model.findOne).toHaveBeenCalledWith({ driverKey: 'charle' });
    });

    it('lance NotFoundException si le pilote est introuvable', async () => {
      model.findOne.mockReturnValue(withExec(null));

      await expect(service.findOne('inconnu')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('inconnu')).rejects.toThrow('Le pilote est introuvable');
    });
  });

  describe('update', () => {
    it('applique les modifications et sauvegarde le pilote', async () => {
      const pilot = { fullName: 'Ancien nom', save: vi.fn().mockResolvedValue('sauvegardé') };
      model.findOne.mockReturnValue(withExec(pilot));

      const result = await service.update('charle', { fullName: 'Nouveau nom' } as UpdatePilotDto);

      expect(pilot.fullName).toBe('Nouveau nom');
      expect(pilot.save).toHaveBeenCalledTimes(1);
      expect(result).toBe('sauvegardé');
    });

    it('lance NotFoundException si le pilote est introuvable', async () => {
      model.findOne.mockReturnValue(withExec(null));

      await expect(service.update('inconnu', {} as UpdatePilotDto)).rejects.toThrow(NotFoundException);
    });

    it('lance ConflictException si la nouvelle driverKey existe déjà', async () => {
      const pilot = { save: vi.fn().mockRejectedValue({ code: 11000 }) };
      model.findOne.mockReturnValue(withExec(pilot));

      await expect(service.update('charle', { driverKey: 'max' } as UpdatePilotDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('supprime le pilote existant', async () => {
      model.findOne.mockReturnValue(withExec({ driverKey: 'charle' }));
      model.deleteOne.mockReturnValue(withExec({ deletedCount: 1 }));

      await expect(service.remove('charle')).resolves.toBeUndefined();
      expect(model.deleteOne).toHaveBeenCalledWith({ driverKey: 'charle' });
    });

    it('lance NotFoundException et ne supprime rien si le pilote est introuvable', async () => {
      model.findOne.mockReturnValue(withExec(null));

      await expect(service.remove('inconnu')).rejects.toThrow(NotFoundException);
      expect(model.deleteOne).not.toHaveBeenCalled();
    });
  });
});