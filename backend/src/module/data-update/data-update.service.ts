import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { spawn } from 'child_process';
import { join } from 'path';

export interface IngestionRun {
  trigger: 'cron' | 'manuel';
  startedAt: Date;
  endedAt: Date;
  exitCode: number | null; 
}

@Injectable()
export class DataUpdateService {
    private readonly logger = new Logger(DataUpdateService.name);
    private running = false;
    private lastRun: IngestionRun | null = null;

    // tt les lundi 8h00 (secondes, minutes, heures, jour du mois, mois, jour de la semaine)
    @Cron('0 0 8 * * 1', { name: 'data-update-ingestion', timeZone: 'America/Toronto' })
    async handleCron() {
        if (this.running) {
            this.logger.warn('Ingestion déjà en cours, exécution planifiée ignorée');
            return;
        }
        await this.runIngestion('cron');
    }

    startManual() {
        if (this.running) {
            throw new ConflictException('Une ingestion est déjà en cours');
        }
        void this.runIngestion('manuel');
        return { message: 'Ingestion démarrée' };
    }

    getStatus() {
        return { running: this.running, lastRun: this.lastRun };
    }

    private runIngestion(trigger: 'cron' | 'manuel'): Promise<void> {
        this.running = true;
        const startedAt = new Date();
        const output: string[] = [];
        const python = process.env.PYTHON_BIN || 'python';
        this.logger.log(`Ingestion démarrée (${trigger})`);

        return new Promise<void>((resolve) => {
            let finished = false;
            const finish = (exitCode: number | null) => {
                if (finished) return;
                finished = true;
                this.running = false;
                this.lastRun = { trigger, startedAt, endedAt: new Date(), exitCode };
                this.logger.log(`Ingestion terminée (code ${exitCode})`);
                resolve();
            };

            const ingestion = spawn(python, ['-u', 'ingestion.py'], {
                cwd: join(process.cwd(), 'src', 'module', 'data-update', 'ingestion'),
            });

            ingestion.stdout.on('data', (data) => this.logger.log(`ingestion ${data}`));
            ingestion.stderr.on('data', (data) => this.logger.error(`ingestion ${data}`));
            ingestion.on('error', (err) => {
                this.logger.error(`impossible de lancer l'ingestion : ${err.message}`);
                finish(null)
            });
            ingestion.on('close', (code) => {
                this.logger.log(`ingestion terminée. code: ${code}`); 
                finish(code);
            });
        });
    }
}