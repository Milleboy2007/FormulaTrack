import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';

@Injectable()
export class UserService {

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>
  ){}

  async create(createUserDto: CreateUserDto) {
    try{
      return await this.userModel.create(createUserDto);
    }catch(e){
      if((e as any).code === 11000) throw new ConflictException('Cet email est déjà utilisé');
      throw e;
    }
  }

  async findAll() {
    const allUser = await this.userModel.find();

    if (allUser.length == 0) throw new NotFoundException("Aucun utilisateur trouver");

    return allUser;
  }

  async findOne(id: string): Promise<User> {
    if(!isValidObjectId(id)) throw new BadRequestException('ID invalide');

    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException(`Utilisateur non trouvé pour l'id ${id}`);
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    if (!isValidObjectId(id)) throw new BadRequestException('ID invalide');

    try{
      const updateUser = await this.userModel.findByIdAndUpdate(
        id,
        { $set: updateUserDto},
        { returnDocument: 'after'}
      ).exec()

      if(!updateUser) throw new NotFoundException(`Aucun user trouver pour l'id ${id}`);

      return updateUser;
    }catch(e){
      if((e as any).code === 11000) throw new ConflictException('Cet email est déjà utilisé');
      throw e;
    }
  }

  remove(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID invalide');
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('+passwordHash').exec();
  }
}
