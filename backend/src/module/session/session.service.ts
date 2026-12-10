import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { Session } from './entities/session.schema.js';
import { InjectModel, Model } from '@nestjs/mongoose';

@Injectable()
export class SessionService {

  constructor(
    @InjectModel(Session.name) private readonly sessionModel: Model<Session>
  ){}

  async create(createSessionDto: CreateSessionDto) {
    try{
      return await this.sessionModel.create(createSessionDto);
    }catch(e){
      throw e;
    }
  }

  async findAll() {
    const allSession = await this.sessionModel.find();

    if(allSession.length == 0) throw new NotFoundException("Aucune session trouver");

    return allSession;
  }

  async findOne(sessionKey: number) {
    const session = await this.sessionModel.findOne({sessionKey}).exec();

    if(!session) throw new NotFoundException(`Aucune #${sessionKey} introuvable`);

    return session;
  }

  async update(sessionKey: number, updateSessionDto: UpdateSessionDto) {
    try{
      const updateSession = await this.sessionModel.findOneAndUpdate(
        {sessionKey},
        {$set: updateSessionDto},
        {returnDocument: 'after'}
      ).exec()

      if(!updateSessionDto) throw new NotFoundException(`Aucune session trouver pour la key ${sessionKey}`)

        return updateSession;
    }catch(e){
      throw e;
    }
  }

  remove(sessionKey: number) {
    const deleted = this.sessionModel.findOneAndDelete({sessionKey}).exec();

    if(!deleted) throw new NotFoundException(`Session #${sessionKey} introuvable`);

    return deleted;
  }

  getResultBysessionKey(sessionKey: number){

  }

  getResultForDriverBysessionKey(sessionKeySession: number, driverKey: number){

  }

  getSessionLap(sessionKey: number){

  }

  getLapTelemetryForOneDriver(sessionKeySession: number, driverKey: number, lapNumber: number){

  }

  getRaceEvent(sessionKey: number){

  }

  getRaceSummary(sessionKey: number){

  }

  getComparisonOfTwoDriver(sessionKey: number){

  }
}
