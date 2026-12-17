import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
      @ApiProperty({
            example: ['max-verstappen'],
            type: [String],
            required: false,
      })
      @IsOptional()
      @IsArray()
      @IsString({ each: true })
      favoriteDriverKeys?: string[];
      @ApiProperty({
            example: [61],
            type: [Number],
            required: false,
      })
      @IsArray()
      @IsNumber({}, { each: true })
      @IsOptional()
      favoriteCircuitKeys?: number[];
}
