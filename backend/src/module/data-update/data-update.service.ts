import { Injectable } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class DataUpdateService {
    @Cron('0 0 8 * * 1', { timeZone: 'America/Toronto' }) //sec,min,heures,jr du mois,mois,jr de la semaine (0 = dimanceh), donc lundi 8:00h
    runIngestion(){
        const ingestion = spawn('python', ['ingestion.py'], {
            cwd: './ingestion',
        });

        ingestion.stdout.on(
            'data', (data) => console.log(`ingestion ${data}`)
        )
        ingestion.stderr.on(
            'data', (data) => console.error(`ingestion ${data}`)
        )
        ingestion.on(
            'close', (code) => {console.log(`ingestion terminée. code: ${code}`)}
        )
    }
}
