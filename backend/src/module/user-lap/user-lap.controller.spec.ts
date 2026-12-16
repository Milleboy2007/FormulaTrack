import { Test, TestingModule } from '@nestjs/testing';
import { UserLapController } from './user-lap.controller.js';

describe('UserLapController', () => {
  let controller: UserLapController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserLapController],
    }).compile();

    controller = module.get<UserLapController>(UserLapController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
