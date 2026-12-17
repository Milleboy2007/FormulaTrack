import { EventEmitter } from 'events';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { spawn } from 'child_process';
import { DataUpdateService } from './data-update.service.js';

vi.mock('child_process', () => ({
  spawn: vi.fn(),
}));

type MockChildProcess = EventEmitter & {
  stdout: EventEmitter;
  stderr: EventEmitter;
};

function createFakeChildProcess(): MockChildProcess {
  const child = new EventEmitter() as MockChildProcess;
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  return child;
}

describe('DataUpdateService', () => {
  let service: DataUpdateService;
  let fakeChild: MockChildProcess;

  beforeEach(async () => {
    fakeChild = createFakeChildProcess();
    vi.mocked(spawn).mockReturnValue(fakeChild as never);

    const module: TestingModule = await Test.createTestingModule({
      providers: [DataUpdateService],
    }).compile();

    service = module.get<DataUpdateService>(DataUpdateService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getStatus', () => {
    it('should return running: false and lastRun: null initially', () => {
      expect(service.getStatus()).toEqual({
        running: false,
        lastRun: null,
      });
    });
  });

  describe('startManual', () => {
    it('should start ingestion asynchronously and return confirmation message', () => {
      const result = service.startManual();

      expect(result).toEqual({ message: 'Ingestion démarrée' });
      expect(spawn).toHaveBeenCalledTimes(1);
      expect(service.getStatus().running).toBe(true);
    });

    it('should throw ConflictException if ingestion is already running', () => {
      service.startManual();

      expect(() => service.startManual()).toThrow(ConflictException);
      expect(spawn).toHaveBeenCalledTimes(1);
    });
  });

  describe('handleCron', () => {
    it('should run ingestion with trigger "cron" and record lastRun on close', async () => {
      const promise = service.handleCron();

      expect(service.getStatus().running).toBe(true);
      fakeChild.stdout.emit('data', Buffer.from('step 1'));
      fakeChild.stderr.emit('data', Buffer.from('warning'));
      fakeChild.emit('close', 0);

      await promise;

      const status = service.getStatus();
      expect(status.running).toBe(false);
      expect(status.lastRun).toMatchObject({
        trigger: 'cron',
        exitCode: 0,
      });
      expect(status.lastRun?.startedAt).toBeInstanceOf(Date);
      expect(status.lastRun?.endedAt).toBeInstanceOf(Date);
    });

    it('should ignore cron execution if an ingestion is already running', async () => {
      const firstRun = service.handleCron();

      await service.handleCron();

      expect(spawn).toHaveBeenCalledTimes(1);

      fakeChild.emit('close', 0);
      await firstRun;
    });

    it('should handle spawn error and set exitCode to null', async () => {
      const promise = service.handleCron();

      fakeChild.emit('error', new Error('ENOENT'));

      await promise;

      const status = service.getStatus();
      expect(status.running).toBe(false);
      expect(status.lastRun).toMatchObject({
        trigger: 'cron',
        exitCode: null,
      });
    });
  });
});