import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service.js';
import { User } from './schemas/user.schema.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

const VALID_ID = '6501b2c3d4e5f6a7b8c9d0e1';

describe('UserService', () => {
  let service: UserService;
  let userModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findByIdAndUpdate: ReturnType<typeof vi.fn>;
    findByIdAndDelete: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    userModel = {
      create: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
      findById: vi.fn(),
      findByIdAndUpdate: vi.fn(),
      findByIdAndDelete: vi.fn(),
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: userModel,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { email: 'user@example.com' } as unknown as CreateUserDto;

    it('should create and return a user', async () => {
      const created = { _id: VALID_ID, ...dto };
      userModel.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(userModel.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });

    it('should throw ConflictException on duplicate email (code 11000)', async () => {
      userModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-duplicate errors', async () => {
      userModel.create.mockRejectedValue(new Error('DB failure'));

      await expect(service.create(dto)).rejects.toThrow('DB failure');
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const users = [{ _id: VALID_ID, email: 'user@example.com' }];
      const execFind = vi.fn().mockResolvedValue(users);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      userModel.find.mockReturnValue({ skip });

      const execCount = vi.fn().mockResolvedValue(1);
      userModel.countDocuments.mockReturnValue({ exec: execCount });

      const result = await service.findAll({ page: 2, limit: 5 } as PaginationQueryDto);

      expect(userModel.find).toHaveBeenCalledWith();
      expect(skip).toHaveBeenCalledWith(5);
      expect(limit).toHaveBeenCalledWith(5);
      expect(userModel.countDocuments).toHaveBeenCalledWith();
      expect(result).toEqual({ data: users, total: 1, page: 2, limit: 5 });
    });

    it('should use default page=1 and limit=10 when omitted', async () => {
      const execFind = vi.fn().mockResolvedValue([]);
      const limit = vi.fn().mockReturnValue({ exec: execFind });
      const skip = vi.fn().mockReturnValue({ limit });
      userModel.find.mockReturnValue({ skip });

      const execCount = vi.fn().mockResolvedValue(0);
      userModel.countDocuments.mockReturnValue({ exec: execCount });

      const result = await service.findAll({} as PaginationQueryDto);

      expect(skip).toHaveBeenCalledWith(0);
      expect(limit).toHaveBeenCalledWith(10);
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 10 });
    });
  });

  describe('findOne', () => {
    it('should throw BadRequestException for an invalid ObjectId', async () => {
      await expect(service.findOne('not-a-valid-id')).rejects.toThrow(BadRequestException);
      expect(userModel.findById).not.toHaveBeenCalled();
    });

    it('should return user when found', async () => {
      const user = { _id: VALID_ID, email: 'user@example.com' };
      userModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(user) });

      const result = await service.findOne(VALID_ID);

      expect(userModel.findById).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException when user is not found', async () => {
      userModel.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.findOne(VALID_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should throw BadRequestException for an invalid ObjectId', async () => {
      await expect(
        service.update('bad-id', {} as unknown as UpdateUserDto),
      ).rejects.toThrow(BadRequestException);
      expect(userModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('should update and return user when found', async () => {
      const dto = { email: 'updated@example.com' } as unknown as UpdateUserDto;
      const updated = { _id: VALID_ID, email: 'updated@example.com' };
      userModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(updated),
      });

      const result = await service.update(VALID_ID, dto);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        VALID_ID,
        { $set: dto },
        { returnDocument: 'after' },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when user is not found', async () => {
      userModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(
        service.update(VALID_ID, {} as unknown as UpdateUserDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException on duplicate email (code 11000)', async () => {
      userModel.findByIdAndUpdate.mockReturnValue({
        exec: vi.fn().mockRejectedValue({ code: 11000 }),
      });

      await expect(
        service.update(VALID_ID, { email: 'dup@example.com' } as unknown as UpdateUserDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should throw BadRequestException for an invalid ObjectId', () => {
      expect(() => service.remove('bad-id')).toThrow(BadRequestException);
      expect(userModel.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it('should delete and return user when found', async () => {
      const deleted = { _id: VALID_ID };
      userModel.findByIdAndDelete.mockReturnValue({
        exec: vi.fn().mockResolvedValue(deleted),
      });

      const result = await service.remove(VALID_ID);

      expect(userModel.findByIdAndDelete).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(deleted);
    });
  });

  describe('findByEmail', () => {
    it('should find user by email selecting +passwordHash', async () => {
      const userDoc = { _id: VALID_ID, email: 'user@example.com', passwordHash: 'hashed' };
      const exec = vi.fn().mockResolvedValue(userDoc);
      const select = vi.fn().mockReturnValue({ exec });
      userModel.findOne.mockReturnValue({ select });

      const result = await service.findByEmail('user@example.com');

      expect(userModel.findOne).toHaveBeenCalledWith({ email: 'user@example.com' });
      expect(select).toHaveBeenCalledWith('+passwordHash');
      expect(result).toEqual(userDoc);
    });
  });
});