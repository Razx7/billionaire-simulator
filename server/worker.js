// Mini-serveur des salles multijoueur (Cloudflare Worker + KV "ROOMS").
// GET  /room/CODE            -> { players: [...] }
// POST /room/CODE  (JSON)    -> enregistre ton profil, renvoie { players: [...] }
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const num = (v, max = 1e18) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-max, Math.min(max, v)) : 0);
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
        ts: now,
      };
      await env.ROOMS.put(key, JSON.stringify(room), { expirationTtl: 30 * 864e2 });
    }
    return json({ players: Object.entries(room).map(([id, p]) => ({ id, ...p })) });
  },
};
