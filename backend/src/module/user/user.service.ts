import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';

@Injectable()
export class UserService {

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>
  ){}

  async create(createUserDto: CreateUserDto) {
    const newUser:Partial<User> = {
      id: randomUUID(),
      ...createUserDto
    }

    try{
      return await this.userModel.create(newUser);
    }catch(e){
      if((e as any).code === 11000) throw new ConflictException('');
      throw e;
    }
  }

  async findAll() {
    const allUser = await this.userModel.find();

    if (allUser.length == 0) throw new NotFoundException("Aucun utilisateur trouver");

    return allUser;
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById({id: id}).exec();

    if(!user) throw new NotFoundException(`Utilisateur non trouver pour l'id ${id}`);

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    try{
      const updateUser = await this.userModel.findOneAndUpdate(
        {id: id},
        { $set: updateUserDto},
        { returnDocument: 'after'}
      ).exec()

      if(!updateUser) throw new NotFoundException(`Aucun user trouver pour l'id ${id}`);

      return updateUser;
    }catch(e){
      if((e as any).code === 11000) throw new ConflictException('');
      throw e;
    }
  }

  remove(id: string) {
    return this.userModel.deleteOne({id: id}).exec();
  }

  async findByEmail(email: string): Promise<User>{
    const userFound = await this.userModel.findOne({email: email});

    if(!userFound) throw new NotFoundException(`Aucun user trouver avec l'addresse mail ${email}`);

    return userFound;
  }
}
