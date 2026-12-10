import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(CreateUserDto) {
      @ApiProperty({
            example: ''
      })
      favoriteDriverKeys: string[];
      @ApiProperty({
            example: ''
      })
      favoriteCircuitKeys: number[];
}
