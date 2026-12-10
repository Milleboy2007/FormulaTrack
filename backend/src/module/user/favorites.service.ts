import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { User } from './entities/user.schema.js';

const FAVORITE_FIELDS = 'favoriteDriverKeys favoriteCircuitKeys favoriteSessionKeys';

@Injectable()
export class FavoritesService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  async findAll(userId: string) {
    const user = await this.userModel.findById(userId).select(FAVORITE_FIELDS).exec();
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return this.toResponse(user);
  }

  addDriver(userId: string, driverKey: string) {
    return this.update(userId, { $addToSet: { favoriteDriverKeys: driverKey } });
  }

  removeDriver(userId: string, driverKey: string) {
    return this.update(userId, { $pull: { favoriteDriverKeys: driverKey } });
  }

  addCircuit(userId: string, circuitKey: number) {
    return this.update(userId, { $addToSet: { favoriteCircuitKeys: circuitKey } });
  }

  removeCircuit(userId: string, circuitKey: number) {
    return this.update(userId, { $pull: { favoriteCircuitKeys: circuitKey } });
  }

    addRace(userId: string, sessionKey: number) {
    return this.update(userId, { $addToSet: { favoriteSessionKeys: sessionKey } });
  }

  removeRace(userId: string, sessionKey: number) {
    return this.update(userId, { $pull: { favoriteSessionKeys: sessionKey } });
  }



  private async update(userId: string, operation: UpdateQuery<User>) {
    const user = await this.userModel
      .findByIdAndUpdate(userId, operation, { returnDocument: 'after' })
      .select(FAVORITE_FIELDS)
      .exec();
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return this.toResponse(user);
  }

  private toResponse(user: User) {
    return {
      pilotes: user.favoriteDriverKeys,
      circuits: user.favoriteCircuitKeys,
      courses: user.favoriteSessionKeys,
    };
  }
}