import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { AdminGuard } from '../../guard/admin.guard.js';
import { CurrentUser } from './decorators/current-user.dto.js';
import { User } from './entities/user.schema.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AdminGuard)
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch('me')
  updateSelf(@CurrentUser() user: JwtPayload, @Body() updateUserDto: UpdateUserDto){
    return this.userService.update(user.sub, updateUserDto);
  }
  
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }


  @Delete('me')
  removeSelf(@CurrentUser() user: JwtPayload){
    return this.userService.remove(user.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }

}
