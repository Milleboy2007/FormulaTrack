<<<<<<< HEAD
<<<<<<< HEAD
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class GrandPrixService {
  async findAll(year?: number) {
    // Remplace ceci par ton appel API / requête DB filtrée par `year` si fourni
    return {
      year: year ?? null,
      items: [],
    };
  }

  async findOne(meetingKey: number) {
    // Remplace ceci par la récupération du GP correspondant à `meetingKey`
    if (!meetingKey) {
      throw new NotFoundException(`Grand Prix ${meetingKey} introuvable`);
    }
    return { meetingKey };
  }

  async findSessions(meetingKey: number) {
    // Remplace ceci par la récupération des sessions associées à `meetingKey`
    return {
      meetingKey,
      sessions: [],
    };
  }

  async findResume(meetingKey: number) {
    // Remplace ceci par la récupération du résumé de course pour `meetingKey`
    return {
      meetingKey,
      resume: null,
    };
  }
}
=======
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';
import { GrandPrixQueryDto } from './dto/grand-prix-query.dto.js';
import { GrandPrix } from './schemas/grand-prix.schema.js';

@Injectable()
export class GrandPrixService {
  constructor(@InjectModel(GrandPrix.name) private readonly grandPrixModel: Model<GrandPrix>) {}

  async findAll({ page, limit, year, circuitKey }: GrandPrixQueryDto) {
    const filter: QueryFilter<GrandPrix> = {};
    if (year) filter.year = year;
    if (circuitKey) filter.circuitKey = circuitKey;

    const [data, total] = await Promise.all([
      this.grandPrixModel
        .find(filter)
        .sort({ dateStart: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.grandPrixModel.countDocuments(filter).exec(),
    ]);
    return { data, total, page, limit };
  }

  async findOne(meetingKey: number) {
    const grandPrix = await this.grandPrixModel.findOne({ meetingKey }).exec();
    if (!grandPrix) throw new NotFoundException('Grand Prix introuvable');
    return grandPrix;
  }

  async create(createGrandPrixDto: CreateGrandPrixDto) {
    try {
      return await this.grandPrixModel.create(createGrandPrixDto);
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async update(meetingKey: number, updateGrandPrixDto: UpdateGrandPrixDto) {
    const grandPrix = await this.grandPrixModel
      .findOneAndUpdate({ meetingKey }, updateGrandPrixDto, { returnDocument: 'after', runValidators: true })
      .exec();
    if (!grandPrix) throw new NotFoundException('Grand Prix introuvable');
    return grandPrix;
  }

  async remove(meetingKey: number) {
    const grandPrix = await this.grandPrixModel.findOneAndDelete({ meetingKey }).exec();
    if (!grandPrix) throw new NotFoundException('Grand Prix introuvable');
  }

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException('Un Grand Prix avec ce meetingKey existe déjà');
    }
    throw e;
  }
}
<<<<<<< HEAD
>>>>>>> 98f7cd3040d5051dfeb8fc74e490f63a4bc2c755
=======
>>>>>>> ca62df13f94e0eae11cbdcaf5ad8117fbaf4b17b
