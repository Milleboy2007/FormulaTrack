import { BadRequestException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserLap } from './schemas/user-lap.schema.js';
import { Circuit } from '../track/schemas/circuit.schema.js';
import { Lap } from '../lap/schemas/lap.schema.js';
import { Session } from '../session/schemas/session.schema.js';
import { CreateUserLapDto } from './dto/create-user-lap.dto.js';
import { CompareUserLapQueryDto } from './dto/compare-user-lap-query.dto.js';
import { UserLapQueryDto } from './dto/user-lap-query.dto.js';

@Injectable()
export class UserLapService {
  constructor(
    @InjectModel(UserLap.name) private readonly userLapModel: Model<UserLap>,
    @InjectModel(Circuit.name) private readonly circuitModel: Model<Circuit>,
    @InjectModel(Lap.name) private readonly lapModel: Model<Lap>,
    @InjectModel(Session.name) private readonly sessionModel: Model<Session>,
  ) {}

  async create(userId: string, dto: CreateUserLapDto) {
    const circuit = await this.circuitModel.findOne({ circuitKey: dto.circuitKey }).exec();
    if (!circuit) throw new NotFoundException(`Circuit #${dto.circuitKey} introuvable`);

    let finalLapTime = dto.lapTime;
    if (dto.sectors && dto.sectors.length === 3) finalLapTime = Number(dto.sectors.reduce((sum, s) => sum + s, 0).toFixed(3));

    if (finalLapTime === undefined || finalLapTime <= 0) throw new BadRequestException('Vous devez fournir soit lapTime, soit les 3 temps de secteurs.');

    // Vérifier s'il s'agit d'un nouveau record personnel sur ce circuit
    const currentBest = await this.userLapModel.findOne({
        userId,
        circuitKey: dto.circuitKey,
        isPersonalBest: true
      }).exec();

    const isNewRecord = !currentBest || finalLapTime < currentBest.lapTime;

    if (isNewRecord && currentBest) {
      await this.userLapModel.updateMany(
          { userId, circuitKey: dto.circuitKey },
          { $set: { isPersonalBest: false } }
        ).exec();
    }

    return this.userLapModel.create({
      userId,
      circuitKey: dto.circuitKey,
      lapTime: finalLapTime,
      sectors: dto.sectors,
      tyreCompound: dto.tyreCompound,
      notes: dto.notes,
      isPersonalBest: isNewRecord
    });
  }

  async findMyHistory(userId: string, {page=1, limit=10, circuitKey}: UserLapQueryDto) {
    const filter: Record<string, any> = {userId};
    if (circuitKey !== undefined) filter.circuitKey = circuitKey;

    const [data, total] = await Promise.all([
        this.userLapModel.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).exec(),
        this.userLapModel.countDocuments(filter).exec()
    ])

    return {data, total, page, limit};
  }

  async findMyBestByCircuit(userId: string, circuitKey: number) {
    const bestLap = await this.userLapModel.findOne({userId,circuitKey}).sort({ lapTime: 1 }).exec();

    if (!bestLap) throw new NotFoundException(`Aucun chrono enregistré pour votre compte sur le circuit #${circuitKey}`);

    return bestLap;
  }

  async remove(userId: string, lapId: string) {
    if (!Types.ObjectId.isValid(lapId)) throw new BadRequestException('Identifiant de tour invalide');

    const deleted = await this.userLapModel.findOneAndDelete({ _id: lapId, userId }).exec();

    if (!deleted) throw new NotFoundException('Chrono utilisateur introuvable');

    // Si on a supprimé le record personnel, promouvoir le prochain meilleur tour
    if (deleted.isPersonalBest) {
      const nextBest = await this.userLapModel.findOne({ userId, circuitKey: deleted.circuitKey }).sort({ lapTime: 1 }).exec();

      if (nextBest) {
        nextBest.isPersonalBest = true;
        await nextBest.save();
      }
    }
  }

  async compareWithF1Drivers( userId: string, circuitKey: number, query: CompareUserLapQueryDto) {
    const circuit = await this.circuitModel.findOne({ circuitKey }).exec();
    if (!circuit) throw new NotFoundException(`Circuit #${circuitKey} introuvable`);

    const userBest = await this.findMyBestByCircuit(userId, circuitKey);

    // Récupérer les sessions de ce circuit (filtrées par année si précisé)
    const sessionFilter: Record<string, any> = { circuitKey };
    if (query.year !== undefined) sessionFilter.year = query.year;

    const sessions = await this.sessionModel.find(sessionFilter).select('sessionKey year name sessionType').exec();

    const sessionKeys = sessions.map((s) => s.sessionKey);
    const sessionMap = new Map(sessions.map((s) => [s.sessionKey, s]));

    // Construire le filtre sur les tours F1 (gère le cas où circuitKey n'est pas rempli sur Lap)
    const lapFilter: Record<string, any> = {lapTime: { $gt: 0 }};

    if (query.year !== undefined) {
      lapFilter.sessionKey = { $in: sessionKeys };
    } else if (sessionKeys.length > 0) {
      lapFilter.$or = [{ circuitKey }, { sessionKey: { $in: sessionKeys } }];
    } else {
      lapFilter.circuitKey = circuitKey;
    }

    if (query.driverKey) lapFilter.driverKey = query.driverKey;

    // Agrégation MongoDB pour obtenir le meilleur tour de chaque pilote F1
    const f1BestLaps = await this.lapModel.aggregate([
        { $match: lapFilter },
        { $sort: { lapTime: 1 } },
        {
          $group: {
            _id: '$driverKey',
            driverKey: { $first: '$driverKey' },
            lapTime: { $first: '$lapTime' },
            sectors: { $first: '$sectors' },
            sessionKey: { $first: '$sessionKey' },
            lapNumber: { $first: '$lapNumber' },
            tyreCompound: { $first: '$tyreCompound' },
            topSpeed: { $first: '$topSpeed' },
            stSpeed: { $first: '$stSpeed' },
          },
        },
        { $sort: { lapTime: 1 } },
      ]).exec();

    const computeSectorDeltas = (userSectors?: number[],f1Sectors?: number[]) => {
      if ( !userSectors || userSectors.length !== 3 || !f1Sectors || f1Sectors.length !== 3) return null;
      return userSectors.map((uSec, idx) =>Number((uSec - f1Sectors[idx]).toFixed(3)));
    };

    const driversComparison = f1BestLaps.map((f1) => {
      const sessionInfo = sessionMap.get(f1.sessionKey);
      const deltaSeconds = Number((userBest.lapTime - f1.lapTime).toFixed(3));
      const deltaPercent = Number((((userBest.lapTime - f1.lapTime) / f1.lapTime) * 100).toFixed(2));

      return {
        driverKey: f1.driverKey,
        lapTime: f1.lapTime,
        sectors: f1.sectors ?? null,
        tyreCompound: f1.tyreCompound ?? null,
        year: sessionInfo?.year ?? null,
        sessionName: sessionInfo?.name ?? null,
        deltaSeconds, // positif = utilisateur plus lent que le pilote F1
        deltaPercent,
        sectorDeltas: computeSectorDeltas(userBest.sectors, f1.sectors),
      };
    });

    const fasterDriversCount = driversComparison.filter((d) => d.lapTime < userBest.lapTime).length;

    return {
      circuit: {
        circuitKey: circuit.circuitKey,
        shortName: circuit.shortName,
        location: circuit.location,
        countryName: circuit.countryName,
      },
      filters: {
        year: query.year ?? 'all',
        driverKey: query.driverKey ?? 'all',
      },
      userBestLap: {
        id: userBest._id,
        lapTime: userBest.lapTime,
        sectors: userBest.sectors ?? null,
        tyreCompound: userBest.tyreCompound ?? null,
        notes: userBest.notes ?? null,
        recordedAt: (userBest as any).createdAt,
      },
      virtualRank: fasterDriversCount + 1,
      totalComparedDrivers: driversComparison.length,
      referenceFastestF1: driversComparison[0] ?? null,
      comparison: driversComparison,
    };
  }
}