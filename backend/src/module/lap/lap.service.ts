import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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

  findAll(query: LapQueryDto) {
    const filter: QueryFilter<Lap> = { sessionKey: query.sessionKey };
    if (query.driverKey) filter.driverKey = query.driverKey;
    return this.lapModel.find(filter).sort({ driverKey: 1, lapNumber: 1 }).exec();
  }

  async findOne(id: string) {
    const lap = await this.lapModel.findById(id).exec();
    if (!lap) throw new NotFoundException('Tour introuvable');
    return lap;
  }

  async update(id: string, updateLapDto: UpdateLapDto) {
    try {
      const lap = await this.lapModel
        .findByIdAndUpdate(id, updateLapDto, { returnDocument: 'after', runValidators: true })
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

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException('Ce tour existe déjà pour ce pilote dans cette session');
    }
    throw e;
  }
}
