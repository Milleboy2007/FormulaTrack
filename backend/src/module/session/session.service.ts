import { Injectable, NotFoundException, ConflictException, forwardRef, Inject} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { Session } from './schemas/session.schema.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { GoldCourse, GoldCourseDocument } from './schemas/gold-course.schema.js';
import { GoldCourseResponseDto } from './dto/gold-course-response.dto.js';
import { LapService } from '../lap/lap.service.js';
import { RaceEventService } from '../race-event/race-event.service.js';
import { Result } from '../result/entities/result.schema.js';
import { SessionQueryDto } from './dto/session-query.dto.js';

@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name) private readonly sessionModel: Model<Session>,
    @InjectModel(GoldCourse.name) private readonly goldCourseModel: Model<GoldCourseDocument>,
    @InjectModel(Result.name) private readonly resultModel: Model<Result>,
    private readonly lapService: LapService,
    private readonly raceEventService: RaceEventService,
  ) {}

  async create(createSessionDto: CreateSessionDto) {
    try {
      return await this.sessionModel.create(createSessionDto);
    } catch (e: any) {
      if (e.code === 11000) throw new ConflictException(`Une session avec la clé #${createSessionDto.sessionKey} existe déjà`);
      throw e;
    }
  }

  async findAll({page=1, limit=10, circuitKey, type}: SessionQueryDto) {
    const filter: Record<string, any> = {};
    if (circuitKey !== undefined) filter.circuitKey = circuitKey;
    if (type) filter.sessionType = type;

    const [data, total] = await Promise.all([
      this.sessionModel.find(filter).sort({ startDateTime: 1 }).skip((page-1)*limit).limit(limit).exec(),
      this.sessionModel.countDocuments(filter).exec()
    ])

    return {data, total, page, limit};
  }

  async findOne(sessionKey: number) {
    const session = await this.sessionModel.findOne({ sessionKey }).exec();

    if (!session) throw new NotFoundException(`Session #${sessionKey} introuvable`);

    return session;
  }

  async update(sessionKey: number, updateSessionDto: UpdateSessionDto) {
    const updatedSession = await this.sessionModel.findOneAndUpdate(
                                                    { sessionKey },
                                                    { $set: updateSessionDto },
                                                    { new: true }
                                                  ).exec();

    if (!updatedSession) throw new NotFoundException(`Aucune session trouvée pour la clé #${sessionKey}`);

    return updatedSession;
  }

  async remove(sessionKey: number) {
    const deleted = await this.sessionModel.findOneAndDelete({ sessionKey }).exec();

    if (!deleted) throw new NotFoundException(`Session #${sessionKey} introuvable`);

    return deleted;
  }

  async getGold(sessionKey: number): Promise<GoldCourseResponseDto> {
    const gold = await this.goldCourseModel.findOne({ sessionKey }).lean<GoldCourseResponseDto>().exec();

    if (!gold) throw new NotFoundException(`Données Gold introuvables pour la session ${sessionKey}`);
    
    return gold;
  }

  async getSessionLap(sessionKey: number, driverKey?: string, page=1, limit=10) {
    await this.findOne(sessionKey);
    return this.lapService.findAll({page, limit, sessionKey, driverKey});
  }

  async getOneLap(sessionKey: number, driverKey: string, lapNumber: number) {
    await this.findOne(sessionKey);
    return this.lapService.findOneBySessionDriverLap(sessionKey, driverKey, lapNumber);
  }

  async getRaceEvent( sessionKey: number, type?: RaceEventType, driverKey?: string, page=1, limit=50) {
    await this.findOne(sessionKey);
    return this.raceEventService.findAll({page, limit, sessionKey, type, driverKey});
  }

  async getRaceSummary(sessionKey: number) {
    const session = await this.findOne(sessionKey);

    const [results, laps, eventsResponse] = await Promise.all([
      this.resultModel.find({sessionKey}).exec(),
      this.lapService.findBySession(sessionKey),
      this.raceEventService.findAll({ page: 1, limit: 500, sessionKey }),
    ]);

    const podium = results.slice(0, 3);
    const dnfs = results.filter((r) => r.dnf || r.dns || r.dsq);

    const validLaps = laps.filter((l) => l.lapTime != null && l.lapTime > 0);
    const fastestLap = validLaps.length > 0 ? validLaps.reduce((best, curr) => curr.lapTime! < best.lapTime! ? curr : best): null;

    const events = eventsResponse.data;
    const pitStopsCount = events.filter((e) => e.type === 'Pit').length;
    const raceControlEvents = events.filter((e) => e.type === 'RaceControl');

    return {
      session,
      podium,
      totalDrivers: results.length,
      retirementsCount: dnfs.length,
      fastestLap: fastestLap ? {
            driverKey: fastestLap.driverKey,
            lapNumber: fastestLap.lapNumber,
            lapTime: fastestLap.lapTime,
            tyreCompound: fastestLap.tyreCompound ?? null
          }: null,
      pitStopsCount,
      raceControlCount: raceControlEvents.length,
    };
  }

  async getComparisonOfTwoDriver( sessionKey: number, pilote1?: string, pilote2?: string, lap?: number) {
    await this.findOne(sessionKey);
    return this.lapService.compareDrivers(sessionKey, pilote1, pilote2, lap);
  }
}