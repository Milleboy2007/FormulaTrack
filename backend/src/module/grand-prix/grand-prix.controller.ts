import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { GrandPrixService } from './grand-prix.service.js';
import { CreateGrandPrixDto } from './dto/create-grand-prix.dto.js';
import { UpdateGrandPrixDto } from './dto/update-grand-prix.dto.js';

@Controller('grand-prix')
export class GrandPrixController {
  constructor(private readonly grandPrixService: GrandPrixService) {}

  @Post()
  create(@Body() createGrandPrixDto: CreateGrandPrixDto) {
    return this.grandPrixService.create(createGrandPrixDto);
  }

  @Get()
  findAll() {
    return this.grandPrixService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.grandPrixService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGrandPrixDto: UpdateGrandPrixDto) {
    return this.grandPrixService.update(+id, updateGrandPrixDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.grandPrixService.remove(+id);
  }
}
