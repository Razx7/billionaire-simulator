// RÉFÉRENCE FIGÉE : ancien serveur (stockage KV) avant la migration vers D1. Sert uniquement à vérifier que le nouveau serveur renvoie les mêmes réponses (tests/modules/worker-unit.js).
// Mini-serveur des salles multijoueur (Cloudflare Worker + KV "ROOMS").
// GET  /room/CODE            -> { players: [...] }
// POST /room/CODE  (JSON)    -> enregistre ton profil, renvoie { players: [...] }
// Champs : name, logo, worth, aiName, aiQ, aiRev, year, dyn (rang de Dynastie 0-12), theme (thème -1 à 5), trp (trophées 0-999), thd (thèmes accomplis 0-6),
// inv (Bourse des amis : jusqu'à 12 positions {id de l'ami, pct de son empire 0-0,1}),
// duel (duels de croissance : jusqu'à 6 {id, op, by, stake, days, tc, ta, st 0-2, g, dd, cg}),
// jv (coentreprises : jusqu'à 4 {id, op, by, name, sector 0-5, cap, st 0-2, tc, ta}).
// Après modification : copier ce fichier dans l'éditeur du Worker Cloudflare (il ne se met pas à jour tout seul).
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const num = (v, max = 1e18) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-max, Math.min(max, v)) : 0);
const int = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d);
const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>&"'\\]/g, '').trim().slice(0, n);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const m = new URL(req.url).pathname.match(/^\/room\/([A-Za-z0-9-]{4,24})$/);
    if (!m) return json({ error: 'Salle introuvable.' }, 404);
    const key = 'room:' + m[1].toUpperCase();
    let room = {};
    try { room = JSON.parse((await env.ROOMS.get(key)) || '{}'); } catch { room = {}; }
    const now = Date.now();
    for (const id of Object.keys(room)) if (now - room[id].ts > 14 * 864e5) delete room[id];

    if (req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch { return json({ error: 'Requête invalide.' }, 400); }
      const id = txt(b.id, 36);
      if (!id) return json({ error: 'Identifiant manquant.' }, 400);
      if (!room[id] && Object.keys(room).length >= 12) return json({ error: 'Salle pleine (12 joueurs).' }, 409);
      room[id] = {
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
        ts: now,
      };
      await env.ROOMS.put(key, JSON.stringify(room), { expirationTtl: 30 * 864e2 });
    }
    return json({ players: Object.entries(room).map(([id, p]) => ({ id, ...p })) });
  },
};
