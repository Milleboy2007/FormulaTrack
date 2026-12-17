import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { ResultController } from './result.controller.js';
import { ResultService } from './result.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';

describe('ResultController', () => {
  let controller: ResultController;
  let resultService: {
    create: ReturnType<typeof vi.fn>;
    findAllBySession: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    resultService = {
      create: vi.fn(),
      findAllBySession: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResultController],
      providers: [
        {
          provide: ResultService,
          useValue: resultService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ResultController>(ResultController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should delegate to resultService.create with sessionKey and dto', async () => {
      const dto = {
        driverKey: 'charles-leclerc',
        position: 1,
      } as unknown as CreateResultDto;
      const expected = { _id: 'res-1', sessionKey: 11731, ...dto };
      resultService.create.mockResolvedValue(expected);

      const result = await controller.create(11731, dto);

      expect(resultService.create).toHaveBeenCalledTimes(1);
      expect(resultService.create).toHaveBeenCalledWith(11731, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should delegate to resultService.findAllBySession with sessionKey', async () => {
      const expected = [{ driverKey: 'charles-leclerc', position: 1 }];
      resultService.findAllBySession.mockResolvedValue(expected);

      const result = await controller.findAll(11731);

      expect(resultService.findAllBySession).toHaveBeenCalledTimes(1);
      expect(resultService.findAllBySession).toHaveBeenCalledWith(11731);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should delegate to resultService.findOne with sessionKey and driverKey', async () => {
      const expected = { driverKey: 'charles-leclerc', sessionKey: 11731, position: 1 };
      resultService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(11731, 'charles-leclerc');

      expect(resultService.findOne).toHaveBeenCalledTimes(1);
      expect(resultService.findOne).toHaveBeenCalledWith(11731, 'charles-leclerc');
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should delegate to resultService.update with sessionKey, driverKey and dto', async () => {
      const dto = { position: 2 } as unknown as UpdateResultDto;
      const expected = { driverKey: 'charles-leclerc', sessionKey: 11731, position: 2 };
      resultService.update.mockResolvedValue(expected);

      const result = await controller.update(11731, 'charles-leclerc', dto);

      expect(resultService.update).toHaveBeenCalledTimes(1);
      expect(resultService.update).toHaveBeenCalledWith(11731, 'charles-leclerc', dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to resultService.remove with sessionKey and driverKey', async () => {
      resultService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(11731, 'charles-leclerc');

      expect(resultService.remove).toHaveBeenCalledTimes(1);
      expect(resultService.remove).toHaveBeenCalledWith(11731, 'charles-leclerc');
      expect(result).toBeUndefined();
    });
  });
});