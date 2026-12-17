import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GrandPrixController } from './grand-prix.controller.js';
import { GrandPrixService } from './grand-prix.service.js';

describe('GrandPrixController', () => {
  let controller: GrandPrixController;

  const grandPrixService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GrandPrixController],
      providers: [
        { provide: GrandPrixService, useValue: grandPrixService },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();

    controller = module.get(GrandPrixController);
  });

  it('findAll appelle le service avec les filtres', async () => {
    await controller.findAll({ page: 1, limit: 10, year: 2025 });

    expect(grandPrixService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10, year: 2025 });
  });

  it('findOne appelle le service avec le meetingKey', async () => {
    await controller.findOne(1255);

    expect(grandPrixService.findOne).toHaveBeenCalledWith(1255);
  });

  it('create appelle le service avec le DTO', async () => {
    const dto = { meetingKey: 9999 } as never;

    await controller.create(dto);

    expect(grandPrixService.create).toHaveBeenCalledWith(dto);
  });

  it('update appelle le service avec le meetingKey et le DTO', async () => {
    await controller.update(1255, { name: 'Nouveau nom' });

    expect(grandPrixService.update).toHaveBeenCalledWith(1255, { name: 'Nouveau nom' });
  });

  it('remove appelle le service avec le meetingKey', async () => {
    await controller.remove(1255);

    expect(grandPrixService.remove).toHaveBeenCalledWith(1255);
  });
});
