import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { SigninDto } from './dto/signin.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { User } from '../user/schemas/user.schema.js';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: {
    signin: ReturnType<typeof vi.fn>;
    signup: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      signin: vi.fn(),
      signup: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('Signing', () => {
    it('should delegate to authService.signin and return token', async () => {
      const dto: SigninDto = {
        email: 'test@example.com',
        password: 'Password123!',
      };
      const expected = { token: 'signed-jwt-token' };
      authService.signin.mockResolvedValue(expected);

      const result = await controller.Signing(dto);

      expect(authService.signin).toHaveBeenCalledTimes(1);
      expect(authService.signin).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('Signup', () => {
    it('should delegate to authService.signup and return token', async () => {
      const dto: SignupDto = {
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      };
      const expected = { token: 'signup-jwt-token' };
      authService.signup.mockResolvedValue(expected);

      const result = await controller.Signup(dto);

      expect(authService.signup).toHaveBeenCalledTimes(1);
      expect(authService.signup).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('whoami', () => {
    it('should return the current user', () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      } as unknown as User;

      const result = controller.whoami(mockUser);

      expect(result).toEqual(mockUser);
    });
  });
});