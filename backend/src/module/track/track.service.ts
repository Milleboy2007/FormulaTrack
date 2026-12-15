import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Circuit } from './schemas/circuit.schema.js';

@Injectable()
export class TrackService {
  constructor(@InjectModel(Circuit.name) private readonly circuitModel: Model<Circuit>) {}

  findAll() {
    return this.circuitModel.find().sort({ shortName: 1 }).exec();
  }
}
