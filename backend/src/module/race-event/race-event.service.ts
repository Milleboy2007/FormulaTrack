import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { RaceEventQueryDto } from './dto/race-event-query.dto.js';
import { RaceEvent } from './schemas/race-event.schema.js';
import { CreateRaceEventDto } from './dto/create-race-event.dto.js';
import { UpdateRaceEventDto } from './dto/update-race-event.dto.js';

@Injectable()
export class RaceEventService {
  constructor(
    @InjectModel(RaceEvent.name)
    private readonly raceEventModel: Model<RaceEvent>,
  ) {}

  async findAll({
    page,
    limit,
    sessionKey,
    type,
    driverKey,
  }: RaceEventQueryDto) {
    const filter: QueryFilter<RaceEvent> = { sessionKey };
    if (type) filter.type = type;
    if (driverKey) filter.driverKey = driverKey;

    const [data, total] = await Promise.all([
      this.raceEventModel
        .find(filter)
        .sort({ date: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.raceEventModel.countDocuments(filter).exec(),
    ]);
    return { data, total, page, limit };
  }

  async findOne(eventKey: string) {
    const event = await this.raceEventModel.findOne({ eventKey }).exec();
    if (!event) throw new NotFoundException('Événement introuvable');
    return event;
  }

  async create(createRaceEventDto: CreateRaceEventDto) {
    try {
      return await this.raceEventModel.create(createRaceEventDto);
    } catch (e) {
      this.handleDuplicate(e);
    }
  }

  async update(eventKey: string, updateRaceEventDto: UpdateRaceEventDto) {
    const event = await this.raceEventModel
      .findOneAndUpdate({ eventKey }, updateRaceEventDto, {
        returnDocument: 'after',
        runValidators: true,
      })
      .exec();
    if (!event) throw new NotFoundException('Événement introuvable');
    return event;
  }

  async remove(eventKey: string) {
    const event = await this.raceEventModel
      .findOneAndDelete({ eventKey })
      .exec();
    if (!event) throw new NotFoundException('Événement introuvable');
  }

  private handleDuplicate(e: unknown): never {
    if ((e as { code?: number }).code === 11000) {
      throw new ConflictException('Un événement avec cet eventKey existe déjà');
    }
    throw e;
  }
}
