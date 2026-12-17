import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { RaceEventController } from './race-event.controller.js';
import { RaceEventService } from './race-event.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateRaceEventDto } from './dto/create-race-event.dto.js';
import { UpdateRaceEventDto } from './dto/update-race-event.dto.js';
import { RaceEventQueryDto } from './dto/race-event-query.dto.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';

describe('RaceEventController', () => {
  let controller: RaceEventController;
  let raceEventService: {
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    raceEventService = {
      findAll: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RaceEventController],
      providers: [
        {
          provide: RaceEventService,
          useValue: raceEventService,
        },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<RaceEventController>(RaceEventController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should call raceEventService.findAll with query', async () => {
      const query = {
        page: 1,
        limit: 10,
        sessionKey: 9912,
        type: RaceEventType.PIT,
      } as unknown as RaceEventQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      raceEventService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(raceEventService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should call raceEventService.findOne with eventKey', async () => {
      const expected = { eventKey: '9912-pit-leclerc-23', type: RaceEventType.PIT };
      raceEventService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne('9912-pit-leclerc-23');

      expect(raceEventService.findOne).toHaveBeenCalledWith('9912-pit-leclerc-23');
      expect(result).toEqual(expected);
    });
  });

  describe('create', () => {
    it('should call raceEventService.create with dto', async () => {
      const dto = {
        eventKey: '9912-pit-leclerc-23',
        sessionKey: 9912,
        type: RaceEventType.PIT,
        date: new Date('2026-10-04T07:25:12.000Z'),
      } as unknown as CreateRaceEventDto;
      const expected = { _id: '1', ...dto };
      raceEventService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(raceEventService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call raceEventService.update with eventKey and dto', async () => {
      const dto = {
        type: RaceEventType.RACE_CONTROL,
      } as unknown as UpdateRaceEventDto;
      const expected = { eventKey: '9912-pit-leclerc-23', ...dto };
      raceEventService.update.mockResolvedValue(expected);

      const result = await controller.update('9912-pit-leclerc-23', dto);

      expect(raceEventService.update).toHaveBeenCalledWith('9912-pit-leclerc-23', dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should call raceEventService.remove with eventKey', async () => {
      raceEventService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('9912-pit-leclerc-23');

      expect(raceEventService.remove).toHaveBeenCalledWith('9912-pit-leclerc-23');
      expect(result).toBeUndefined();
    });
  });
});