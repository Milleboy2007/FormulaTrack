import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PilotController } from './pilot.controller.js';
import { PilotService } from './pilot.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import type { CreatePilotDto } from './dto/create-pilot.dto.js';
import type { UpdatePilotDto } from './dto/update-pilot.dto.js';

/*
  Ces tests vérifient que le contrôleur passe bien les paramètres au service.
  Les gardes sont remplacés ici : les tests 401 et 403 se font dans les tests
  e2e (supertest), avec les vrais gardes.
*/

describe('PilotController', () => {
  let controller: PilotController;

  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  const allowAll = { canActivate: () => true };

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      controllers: [PilotController],
      providers: [{ provide: PilotService, useValue: service }],
    })
      .overrideGuard(AuthGuard)
      .useValue(allowAll)
      .overrideGuard(AdminGuard)
      .useValue(allowAll)
      .compile();

    controller = moduleRef.get(PilotController);
  });

  it('create transmet le DTO au service', async () => {
    const dto = { name: 'Pilote Test' } as unknown as CreatePilotDto;
    service.create.mockResolvedValue({ _id: 'abc' });

    await expect(controller.create(dto)).resolves.toEqual({ _id: 'abc' });
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findAll retourne la liste du service', async () => {
    service.findAll.mockResolvedValue([{ _id: '1' }]);

    await expect(controller.findAll()).resolves.toEqual([{ _id: '1' }]);
  });

  it('findOne transmet l’id au service', async () => {
    service.findOne.mockResolvedValue({ _id: 'abc' });

    await expect(controller.findOne('abc')).resolves.toEqual({ _id: 'abc' });
    expect(service.findOne).toHaveBeenCalledWith('abc');
  });

  it('findOne propage NotFoundException du service', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());

    await expect(controller.findOne('inconnu')).rejects.toThrow(NotFoundException);
  });

  it('update transmet l’id et le DTO au service', async () => {
    const dto = { name: 'Nouveau nom' } as unknown as UpdatePilotDto;
    service.update.mockResolvedValue({ _id: 'abc' });

    await controller.update('abc', dto);

    expect(service.update).toHaveBeenCalledWith('abc', dto);
  });

  it('remove transmet l’id au service', async () => {
    service.remove.mockResolvedValue({ deletedCount: 1 });

    await controller.remove('abc');

    expect(service.remove).toHaveBeenCalledWith('abc');
  });
});