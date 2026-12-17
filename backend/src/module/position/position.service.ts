import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { Position } from './schemas/position.schema.js';
import { CreatePositionDto } from './dto/create-position.dto.js';
import { UpdatePositionDto } from './dto/update-position.dto.js';
import { PositionQueryDto } from './dto/position-query.dto.js';

@Injectable()
export class PositionService {
  constructor(
    @InjectModel(Position.name) private readonly positionModel: Model<Position>,
  ) {}

  async create(createPositionDto: CreatePositionDto) {
    try {
      return await this.positionModel.create(createPositionDto);
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async findAll({ page = 1, limit = 10, sessionKey, driverKey }: PositionQueryDto) {
    const filter: QueryFilter<Position> = {};
    if (sessionKey !== undefined) filter.sessionKey = sessionKey;
    if (driverKey) filter.driverKey = driverKey;

    const [data, total] = await Promise.all([
      this.positionModel.find(filter).sort({ date: 1, position: 1 }).skip((page - 1) * limit).limit(limit).exec(),
      this.positionModel.countDocuments(filter).exec()
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const position = await this.positionModel.findById(id).exec();
    if (!position) throw new NotFoundException('Position introuvable');
    return position;
  }

  async update(id: string, updatePositionDto: UpdatePositionDto) {
    try {
      const position = await this.positionModel.findByIdAndUpdate(id, updatePositionDto, { returnDocument: 'after', runValidators: true}).exec();
      if (!position) throw new NotFoundException('Position introuvable');
      return position;
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async remove(id: string) {
    const position = await this.positionModel.findByIdAndDelete(id).exec();
    if (!position) throw new NotFoundException('Position introuvable');
  }

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException('Cette position existe déjà pour ce pilote, cette session et cette date');
    }
    throw e;
  }
}