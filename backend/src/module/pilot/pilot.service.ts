import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreatePilotDto } from './dto/create-pilot.dto.js';
import { UpdatePilotDto } from './dto/update-pilot.dto.js';
import { Driver } from './schemas/driver.schema.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

@Injectable()
export class PilotService {
  constructor(
    @InjectModel(Driver.name) private readonly driverModel: Model<Driver>,
  ) {}

  async create(createPilotDto: CreatePilotDto) {
    try {
      return await this.driverModel.create(createPilotDto);
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Ce pilote existe déjà');
      }
      throw error;
    }
  }

  async findAll({page = 1, limit = 40}: PaginationQueryDto) {
    const [ data, total ] = await Promise.all([
      this.driverModel.find().skip((page - 1) * limit).limit(limit).exec(),
      this.driverModel.countDocuments().exec()
    ])

    return {data, total, page, limit};
  }

  async findOne(driverKey: string) {
    const driver = await this.driverModel.findOne({ driverKey }).exec();

    if (!driver) {
      throw new NotFoundException('Le pilote est introuvable');
    }

    return driver;
  }

  async update(driverKey: string, updatePilotDto: UpdatePilotDto) {
    const driver = await this.findOne(driverKey);

    Object.assign(driver, updatePilotDto);

    try {
      return await driver.save();
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Ce pilote existe déjà');
      }
      throw error;
    }
  }

  async remove(driverKey: string) {
    await this.findOne(driverKey);
    await this.driverModel.deleteOne({ driverKey }).exec();
  }
}