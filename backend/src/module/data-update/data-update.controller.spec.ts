import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { DataUpdateController } from './data-update.controller.js';
import { DataUpdateService } from './data-update.service.js';
import { AdminGuard } from '../../guard/admin.guard.js';

describe('DataUpdateController', () => {
  let controller: DataUpdateController;
  let dataUpdateService: {
    startManual: ReturnType<typeof vi.fn>;
    getStatus: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    dataUpdateService = {
      startManual: vi.fn(),
      getStatus: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DataUpdateController],
      providers: [
        {
          provide: DataUpdateService,
          useValue: dataUpdateService,
        },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<DataUpdateController>(DataUpdateController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('start', () => {
    it('should call dataUpdateService.startManual and return its response', () => {
      const expected = { message: 'Ingestion démarrée' };
      dataUpdateService.startManual.mockReturnValue(expected);

      const result = controller.start();

      expect(dataUpdateService.startManual).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expected);
    });
  });

  describe('status', () => {
    it('should call dataUpdateService.getStatus and return current status', () => {
      const expected = { running: false, lastRun: null };
      dataUpdateService.getStatus.mockReturnValue(expected);

      const result = controller.status();

      expect(dataUpdateService.getStatus).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expected);
    });
  });
});