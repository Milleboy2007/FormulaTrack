import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ResultService } from './result.service.js';
import { Result } from './entities/result.schema.js';
import { SessionService } from '../session/session.service.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';

describe('ResultService', () => {
  let service: ResultService;
  let resultModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    findOneAndDelete: ReturnType<typeof vi.fn>;
  };
  let sessionService: {
    findOne: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    resultModel = {
      create: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
    };

    sessionService = {
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultService,
        {
          provide: getModelToken(Result.name),
          useValue: resultModel,
        },
        {
          provide: SessionService,
          useValue: sessionService,
        },
      ],
    }).compile();

    service = module.get<ResultService>(ResultService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create result and inherit meetingKey from session when omitted', async () => {
      sessionService.findOne.mockResolvedValue({ sessionKey: 11731, meetingKey: 1250, sessionType: 'Race' });
      const dto = { driverKey: 'charles-leclerc', position: 1 } as unknown as CreateResultDto;
      const created = { _id: 'res-1', ...dto, sessionKey: 11731, meetingKey: 1250 };
      resultModel.create.mockResolvedValue(created);

      const result = await service.create(11731, dto);

      expect(sessionService.findOne).toHaveBeenCalledWith(11731);
      expect(resultModel.create).toHaveBeenCalledWith({
        ...dto,
        sessionKey: 11731,
        meetingKey: 1250,
      });
      expect(result).toEqual(created);
    });

    it('should keep dto meetingKey when provided', async () => {
      sessionService.findOne.mockResolvedValue({ sessionKey: 11731, meetingKey: 1250, sessionType: 'Race' });
      const dto = {
        driverKey: 'charles-leclerc',
        meetingKey: 9999,
        position: 1,
      } as unknown as CreateResultDto;
      resultModel.create.mockResolvedValue({ ...dto, sessionKey: 11731 });

      await service.create(11731, dto);

      expect(resultModel.create).toHaveBeenCalledWith({
        ...dto,
        sessionKey: 11731,
        meetingKey: 9999,
      });
    });

    it('should allow qualifyingTimes during a Qualifying session', async () => {
      sessionService.findOne.mockResolvedValue({
        sessionKey: 11731,
        meetingKey: 1250,
        sessionType: 'Qualifying',
      });
      const dto = {
        driverKey: 'charles-leclerc',
        qualifyingTimes: [71.234],
      } as unknown as CreateResultDto;
      const created = { _id: 'res-2', ...dto, sessionKey: 11731, meetingKey: 1250 };
      resultModel.create.mockResolvedValue(created);

      const result = await service.create(11731, dto);

      expect(result).toEqual(created);
    });

    it('should throw BadRequestException if qualifyingTimes is provided outside Qualifying', async () => {
      sessionService.findOne.mockResolvedValue({
        sessionKey: 11731,
        meetingKey: 1250,
        sessionType: 'Race',
      });
      const dto = {
        driverKey: 'charles-leclerc',
        qualifyingTimes: [71.234],
      } as unknown as CreateResultDto;

      await expect(service.create(11731, dto)).rejects.toThrow(BadRequestException);
      expect(resultModel.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException on duplicate error (code 11000)', async () => {
      sessionService.findOne.mockResolvedValue({ sessionKey: 11731, meetingKey: 1250, sessionType: 'Race' });
      const dto = { driverKey: 'charles-leclerc' } as unknown as CreateResultDto;
      resultModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(11731, dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      sessionService.findOne.mockResolvedValue({ sessionKey: 11731, meetingKey: 1250, sessionType: 'Race' });
      const dto = { driverKey: 'charles-leclerc' } as unknown as CreateResultDto;
      resultModel.create.mockRejectedValue(new Error('DB error'));

      await expect(service.create(11731, dto)).rejects.toThrow('DB error');
    });
  });

  describe('findAllBySession', () => {
    it('should verify session exists and return results sorted by position with nulls at the end', async () => {
      sessionService.findOne.mockResolvedValue({ sessionKey: 11731 });
      const rawResults = [
        { driverKey: 'dnf-driver', position: null },
        { driverKey: 'p3-driver', position: 3 },
        { driverKey: 'p1-driver', position: 1 },
        { driverKey: 'dns-driver', position: null },
        { driverKey: 'p2-driver', position: 2 },
      ];
      resultModel.find.mockReturnValue({
        exec: vi.fn().mockResolvedValue(rawResults),
      });

      const result = await service.findAllBySession(11731);

      expect(sessionService.findOne).toHaveBeenCalledWith(11731);
      expect(resultModel.find).toHaveBeenCalledWith({ sessionKey: 11731 });
      expect(result.map((r) => r.driverKey)).toEqual([
        'p1-driver',
        'p2-driver',
        'p3-driver',
        'dnf-driver',
        'dns-driver',
      ]);
    });
  });

  describe('findOne', () => {
    it('should return result when found', async () => {
      const item = { sessionKey: 11731, driverKey: 'charles-leclerc', position: 1 };
      resultModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(item) });

      const result = await service.findOne(11731, 'charles-leclerc');

      expect(resultModel.findOne).toHaveBeenCalledWith({
        sessionKey: 11731,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual(item);
    });

    it('should throw NotFoundException when result is not found', async () => {
      resultModel.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne(11731, 'missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return result when found', async () => {
      const dto = { position: 2 } as unknown as UpdateResultDto;
      const updated = { sessionKey: 11731, driverKey: 'charles-leclerc', position: 2 };
      resultModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update(11731, 'charles-leclerc', dto);

      expect(resultModel.findOneAndUpdate).toHaveBeenCalledWith(
        { sessionKey: 11731, driverKey: 'charles-leclerc' },
        { $set: dto },
        { new: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when result is not found', async () => {
      resultModel.findOneAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(
        service.update(11731, 'missing', {} as unknown as UpdateResultDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete and return result when found', async () => {
      const deleted = { sessionKey: 11731, driverKey: 'charles-leclerc' };
      resultModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(deleted),
      });

      const result = await service.remove(11731, 'charles-leclerc');

      expect(resultModel.findOneAndDelete).toHaveBeenCalledWith({
        sessionKey: 11731,
        driverKey: 'charles-leclerc',
      });
      expect(result).toEqual(deleted);
    });

    it('should throw NotFoundException when result is not found', async () => {
      resultModel.findOneAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(service.remove(11731, 'missing')).rejects.toThrow(NotFoundException);
    });
  });
});