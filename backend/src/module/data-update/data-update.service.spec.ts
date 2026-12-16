import { Test, TestingModule } from '@nestjs/testing';
import { DataUpdateService } from './data-update.service.js';

describe('DataUpdateService', () => {
  let service: DataUpdateService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DataUpdateService],
    }).compile();

    service = module.get<DataUpdateService>(DataUpdateService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
