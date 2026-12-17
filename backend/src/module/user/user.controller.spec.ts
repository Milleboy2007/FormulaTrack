import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

describe('UserController', () => {
  let controller: UserController;
  let userService: {
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
  };

  const validId = '6501b2c3d4e5f6a7b8c9d0e1';

  beforeEach(async () => {
    userService = {
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
      create: vi.fn(),
      findAll: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: userService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserController>(UserController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMe', () => {
    it('should delegate to userService.findOne with current user sub', async () => {
      const expected = { _id: validId, email: 'test@example.com' };
      userService.findOne.mockResolvedValue(expected);

      const result = await controller.getMe(validId);

      expect(userService.findOne).toHaveBeenCalledWith(validId);
      expect(result).toEqual(expected);
    });
  });

  describe('updateMe', () => {
    it('should delegate to userService.update with current user sub and dto', async () => {
      const dto = { username: 'newname' } as unknown as UpdateUserDto;
      const expected = { _id: validId, username: 'newname' };
      userService.update.mockResolvedValue(expected);

      const result = await controller.updateMe(validId, dto);

      expect(userService.update).toHaveBeenCalledWith(validId, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('deleteMe', () => {
    it('should delegate to userService.remove with current user sub', async () => {
      userService.remove.mockResolvedValue(undefined);

      const result = await controller.deleteMe(validId);

      expect(userService.remove).toHaveBeenCalledWith(validId);
      expect(result).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should delegate to userService.create with dto', async () => {
      const dto = { email: 'admin@example.com' } as unknown as CreateUserDto;
      const expected = { _id: validId, ...dto };
      userService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(userService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should delegate to userService.findAll with query', async () => {
      const query = { page: 1, limit: 10 } as unknown as PaginationQueryDto;
      const expected = { data: [], total: 0, page: 1, limit: 10 };
      userService.findAll.mockResolvedValue(expected);

      const result = await controller.findAll(query);

      expect(userService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should delegate to userService.findOne with id', async () => {
      const expected = { _id: validId };
      userService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(validId);

      expect(userService.findOne).toHaveBeenCalledWith(validId);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should delegate to userService.update with id and dto', async () => {
      const dto = { role: 'admin' } as unknown as UpdateUserDto;
      const expected = { _id: validId, role: 'admin' };
      userService.update.mockResolvedValue(expected);

      const result = await controller.update(validId, dto);

      expect(userService.update).toHaveBeenCalledWith(validId, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should delegate to userService.remove with id', async () => {
      userService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(validId);

      expect(userService.remove).toHaveBeenCalledWith(validId);
      expect(result).toBeUndefined();
    });
  });
});