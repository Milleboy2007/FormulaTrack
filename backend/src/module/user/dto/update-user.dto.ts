import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(CreateUserDto) {
      name: string;
      email: string;
      passwordHash: string;
      // A VOIR SWAGGER
      favoriteDriverKeys: string[];
      favoriteCircuitKeys: number[];
}
