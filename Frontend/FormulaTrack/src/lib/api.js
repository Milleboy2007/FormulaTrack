// The browser only calls the NestJS API; it never receives MongoDB credentials.
const root = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const prefix = root || '';
export const routes = {
  pilots: '/api/v1/pilotes', races: '/api/v1/courses', circuits: '/api/v1/circuits',
  signin: '/api/auth/signin', signup: '/api/auth/signup', whoami: '/api/auth/whoami',
  goldTeams: import.meta.env.VITE_GOLD_TEAMS_PATH || '/api/v1/analytics/equipes',
  goldDrivers: import.meta.env.VITE_GOLD_DRIVERS_PATH || '/api/v1/analytics/drivers',
};
export async function request(path, { token, signal, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${prefix}${path}`, {
      ...options, signal,
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
  } catch { throw new Error('API inaccessible. Vérifie que NestJS est démarré sur le port 3001.'); }
  const type = response.headers.get('content-type') || '';
  const data = type.includes('json') ? await response.json().catch(() => null) : await response.text();
  if (!response.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new Error(msg || `Erreur API ${response.status}`);
  }
  return data;
}
export function getList(path, options) { return request(path, options).then(data => {
  const items = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : (Array.isArray(data?.data) ? data.data : null));
  if (!items) throw new Error('Cette route NestJS renvoie encore une réponse provisoire. Le service backend doit renvoyer une liste JSON.');
  return items;
}); }
export function normalizeDriver(d) {
  const season = Array.isArray(d.seasons) ? (d.seasons.find(s => s.year === 2025) || d.seasons[d.seasons.length - 1]) : null;
  const key = String(d.driverKey ?? d.driver_number ?? d.bronzeKey ?? d._id ?? d.id ?? '');
  return {
    id: key, mongoId: d._id || '', name: d.fullName || d.full_name || d.name || 'Pilote inconnu',
    firstName: d.firstName || d.first_name || '', lastName: d.lastName || d.last_name || '',
    acronym: d.acronym || d.name_acronym || 'F1', number: season?.number ?? d.driver_number ?? d.number ?? null,
    team: season?.teamName || d.team_name || d.teamName || 'Écurie inconnue',
    color: normalizeColor(season?.teamColour || d.team_colour || d.teamColour),
    photo: d.pictureUrl || d.headshot_url || '', seasons: d.seasons || [],
  };
}
function normalizeColor(value) { const v = String(value || '').replace(/^#/, ''); return /^[\da-fA-F]{6}$/.test(v) ? `#${v}` : '#e4434d'; }
export function normalizeTeam(t) { return { name: t.team_name || t.teamName || t.name || '', observations: Number(t.nombre_observations ?? t.count ?? 0) }; }
export function normalizeRace(r) { return { id: String(r.meeting_key ?? r.id ?? r._id ?? ''), name: r.meeting_name || r.name || r.title || 'Course', date: r.date_start || r.date || null, location: r.location || r.country_name || '' }; }
export function normalizeCircuit(c) { return { id: String(c.circuit_key ?? c.id ?? c._id ?? ''), name: c.circuit_short_name || c.name || 'Circuit', country: c.country_name || c.country || '' }; }
