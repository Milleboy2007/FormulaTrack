import { Injectable } from '@nestjs/common';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';

@Injectable()
export class GrandPrixService {
  create(createGrandPrixDto: CreateGrandPrixDto) {
    return 'This action adds a new grandPrix';
  }

  findAll() {
    return `This action returns all grandPrix`;
  }

  findOne(id: number) {
    return `This action returns a #${id} grandPrix`;
  }

  update(id: number, updateGrandPrixDto: UpdateGrandPrixDto) {
    return `This action updates a #${id} grandPrix`;
  }

  remove(id: number) {
    return `This action removes a #${id} grandPrix`;
  }
}
