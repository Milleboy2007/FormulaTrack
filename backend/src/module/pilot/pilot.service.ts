import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { Pilot } from './schemas/pilot.schema.js';

@Injectable()
export class PilotService {
  constructor(
    @InjectModel(Pilot.name) private readonly pilotModel: Model<Pilot>,
  ) {}

  async create(createPilotDto: CreatePilotDto) {
    try {
      return await this.pilotModel.create(createPilotDto);
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Ce pilote existe déjà');
      }
      throw error;
    }
  }

  async findAll() {
    return await this.pilotModel.find().exec();
  }

  async findOne(driverKey: string) {
    const pilot = await this.pilotModel.findOne({ driverKey }).exec();

    if (!pilot) {
      throw new NotFoundException('Le pilote est introuvable');
    }

    return pilot;
  }

  async update(driverKey: string, updatePilotDto: UpdatePilotDto) {
    const pilot = await this.findOne(driverKey);

    Object.assign(pilot, updatePilotDto);

    try {
      return await pilot.save();
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Ce pilote existe déjà');
      }
      throw error;
    }
  }

  async remove(driverKey: string) {
    await this.findOne(driverKey);
    await this.pilotModel.deleteOne({ driverKey }).exec();
  }
}