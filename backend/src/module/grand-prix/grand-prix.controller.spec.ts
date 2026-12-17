import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GrandPrixController } from './grand-prix.controller.js';
import { GrandPrixService } from './grand-prix.service.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';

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

  describe('findAll', () => {
    it('appelle le service avec les filtres et retourne le résultat', async () => {
      const query = { page: 1, limit: 10, year: 2026 } as GrandPrixQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      grandPrixService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(grandPrixService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('appelle le service avec le meetingKey', async () => {
      const expected = { meetingKey: 1200, name: 'Monaco GP' };
      grandPrixService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(1200);

      expect(grandPrixService.findOne).toHaveBeenCalledWith(1200);
      expect(result).toEqual(expected);
    });
  });

  describe('create', () => {
    it('appelle le service avec le DTO', async () => {
      const dto = { meetingKey: 1201, name: 'Canada GP' } as CreateGrandPrixDto;
      const expected = { _id: '1', ...dto };
      grandPrixService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(grandPrixService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('appelle le service avec le meetingKey et le DTO', async () => {
      const dto = { name: 'Canada GP Updated' } as UpdateGrandPrixDto;
      const expected = { meetingKey: 1201, ...dto };
      grandPrixService.update.mockResolvedValue(expected);

      const result = await controller.update(1201, dto);

      expect(grandPrixService.update).toHaveBeenCalledWith(1201, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('appelle le service avec le meetingKey', async () => {
      grandPrixService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(1201);

      expect(grandPrixService.remove).toHaveBeenCalledWith(1201);
      expect(result).toBeUndefined();
    });
  });
});
