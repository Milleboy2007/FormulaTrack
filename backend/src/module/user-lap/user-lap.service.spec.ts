import { Test, TestingModule } from '@nestjs/testing';
import { UserLapService } from './user-lap.service.js';

describe('UserLapService', () => {
  let service: UserLapService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserLapService],
    }).compile();

    service = module.get<UserLapService>(UserLapService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
