/**
 * FormulaTrack - Étape 1 : récupérer les Grands Prix, circuits, sessions et pilotes.
 * Pour tester : npx tsx src/ingestion/ingest-all.ts
 * Pour écrire : npx tsx src/ingestion/ingest-all.ts --write
 * Pour une saison complète : ajouter --all
 */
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

// Réponses OpenF1 : les champs sont contrôlés avant insertion.
type Ligne = Record<string, any>;
type Ressource = 'grandprix' | 'circuits' | 'sessions' | 'pilotes';
const categories: Ressource[] = ['grandprix', 'circuits', 'sessions', 'pilotes'];
const args = process.argv.slice(2);
const annee = Number(args.find(a => a.startsWith('--year='))?.split('=')[1] ?? '2025');
const ecrire = args.includes('--write');
const toutes = args.includes('--all');
const numeroGrandPrix = Number(args.find(a => a.startsWith('--meeting='))?.split('=')[1] ?? '0');
const seulement = args.find(a => a.startsWith('--only='))?.split('=')[1] as Ressource | undefined;

if (!Number.isInteger(annee) || annee < 2023 || annee > 2100) throw new Error('Année invalide (2023 ou plus).');
if (seulement && !categories.includes(seulement)) throw new Error('Option --only inconnue.');

const dormir = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 1. Appeler l'API OpenF1 et réessayer en cas de surcharge temporaire.
async function recuperer(endpoint: string, params: Record<string, string | number>): Promise<Ligne[]> {
  const url = new URL(`https://api.openf1.org/v1/${endpoint}`);
  Object.entries(params).forEach(([cle, valeur]) => url.searchParams.set(cle, String(valeur)));
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const reponse = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if ((reponse.status === 429 || reponse.status >= 500) && essai < 4) {
        await dormir(essai * 1500);
        continue;
      }
      if (!reponse.ok) throw new Error(`OpenF1 HTTP ${reponse.status}: ${endpoint}`);
      const donnees: unknown = await reponse.json();
      if (!Array.isArray(donnees)) throw new Error(`Format inattendu pour ${endpoint}`);
      return donnees as Ligne[];
    } catch (erreur) {
      if (essai === 4) throw erreur;
      await dormir(essai * 1500);
    }
  }
  throw new Error(`Impossible de lire ${endpoint}`);
}

function dateValide(valeur: unknown): Date | undefined {
  if (typeof valeur !== 'string') return undefined;
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

// OpenF1 retourne +02:00:00 ; notre schema attend un nombre de minutes.
function decalageMinutes(valeur: unknown): number {
  const texte = String(valeur ?? '+00:00:00');
  const match = texte.match(/^([+-]?)(\d{2}):(\d{2})(?::\d{2})?$/);
  if (!match) throw new Error(`Décalage GMT incorrect : ${texte}`);
  const signe = match[1] === '-' ? -1 : 1;
  return signe * (Number(match[2]) * 60 + Number(match[3]));
}

function clePilote(nom: string): string {
  return nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Conserver les réponses originales dans des collections Bronze séparées.
// Ces collections sont notre copie source, distincte des schémas normalisés.
async function enregistrerBronze(nom: string, lignes: Ligne[], champCle: string) {
  if (!ecrire || lignes.length === 0) return;
  const collection = mongoose.connection.collection(`bronze_openf1_${nom}`);
  await collection.createIndex({ [champCle]: 1 }, { unique: true });
  const operations = lignes.filter(l => l[champCle] != null).map(ligne => ({
    updateOne: {
      filter: { [champCle]: ligne[champCle] },
      update: { $set: { source: 'OpenF1', endpoint: nom, donnees: ligne, collectedAt: new Date() } },
      upsert: true,
    },
  }));
  if (operations.length) await collection.bulkWrite(operations, { ordered: false });
}

// Les données sont validées avant leur insertion dans les schémas de l'équipe.
async function sauvegarder(model: any, cle: string, lignes: Ligne[]) {
  if (!ecrire || lignes.length === 0) return;
  const operations = lignes.map(ligne => ({
    updateOne: { filter: { [cle]: ligne[cle] }, update: { $set: ligne }, upsert: true },
  }));
  await model.bulkWrite(operations, { ordered: false });
}

async function importer() {
  console.log(`\nFormulaTrack | ${annee} | ${ecrire ? 'ÉCRITURE MONGODB' : 'TEST SANS ÉCRITURE'}`);
  const meetings = await recuperer('meetings', { year: annee });
  const candidats = numeroGrandPrix ? meetings.filter(m => m.meeting_key === numeroGrandPrix) : meetings;
  const selection = toutes || numeroGrandPrix ? candidats : candidats.slice(0, 1);
  if (selection.length === 0) throw new Error('Aucun Grand Prix trouvé pour la sélection.');
  console.log(`${selection.length} meeting(s) sélectionné(s). Ajoute --all pour toute la saison.`);

  if (!seulement || seulement === 'grandprix' || seulement === 'circuits') {
    await enregistrerBronze('meetings', selection, 'meeting_key');
  }

  if (!seulement || seulement === 'circuits') {
    // Une entrée par circuit ; on prend la dernière occurrence dans l'année.
    const uniques = new Map<number, Ligne>();
    selection.forEach(m => uniques.set(m.circuit_key, m));
    const circuits = [...uniques.values()].filter(m =>
      Number.isInteger(m.circuit_key) && m.circuit_short_name && m.location && m.country_name &&
      ['Permanent', 'Temporary - Street', 'Temporary - Road'].includes(m.circuit_type)
    ).map(m => ({ circuitKey: m.circuit_key, shortName: m.circuit_short_name,
      location: m.location, countryName: m.country_name, circuitType: m.circuit_type,
      pictureUrl: m.circuit_image || undefined }));
    await sauvegarder(Circuit, 'circuitKey', circuits);
    console.log(`Circuits valides : ${circuits.length}`);
  }

  if (!seulement || seulement === 'grandprix') {
    const grandsPrix = selection.filter(m => m.meeting_key && m.circuit_key && dateValide(m.date_start)
      && dateValide(m.date_end) && m.meeting_name).map(m => ({
      meetingKey: m.meeting_key, circuitKey: m.circuit_key, year: m.year,
      name: m.meeting_name, officialName: m.meeting_official_name,
      dateStart: dateValide(m.date_start)!, dateEnd: dateValide(m.date_end)!,
      gmtOffset: decalageMinutes(m.gmt_offset), isCanceled: m.is_cancelled === true,
    }));
    await sauvegarder(GrandPrix, 'meetingKey', grandsPrix);
    console.log(`Grands Prix valides : ${grandsPrix.length}`);
  }

  if (!seulement || seulement === 'sessions' || seulement === 'pilotes') {
    // Demande les sessions de toute l'année une fois, puis sélectionne les meetings choisis.
    const allSessions = await recuperer('sessions', { year: annee });
    const ids = new Set(selection.map(m => m.meeting_key));
    const sessions = allSessions.filter(s => ids.has(s.meeting_key));
    if (!seulement || seulement === 'sessions') {
      await enregistrerBronze('sessions', sessions, 'session_key');
      const valides = sessions.filter(s => s.session_key && s.meeting_key && s.circuit_key
        && dateValide(s.date_start) && dateValide(s.date_end)
        && ['Practice', 'Qualifying', 'Sprint Qualifying', 'Sprint', 'Race'].includes(s.session_type))
        .map(s => ({ sessionKey: s.session_key, meetingKey: s.meeting_key, circuitKey: s.circuit_key,
          year: s.year, name: s.session_name, sessionType: s.session_type,
          startDateTime: dateValide(s.date_start)!, endDateTime: dateValide(s.date_end)!,
          isCanceled: s.is_cancelled === true }));
      await sauvegarder(Session, 'sessionKey', valides);
      console.log(`Sessions : ${valides.length} normalisées / ${sessions.length} réponses source`);
    }

    if (!seulement || seulement === 'pilotes') {
      // OpenF1 /drivers se demande par session, pas simplement par année.
      // Une session par Grand Prix suffit à identifier les pilotes présents.
      const lignesPilotes: Ligne[] = [];
      for (const meeting of selection) {
        const duMeeting = sessions.filter(s => s.meeting_key === meeting.meeting_key);
        const choix = duMeeting.find(s => s.session_type === 'Race') ?? duMeeting[0];
        if (!choix) continue;
        const pilotes = await recuperer('drivers', { session_key: choix.session_key });
        lignesPilotes.push(...pilotes);
        console.log(`Pilotes ${meeting.meeting_name} : ${pilotes.length}`);
        await dormir(300);
      }
      // Clé Bronze unique : pilote + session (pas seulement driver_number).
      const bruts = lignesPilotes.filter(p => p.session_key && p.driver_number)
        .map(p => ({ ...p, bronzeKey: `${p.session_key}-${p.driver_number}` }));
      await enregistrerBronze('drivers', bruts, 'bronzeKey');
      const parPilote = new Map<string, { base: Ligne; saisons: Map<number, Ligne> }>();
      for (const p of lignesPilotes) {
        if (!p.full_name || !p.driver_number || !p.team_name) continue;
        const key = clePilote(p.full_name);
        if (!key) continue;
        if (!parPilote.has(key)) parPilote.set(key, { base: p, saisons: new Map() });
        const entree = parPilote.get(key)!;
        entree.base = p;
        if (entree.saisons.has(annee) && entree.saisons.get(annee)?.teamName !== p.team_name) {
          console.warn(`Attention : ${p.full_name} a changé d'équipe pendant ${annee}. Le schéma DriverSeason contient une seule équipe par année.`);
        }
        entree.saisons.set(annee, { year: annee, teamName: p.team_name,
          teamColour: p.team_colour, number: p.driver_number });
      }
      console.log(`Pilotes uniques : ${parPilote.size}`);
      if (ecrire) {
        // Préserver les saisons déjà enregistrées lors de réexécutions.
        for (const [driverKey, { base, saisons }] of parPilote) {
          const existant = await Driver.findOne({ driverKey }).lean() as Ligne | null;
          const anciennes = Array.isArray(existant?.seasons) ? existant.seasons : [];
          const fusion = new Map<number, Ligne>(anciennes.map((s: Ligne) => [s.year, s]));
          saisons.forEach((valeur, an) => fusion.set(an, valeur));
          await Driver.updateOne({ driverKey }, { $set: {
            driverKey, fullName: base.full_name, firstName: base.first_name,
            lastName: base.last_name, acronym: base.name_acronym,
            pictureUrl: base.headshot_url || undefined, seasons: [...fusion.values()],
          } }, { upsert: true });
        }
      }
    }
  }
  console.log(ecrire ? '\nIngestion terminée. Vérifie les collections dans Atlas.' : '\nTest terminé. Rien n’a été écrit.');
}

async function main() {
  try {
    // En mode test, aucune connexion MongoDB n'est nécessaire.
    if (ecrire) await databaseConnection();
    await importer();
  } catch (erreur) {
    console.error('Erreur :', erreur);
    process.exitCode = 1;
  } finally {
    if (ecrire) await mongoose.disconnect();
  }
}
main();
