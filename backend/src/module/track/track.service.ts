import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { Model } from 'mongoose';
import { Circuit } from './schemas/circuit.schema.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

@Injectable()
export class TrackService {
  constructor(
    @InjectModel(Circuit.name) private readonly circuitModel: Model<Circuit>,
  ) {}

  async findAll({ page, limit }: PaginationQueryDto) {
    const [data, total] = await Promise.all([
      this.circuitModel
        .find()
        .sort({ shortName: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.circuitModel.countDocuments().exec(),
    ]);
    return { data, total, page, limit };
  }

  async findOne(circuitKey: number) {
    const circuit = await this.circuitModel.findOne({ circuitKey }).exec();
    if (!circuit) throw new NotFoundException('Circuit introuvable');
    return circuit;
  }

  async create(createTrackDto: CreateTrackDto) {
    try {
      return await this.circuitModel.create(createTrackDto);
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async update(circuitKey: number, updateTrackDto: UpdateTrackDto) {
    const circuit = await this.circuitModel
      .findOneAndUpdate({ circuitKey }, updateTrackDto, { returnDocument: 'after', runValidators: true })
      .exec();
    if (!circuit) throw new NotFoundException('Circuit introuvable');
    return circuit;
  }

  async remove(circuitKey: number) {
    const circuit = await this.circuitModel.findOneAndDelete({ circuitKey }).exec();
    if (!circuit) throw new NotFoundException('Circuit introuvable');
  }

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException('Un circuit avec ce circuitKey existe déjà');
    }
    throw e;
  }
}
