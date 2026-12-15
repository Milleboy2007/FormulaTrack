import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class GrandPrixService {
  async findAll(year?: number) {
    // Remplace ceci par ton appel API / requête DB filtrée par `year` si fourni
    return {
      year: year ?? null,
      items: [],
    };
  }

  async findOne(meetingKey: number) {
    // Remplace ceci par la récupération du GP correspondant à `meetingKey`
    if (!meetingKey) {
      throw new NotFoundException(`Grand Prix ${meetingKey} introuvable`);
    }
    return { meetingKey };
  }

  async findSessions(meetingKey: number) {
    // Remplace ceci par la récupération des sessions associées à `meetingKey`
    return {
      meetingKey,
      sessions: [],
    };
  }

  async findResume(meetingKey: number) {
    // Remplace ceci par la récupération du résumé de course pour `meetingKey`
    return {
      meetingKey,
      resume: null,
    };
  }
}