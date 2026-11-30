import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { Pilot } from './schemas/pilot.entity.js';

@Injectable()
export class PilotService {
  constructor(
    @InjectModel(Pilot.name) private readonly pilotModel: Model<Pilot>
  ){}
  async create(createPilotDto: CreatePilotDto) {
    return await this.pilotModel.create(createPilotDto);
  }

  async findAll() {
    return await this.pilotModel.find().exec();
  }

  async findOne(id: number) {
    const pilot = await this.pilotModel.findById(id).exec();

    if(!pilot) throw new NotFoundException('Le pilote est introuvable');
    
    return pilot;
  }

  async update(id: number, updatePilotDto: UpdatePilotDto) {
    const pilot = await this.findOne(id);

    Object.assign(pilot, updatePilotDto);

    return await pilot.save();
  }

  async remove(id: number) {
    const pilot = await this.findOne(id);
    
    return this.pilotModel.deleteOne(pilot); 
  }
}
