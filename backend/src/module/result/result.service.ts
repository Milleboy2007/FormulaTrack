import {BadRequestException, ConflictException, forwardRef, Inject, Injectable, NotFoundException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Result } from './entities/result.schema.js';
import { CreateResultDto } from './dto/create-result.dto.js';
import { UpdateResultDto } from './dto/update-result.dto.js';
import { SessionService } from '../session/session.service.js';

@Injectable()
export class ResultService {
  constructor(
    @InjectModel(Result.name) private readonly resultModel: Model<Result>,
    private readonly sessionService: SessionService
  ) {}

  async create(sessionKey: number, createResultDto: CreateResultDto) {
    const session = await this.sessionService.findOne(sessionKey);

    if (createResultDto.qualifyingTimes?.length && !session.sessionType.includes('Qualifying')) throw new BadRequestException(`qualifyingTimes n'est valide que pour une qualification (session actuelle : ${session.sessionType})`);

    try {
      return await this.resultModel.create({
        ...createResultDto,
        sessionKey,
        meetingKey: createResultDto.meetingKey ?? session.meetingKey
      });
    } catch (e: any) {
      if (e.code === 11000) throw new ConflictException(`Un résultat existe déjà pour ${createResultDto.driverKey} dans la session #${sessionKey}`);
      throw e;
    }
  }

  async findAllBySession(sessionKey: number) {
    await this.sessionService.findOne(sessionKey);

    const results = await this.resultModel.find({ sessionKey }).exec();

    // Trie les positions 1..20 en premier et place les position null (DNF/DNS/DSQ) à la fin
    return results.sort((a, b) => {
      if (a.position == null && b.position == null) return 0;
      if (a.position == null) return 1;
      if (b.position == null) return -1;
      return a.position - b.position;
    });
  }

  async findOne(sessionKey: number, driverKey: string) {
    const result = await this.resultModel.findOne({ sessionKey, driverKey }).exec();

    if (!result) throw new NotFoundException(`Résultat introuvable pour ${driverKey} dans la session #${sessionKey}`);

    return result;
  }

  async update( sessionKey: number, driverKey: string, updateResultDto: UpdateResultDto) {
    const updated = await this.resultModel.findOneAndUpdate(
                                            { sessionKey, driverKey },
                                            { $set: updateResultDto },
                                            { new: true }).exec();

    if (!updated) throw new NotFoundException(`Résultat introuvable pour ${driverKey} dans la session #${sessionKey}`);

    return updated;
  }

  async remove(sessionKey: number, driverKey: string) {
    const deleted = await this.resultModel.findOneAndDelete({ sessionKey, driverKey }).exec();

    if (!deleted) throw new NotFoundException(`Résultat introuvable pour ${driverKey} dans la session #${sessionKey}`);

    return deleted;
  }
}