import { Test, TestingModule } from '@nestjs/testing';
import { ResultController } from './result.controller.js';
import { ResultService } from './result.service.js';

describe('ResultController', () => {
  let controller: ResultController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResultController],
      providers: [ResultService],
    }).compile();

    controller = module.get<ResultController>(ResultController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
