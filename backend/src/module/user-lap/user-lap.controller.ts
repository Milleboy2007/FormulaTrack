import {Body,Controller,Delete,Get,HttpCode,HttpStatus,Param,ParseIntPipe,Post,Query,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiOperation,ApiQuery,ApiTags} from '@nestjs/swagger';
import { UserLapService } from './user-lap.service.js';
import { CreateUserLapDto } from './dto/create-user-lap.dto.js';
import { CompareUserLapQueryDto } from './dto/compare-user-lap-query.dto.js';
import { AuthGuard } from '../../guard/auth.guard.js';
import { CurrentUser } from '../user/decorators/current-user.dto.js';
import { query } from 'winston';
import { UserLapQueryDto } from './dto/user-lap-query.dto.js';

@ApiTags('User Laps & Comparaison')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller({ path: 'user-laps', version: '1' })
export class UserLapController {
  constructor(private readonly userLapService: UserLapService) {}

  @ApiOperation({summary: 'Enregistrer un nouveau temps au tour (secteurs ou temps total)',})
  @Post()
  create(@CurrentUser('sub') userId: string,@Body() createUserLapDto: CreateUserLapDto) {
    return this.userLapService.create(userId, createUserLapDto);
  }

  @ApiOperation({summary: "Consulter l'historique de mes temps enregistrés"})
  @ApiQuery({ name: 'circuitKey', required: false, type: Number })
  @Get('me')
  findMyHistory(@CurrentUser('sub') userId: string, @Query() query: UserLapQueryDto) {
    return this.userLapService.findMyHistory( userId, query);
  }

  @ApiOperation({summary: 'Obtenir mon meilleur temps personnel sur un circuit'})
  @Get('me/circuits/:circuitKey/best')
  findMyBest( @CurrentUser('sub') userId: string, @Param('circuitKey', ParseIntPipe) circuitKey: number) {
    return this.userLapService.findMyBestByCircuit(userId, circuitKey);
  }

  @ApiOperation({summary: 'Comparer mon meilleur temps sur ce circuit avec les pilotes F1 (filtrable par année ou pilote)'})
  @Get('me/circuits/:circuitKey/comparaison')
  compareWithF1( @CurrentUser('sub') userId: string, @Param('circuitKey', ParseIntPipe) circuitKey: number, @Query() query: CompareUserLapQueryDto) {
    return this.userLapService.compareWithF1Drivers(userId, circuitKey, query);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un de mes chronos de mon historique' })
  @Delete(':id')
  remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.userLapService.remove(userId, id);
  }
}