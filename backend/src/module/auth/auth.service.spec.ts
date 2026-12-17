import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { UserService } from '../user/user.service.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';

vi.mock('bcrypt', () => ({
  compare: vi.fn(),
  hash: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let userService: {
    findByEmail: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  let jwtService: {
    signAsync: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    userService = {
      findByEmail: vi.fn(),
      create: vi.fn(),
    };

    jwtService = {
      signAsync: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signin', () => {
    const dto: SigninDto = {
      email: 'alice@example.com',
      password: 'Password123!',
    };

    it('should return a token when credentials are valid', async () => {
      const mockUser = {
        _id: { toString: () => 'user-123' },
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        passwordHash: 'hashed-password',
      };
      userService.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      jwtService.signAsync.mockResolvedValue('jwt-token-123');

      const result = await service.signin(dto);

      expect(userService.findByEmail).toHaveBeenCalledWith(dto.email);
      expect(bcrypt.compare).toHaveBeenCalledWith(dto.password, mockUser.passwordHash);
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(result).toEqual({ token: 'jwt-token-123' });
    });

    it('should throw BadRequestException if user does not exist', async () => {
      userService.findByEmail.mockResolvedValue(null);

      await expect(service.signin(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if password is invalid', async () => {
      const mockUser = {
        _id: { toString: () => 'user-123' },
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        passwordHash: 'hashed-password',
      };
      userService.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(service.signin(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('signup', () => {
    const dto: SignupDto = {
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    };

    it('should throw BadRequestException if email already exists', async () => {
      userService.findByEmail.mockResolvedValue({ id: 'existing-id' });

      await expect(service.signup(dto)).rejects.toThrow(BadRequestException);
      expect(userService.create).not.toHaveBeenCalled();
    });

    it('should hash password, create user, and return a token', async () => {
      userService.findByEmail.mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-pass' as never);
      userService.create.mockResolvedValue({
        id: { toString: () => 'new-user-id' },
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      jwtService.signAsync.mockResolvedValue('new-jwt-token');

      const result = await service.signup(dto);

      expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 10);
      expect(userService.create).toHaveBeenCalledWith({
        name: dto.name,
        email: dto.email,
        passwordHash: 'hashed-pass',
      });
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'new-user-id',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(result).toEqual({ token: 'new-jwt-token' });
    });
  });
});