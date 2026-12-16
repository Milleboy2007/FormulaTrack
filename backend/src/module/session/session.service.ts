import { Injectable, NotFoundException, ConflictException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { Session } from './schemas/session.schema.js';
import { RaceEventType } from '../../enums/race-event-type.enum.js';
import { GoldCourse, GoldCourseDocument } from './schemas/gold-course.schema.js';
import { GoldCourseResponseDto } from './dto/gold-course-response.dto.js';

@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name) private readonly sessionModel: Model<Session>,
    @InjectModel(GoldCourse.name) private readonly goldCourseModel: Model<GoldCourseDocument>,
  ) {}

  async create(createSessionDto: CreateSessionDto) {
    try {
      return await this.sessionModel.create(createSessionDto);
    } catch (e: any) {
      if (e.code === 11000) throw new ConflictException(`Une session avec la clé #${createSessionDto.sessionKey} existe déjà`);
      throw e;
    }
  }

  async findAll(circuitKey?: number, type?: string) {
    const filter: Record<string, any> = {};
    if (circuitKey !== undefined) filter.circuitKey = circuitKey;
    if (type) filter.sessionType = type;

    return this.sessionModel.find(filter).sort({ startDateTime: 1 }).exec();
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

  getSessionLap(sessionKey: number, driverKey?: string) {

  }

  getOneLap(sessionKey: number, driverKey: string, lapNumber: number) {

  }

  getLapTelemetryForOneDriver( sessionKey: number, driverKey: string, lapNumber: number) {

  }

  getRaceEvent( sessionKey: number, type?: RaceEventType, driverKey?: string) {

  }

  getRaceSummary(sessionKey: number) {

  }

  getCornerStats( sessionKey: number, cornerNumber: number, cleanOnly?: boolean) {

  }

  getComparisonOfTwoDriver( sessionKey: number, pilote1?: string, pilote2?: string, lap?: number) {

  }
}