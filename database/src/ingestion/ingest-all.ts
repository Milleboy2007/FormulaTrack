// FormulaTrack - Ingestion des données OpenF1 (saison 2025)
// Test : npx tsx src/ingestion/ingest-all.ts --only=laps
// Import : npx tsx src/ingestion/ingest-all.ts --only=laps --all --write
 
import 'reflect-metadata';
import mongoose from 'mongoose';
import databaseConnection from '../connect';
import { GrandPrixSchema } from '../schemas/grandprix.schema';
import { CircuitSchema } from '../schemas/circuit.schema';
import { SessionSchema } from '../schemas/session.schema';
import { DriverSchema } from '../schemas/driver.schema';
import process from 'process';

// Réutilisation des schémas de l'équipe (aucune modification nécessaire).
const GrandPrix = mongoose.models.GrandPrix || mongoose.model('GrandPrix', GrandPrixSchema);
const Circuit = mongoose.models.Circuit || mongoose.model('Circuit', CircuitSchema);
const Session = mongoose.models.Session || mongoose.model('Session', SessionSchema);
const Driver = mongoose.models.Driver || mongoose.model('Driver', DriverSchema);
 
type Donnee = Record<string, any>;
 
const options = process.argv.slice(2);
const annee = Number(options.find(x => x.startsWith('--year='))?.split('=')[1] || 2025);
const ecrire = options.includes('--write');
const tout = options.includes('--all');
const meetingChoisi = Number(options.find(x => x.startsWith('--meeting='))?.split('=')[1] || 0);
const seulement = options.find(x => x.startsWith('--only='))?.split('=')[1];
const categories = ['grandprix', 'circuits', 'sessions', 'pilotes', 'laps', 'stints', 'position', 'car_data'];
 
if (!Number.isInteger(annee) || annee < 2023) throw new Error('Année invalide');
if (seulement && !categories.includes(seulement)) throw new Error('Catégorie inconnue : ' + seulement);
 
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
 
async function demander(endpoint: string, params: Record<string, number>): Promise<Donnee[]> {
  const url = new URL(`https://api.openf1.org/v1/${endpoint}`);
  for (const [cle, valeur] of Object.entries(params)) url.searchParams.set(cle, String(valeur));
 
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const reponse = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status} (${endpoint})`);
      const donnees = await reponse.json();
      if (!Array.isArray(donnees)) throw new Error(`Réponse invalide : ${endpoint}`);
      return donnees;
    } catch (erreur) {
      if (essai === 4) throw erreur;
      console.log(`Nouvel essai pour ${endpoint} (${essai}/4)`);
      await pause(essai * 2000);
    }
  }
  return [];
}
 
// MongoDB : une même clé est insérée une seule fois.
async function sauverBronze(nom: string, lignes: Donnee[], cle: (ligne: Donnee) => string | null) {
  const uniques = new Map<string, Donnee>();
  for (const ligne of lignes) {
    const id = cle(ligne);
    if (id) uniques.set(id, ligne);
  }
 
  if (!ecrire || uniques.size === 0) return uniques.size;
 
  const collection = mongoose.connection.collection(`bronze_openf1_${nom}`);
  await collection.createIndex({ bronzeKey: 1 }, { unique: true });
  const valeurs = [...uniques.entries()];
 
  for (let i = 0; i < valeurs.length; i += 1000) {
    const lot = valeurs.slice(i, i + 1000);
    await collection.bulkWrite(lot.map(([bronzeKey, donnees]) => ({
      updateOne: {
        filter: { bronzeKey },
        update: { $setOnInsert: { bronzeKey, source: 'OpenF1', endpoint: nom, donnees, collectedAt: new Date() } },
        upsert: true,
      },
    })), { ordered: false });
  }
  return uniques.size;
}
 
async function sauverModele(modele: any, cle: string, lignes: Donnee[]) {
  if (!ecrire || lignes.length === 0) return;
  await modele.bulkWrite(lignes.map(ligne => ({
    updateOne: { filter: { [cle]: ligne[cle] }, update: { $set: ligne }, upsert: true },
  })));
}
 
function dateValide(texte: string): Date | null {
  const date = new Date(texte);
  return Number.isNaN(date.getTime()) ? null : date;
}
 
function minutesGMT(texte: string): number {
  const match = String(texte || '+00:00:00').match(/^([+-])(\d{2}):(\d{2})/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? -minutes : minutes;
}
 
async function importer() {
  const meetings = await demander('meetings', { year: annee });
  const choix = meetingChoisi ? meetings.filter(m => m.meeting_key === meetingChoisi) : (tout ? meetings : meetings.slice(0, 1));
  if (!choix.length) throw new Error('Aucun Grand Prix trouvé');
  console.log(`${choix.length} Grand Prix sélectionné(s) - ${ecrire ? 'écriture' : 'test sans écriture'}`);
 
  if (!seulement || seulement === 'grandprix' || seulement === 'circuits') {
    await sauverBronze('meetings', choix, m => m.meeting_key == null ? null : String(m.meeting_key));
  }
 
  if (!seulement || seulement === 'circuits') {
    const circuits = new Map<number, Donnee>();
    for (const m of choix) {
      if (m.circuit_key && m.circuit_short_name && m.location && m.country_name &&
        ['Permanent', 'Temporary - Street', 'Temporary - Road'].includes(m.circuit_type)) {
        circuits.set(m.circuit_key, {
          circuitKey: m.circuit_key, shortName: m.circuit_short_name,
          location: m.location, countryName: m.country_name,
          circuitType: m.circuit_type, pictureUrl: m.circuit_image || undefined,
        });
      }
    }
    await sauverModele(Circuit, 'circuitKey', [...circuits.values()]);
    console.log('Circuits :', circuits.size);
  }
 
  if (!seulement || seulement === 'grandprix') {
    const grandsPrix: Donnee[] = [];
    for (const m of choix) {
      const debut = dateValide(m.date_start);
      const fin = dateValide(m.date_end);
      if (!m.meeting_key || !m.circuit_key || !m.meeting_name || !debut || !fin) continue;
      grandsPrix.push({
        meetingKey: m.meeting_key, circuitKey: m.circuit_key, year: m.year,
        name: m.meeting_name, officialName: m.meeting_official_name,
        dateStart: debut, dateEnd: fin, gmtOffset: minutesGMT(m.gmt_offset),
        isCanceled: m.is_cancelled === true,
      });
    }
    await sauverModele(GrandPrix, 'meetingKey', grandsPrix);
    console.log('Grands Prix :', grandsPrix.length);
  }
 
  // Toutes les autres données utilisent les identifiants de session.
  if (seulement === 'grandprix' || seulement === 'circuits') return;
  const toutesSessions = await demander('sessions', { year: annee });
  const ids = new Set(choix.map(m => m.meeting_key));
  const sessions = toutesSessions.filter(s => ids.has(s.meeting_key));
 
  if (!seulement || seulement === 'sessions') {
    await sauverBronze('sessions', sessions, s => s.session_key == null ? null : String(s.session_key));
    const valides: Donnee[] = [];
    for (const s of sessions) {
      const debut = dateValide(s.date_start);
      const fin = dateValide(s.date_end);
      if (!s.session_key || !s.meeting_key || !s.circuit_key || !debut || !fin ||
        !['Practice', 'Qualifying', 'Sprint Qualifying', 'Sprint', 'Race'].includes(s.session_type)) continue;
      valides.push({
        sessionKey: s.session_key, meetingKey: s.meeting_key, circuitKey: s.circuit_key,
        year: s.year, name: s.session_name, sessionType: s.session_type,
        startDateTime: debut, endDateTime: fin, isCanceled: s.is_cancelled === true,
      });
    }
    await sauverModele(Session, 'sessionKey', valides);
    console.log('Sessions :', valides.length);
  }
 
  if (!seulement || seulement === 'pilotes') {
    const tousPilotes: Donnee[] = [];
    for (const meeting of choix) {
      const duMeeting = sessions.filter(s => s.meeting_key === meeting.meeting_key);
      const session = duMeeting.find(s => s.session_type === 'Race') || duMeeting[0];
      if (!session) continue;
      const pilotes = await demander('drivers', { session_key: session.session_key });
      tousPilotes.push(...pilotes);
      await pause(400);
    }
    await sauverBronze('drivers', tousPilotes, p =>
      p.session_key != null && p.driver_number != null ? `${p.session_key}-${p.driver_number}` : null);
 
    // Conserver les saisons précédentes du pilote dans les modèles de l'équipe.
    const pilotesUniques = new Map<string, Donnee>();
    for (const p of tousPilotes) {
      if (!p.full_name || !p.team_name || p.driver_number == null) continue;
      const cle = p.full_name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      pilotesUniques.set(cle, p);
    }
    if (ecrire) {
      for (const [driverKey, p] of pilotesUniques) {
        const ancien = await Driver.findOne({ driverKey }).lean() as Donnee | null;
        const saisons = Array.isArray(ancien?.seasons) ? [...ancien.seasons] : [];
        const nouvelle = { year: annee, teamName: p.team_name, teamColour: p.team_colour, number: p.driver_number };
        const index = saisons.findIndex(s => s.year === annee);
        if (index >= 0) saisons[index] = nouvelle;
        else saisons.push(nouvelle);
        await Driver.updateOne({ driverKey }, { $set: {
          driverKey, fullName: p.full_name, firstName: p.first_name,
          lastName: p.last_name, acronym: p.name_acronym,
          pictureUrl: p.headshot_url || undefined, seasons: saisons,
        } }, { upsert: true });
      }
    }
    console.log('Pilotes :', pilotesUniques.size);
  }
 
  const mesures = ['laps', 'stints', 'position', 'car_data'];
  const aImporter = seulement ? mesures.filter(nom => nom === seulement) : ['laps', 'stints', 'position'];
 
  for (const session of sessions) {
    for (const nom of aImporter) {
      if (nom === 'car_data') {
        // Téléchargement pilote par pilote, seulement pendant les courses.
        if (session.session_type !== 'Race') continue;
        const pilotes = await demander('drivers', { session_key: session.session_key });
        for (const numero of new Set(pilotes.map(p => p.driver_number))) {
          if (!Number.isInteger(numero)) continue;
          const lignes = await demander('car_data', { session_key: session.session_key, driver_number: numero });
          const total = await sauverBronze('car_data', lignes, l =>
            l.driver_number != null && l.date ? `${session.session_key}-${l.driver_number}-${l.date}` : null);
          console.log(`car_data : session ${session.session_key}, pilote ${numero} : ${total}`);
          await pause(400);
        }
      } else {
        const lignes = await demander(nom, { session_key: session.session_key });
        const champ = nom === 'laps' ? 'lap_number' : nom === 'stints' ? 'stint_number' : 'date';
        const total = await sauverBronze(nom, lignes, l =>
          l.driver_number != null && l[champ] != null ? `${session.session_key}-${l.driver_number}-${l[champ]}` : null);
        console.log(`${nom} : session ${session.session_key} : ${total}`);
        await pause(400);
      }
    }
  }
  console.log(ecrire ? 'Ingestion terminée.' : 'Test terminé. Aucune écriture MongoDB.');
}
 
async function main() {
  try {
    if (ecrire) await databaseConnection();
    await importer();
  } catch (erreur) {
    console.error('Erreur pendant l’ingestion :', erreur);
    process.exitCode = 1;
  } finally {
    if (ecrire) await mongoose.disconnect();
  }
}
 
main();