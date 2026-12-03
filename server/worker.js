// Mini-serveur des salles multijoueur (Cloudflare Worker + base D1 « billionaire-db », liaison DB).
// GET  /room/CODE            -> { players: [...] }
// POST /room/CODE  (JSON)    -> enregistre ton profil, renvoie { players: [...] }
// Champs : name, logo, worth, aiName, aiQ, aiRev, year, dyn (rang de Dynastie 0-12), theme (thème -1 à 5), trp (trophées 0-999), thd (thèmes accomplis 0-6),
// inv (Bourse des amis : jusqu'à 12 positions {id de l'ami, pct de son empire 0-0,1}),
// duel (duels de croissance : jusqu'à 6 {id, op, by, stake, days, tc, ta, st 0-2, g, dd, cg}),
// jv (coentreprises : jusqu'à 4 {id, op, by, name, sector 0-5, cap, st 0-2, tc, ta}).
//
// Stockage : une ligne par joueur et par salle (table players, clé primaire (room, id)). Chaque envoi ne réécrit que la ligne de son auteur,
// dans un lot (batch D1 = transaction) qui efface d'abord les joueurs expirés (14 jours), puis insère ou met à jour la ligne seulement
// si le joueur est déjà dans la salle ou si elle compte moins de 12 joueurs : deux joueurs qui envoient en même temps ne s'écrasent plus,
// et la limite de 12 ne peut pas être dépassée.
// Ancien stockage KV (liaison ROOMS, facultative, jamais modifiée) : la première fois qu'une salle est demandée, ses joueurs encore
// valides y sont lus et recopiés dans D1 (table kv_imported pour ne le faire qu'une fois).
// Déploiement : .github/workflows/deploy-worker.yml (server/wrangler.toml) à chaque envoi sur main qui touche server/.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const MAX_PLAYERS = 12;
const EXPIRE_MS = 14 * 864e5;
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const num = (v, max = 1e18) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-max, Math.min(max, v)) : 0);
const int = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d);
const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>&"'\\]/g, '').trim().slice(0, n);

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS players (room TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (room, id))',
  'CREATE INDEX IF NOT EXISTS players_room_ts ON players (room, ts)',
  'CREATE TABLE IF NOT EXISTS kv_imported (room TEXT PRIMARY KEY, ts INTEGER NOT NULL)',
];
const SQL_PURGE = 'DELETE FROM players WHERE room = ?1 AND ts < ?2';
const SQL_LIST = 'SELECT id, data, ts FROM players WHERE room = ?1 ORDER BY rowid';
const SQL_UPSERT =
  'INSERT INTO players (room, id, data, ts) SELECT ?1, ?2, ?3, ?4 ' +
  'WHERE EXISTS (SELECT 1 FROM players WHERE room = ?1 AND id = ?2) OR (SELECT COUNT(*) FROM players WHERE room = ?1) < ' + MAX_PLAYERS + ' ' +
  'ON CONFLICT (room, id) DO UPDATE SET data = excluded.data, ts = excluded.ts';

let schemaReady = false;          // une fois par instance du Worker
const kvChecked = new Set();      // salles déjà vérifiées dans l'ancien KV (par instance)

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  schemaReady = true;
}

// Profil assaini (mêmes règles et même ordre des champs qu'avant ; ts est ajouté à la lecture).
function profile(b) {
  return {
    name: txt(b.name, 24) || 'Joueur',
    logo: txt(b.logo, 120),
    worth: num(b.worth),
    aiName: txt(b.aiName, 24),
    aiQ: num(b.aiQ, 100),
    aiRev: num(b.aiRev),
    year: num(b.year, 1000),
    dyn: int(b.dyn, 0, 12, 0),
    theme: int(b.theme, -1, 5, -1),
    trp: int(b.trp, 0, 999, 0),
    thd: int(b.thd, 0, 6, 0),
    inv: Array.isArray(b.inv)
      ? b.inv.slice(0, 12).map((x) => ({ id: txt(x && x.id, 36), pct: Math.max(0, num(x && x.pct, 0.1)) })).filter((x) => x.id)
      : [],
    duel: Array.isArray(b.duel)
      ? b.duel.slice(0, 6).filter((x) => x && typeof x === 'object').map((x) => ({
          id: txt(x.id, 36), op: txt(x.op, 36), by: txt(x.by, 36), stake: Math.max(0, num(x.stake)),
          days: int(x.days, 1, 60, 15), tc: Math.max(0, num(x.tc, 4e12)), ta: Math.max(0, num(x.ta, 4e12)),
          st: int(x.st, 0, 2, 2), g: Math.max(0, num(x.g, 1e6)), dd: Math.max(0, num(x.dd, 60)), cg: Math.max(0, num(x.cg, 1e6)),
        })).filter((x) => x.id && x.op)
      : [],
    jv: Array.isArray(b.jv)
      ? b.jv.slice(0, 4).filter((x) => x && typeof x === 'object').map((x) => ({
          id: txt(x.id, 36), op: txt(x.op, 36), by: txt(x.by, 36), name: txt(x.name, 24), sector: int(x.sector, 0, 5, 0),
          cap: Math.max(0, num(x.cap)), st: int(x.st, 0, 2, 2), tc: Math.max(0, num(x.tc, 4e12)), ta: Math.max(0, num(x.ta, 4e12)),
        })).filter((x) => x.id && x.op)
      : [],
  };
}

// Recopie unique d'une salle de l'ancien KV vers D1 (le KV n'est jamais modifié).
async function importFromKv(env, room, now) {
  if (!env.ROOMS || kvChecked.has(room)) return;
  const done = await env.DB.prepare('SELECT 1 AS x FROM kv_imported WHERE room = ?1').bind(room).first();
  if (!done) {
    let old = {};
    try { old = JSON.parse((await env.ROOMS.get('room:' + room)) || '{}'); } catch { old = {}; }
    const rows = Object.entries(old && typeof old === 'object' ? old : {})
      .filter(([id, p]) => txt(id, 36) === id && id && p && typeof p === 'object' && now - (+p.ts || 0) <= EXPIRE_MS)
      .slice(0, MAX_PLAYERS);
    const stmts = rows.map(([id, p]) => {
      const { ts, ...rest } = p;
      return env.DB.prepare('INSERT OR IGNORE INTO players (room, id, data, ts) VALUES (?1, ?2, ?3, ?4)').bind(room, id, JSON.stringify(profile(rest)), Math.floor(+ts));
    });
    stmts.push(env.DB.prepare('INSERT OR IGNORE INTO kv_imported (room, ts) VALUES (?1, ?2)').bind(room, now));
    await env.DB.batch(stmts);
  }
  kvChecked.add(room);
}

function players(rows) {
  return (rows || []).map((r) => {
    let p = {};
    try { p = JSON.parse(r.data); } catch { p = {}; }
    return { id: r.id, ...p, ts: r.ts };
  });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const m = new URL(req.url).pathname.match(/^\/room\/([A-Za-z0-9-]{4,24})$/);
    if (!m) return json({ error: 'Salle introuvable.' }, 404);
    const room = m[1].toUpperCase();
    const now = Date.now();
    let body = null;
    if (req.method === 'POST') {
      try { body = await req.json(); } catch { return json({ error: 'Requête invalide.' }, 400); }
      if (!body || typeof body !== 'object') return json({ error: 'Requête invalide.' }, 400);
      if (!txt(body.id, 36)) return json({ error: 'Identifiant manquant.' }, 400);
    }
    try {
      const db = env.DB;
      await ensureSchema(db);
      await importFromKv(env, room, now);
      const purge = db.prepare(SQL_PURGE).bind(room, now - EXPIRE_MS);
      const list = db.prepare(SQL_LIST).bind(room);
      if (body) {
        const id = txt(body.id, 36);
        const res = await db.batch([purge, db.prepare(SQL_UPSERT).bind(room, id, JSON.stringify(profile(body)), now), list]);
        if (!res[1].meta || !res[1].meta.changes) return json({ error: 'Salle pleine (12 joueurs).' }, 409);
        return json({ players: players(res[2].results) });
      }
      const res = await db.batch([purge, list]);
      return json({ players: players(res[1].results) });
    } catch (e) {
      return json({ error: 'Serveur momentanément indisponible.' }, 503);
    }
  },
};
