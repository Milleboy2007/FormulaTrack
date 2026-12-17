import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { CreateLapDto } from './dto/create-lap.dto.js';
import { UpdateLapDto } from './dto/update-lap.dto.js';
import { LapQueryDto } from './dto/lap-query.dto.js';
import { Lap } from './schemas/lap.schema.js';

@Injectable()
export class LapService {
  constructor(@InjectModel(Lap.name) private readonly lapModel: Model<Lap>) {}

  async create(createLapDto: CreateLapDto) {
    try {
      return await this.lapModel.create(createLapDto);
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async findAll({ page, limit, sessionKey, driverKey }: LapQueryDto) {
    const filter: QueryFilter<Lap> = { sessionKey };
    if (driverKey) filter.driverKey = driverKey;

    const [data, total] = await Promise.all([
      this.lapModel
        .find(filter)
        .sort({ driverKey: 1, lapNumber: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.lapModel.countDocuments(filter).exec(),
    ]);
    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const lap = await this.lapModel.findById(id).exec();
    if (!lap) throw new NotFoundException('Tour introuvable');
    return lap;
  }

  async update(id: string, updateLapDto: UpdateLapDto) {
    try {
      const lap = await this.lapModel
        .findByIdAndUpdate(id, updateLapDto, {
          returnDocument: 'after',
          runValidators: true,
        })
        .exec();
      if (!lap) throw new NotFoundException('Tour introuvable');
      return lap;
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async remove(id: string) {
    const lap = await this.lapModel.findByIdAndDelete(id).exec();
    if (!lap) throw new NotFoundException('Tour introuvable');
  }

  async findBySession(sessionKey: number, driverKey?: string) {
    const filter: QueryFilter<Lap> = { sessionKey };
    if (driverKey) filter.driverKey = driverKey;
    return this.lapModel
      .find(filter)
      .sort({ driverKey: 1, lapNumber: 1 })
      .exec();
  }

  async findOneBySessionDriverLap(
    sessionKey: number,
    driverKey: string,
    lapNumber: number,
  ) {
    const lap = await this.lapModel
      .findOne({ sessionKey, driverKey, lapNumber })
      .exec();
    if (!lap)
      throw new NotFoundException(
        `Tour #${lapNumber} introuvable pour le pilote ${driverKey} dans la session #${sessionKey}`,
      );
    return lap;
  }

  async compareDrivers(
    sessionKey: number,
    pilote1?: string,
    pilote2?: string,
    lapNumber?: number,
  ) {
    if (!pilote1 || !pilote2) {
      return {
        sessionKey,
        message: 'Veuillez fournir les paramètres pilote1 et pilote2',
      };
    }

    const buildDriverStats = async (driverKey: string) => {
      if (lapNumber !== undefined) {
        const lap = await this.lapModel
          .findOne({ sessionKey, driverKey, lapNumber })
          .exec();
        return { driverKey, mode: 'single_lap', lap: lap ?? null };
      }

      const laps = await this.lapModel
        .find({ sessionKey, driverKey })
        .sort({ lapNumber: 1 })
        .exec();

      const validLaps = laps.filter((l) => l.lapTime != null && l.lapTime > 0);
      const bestLap =
        validLaps.length > 0
          ? validLaps.reduce((best, curr) =>
              curr.lapTime! < best.lapTime! ? curr : best,
            )
          : null;

      const avgLapTime =
        validLaps.length > 0
          ? Number(
              (
                validLaps.reduce((sum, l) => sum + l.lapTime!, 0) /
                validLaps.length
              ).toFixed(3),
            )
          : null;

      const maxSpeed = laps.reduce(
        (max, l) => Math.max(max, l.topSpeed ?? l.stSpeed ?? 0),
        0,
      );

      return {
        driverKey,
        mode: 'session_summary',
        totalLaps: laps.length,
        bestLapTime: bestLap?.lapTime ?? null,
        bestLapNumber: bestLap?.lapNumber ?? null,
        avgLapTime,
        maxSpeed: maxSpeed > 0 ? maxSpeed : null,
        laps,
      };
    };

    const [driver1, driver2] = await Promise.all([
      buildDriverStats(pilote1),
      buildDriverStats(pilote2),
    ]);

    return { sessionKey, driver1, driver2 };
  }

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException(
        'Ce tour existe déjà pour ce pilote dans cette session',
      );
    }
    throw e;
  }
}
