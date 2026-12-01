// Vérifications automatiques rapides : « node tests/check.js [index.html] ». Code de retour 1 au moindre échec.
const { chromium } = require('playwright');
const path = require('path');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const EQ_WORTH = 10000000847133.46; // valeur de référence de l'ancienne simulation (mode « legacy », graine 123456789)
let failed = 0;
const ok = (name, cond, detail = '') => { console.log((cond ? 'OK   ' : 'ÉCHEC ') + name + (detail ? ' · ' + detail : '')); if (!cond) failed++; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + FILE);
  await p.waitForSelector('html[data-ready]');
  await p.waitForFunction(() => idbSettled);
  ok('démarrage sans erreur', errs.length === 0, errs.join(' | '));

  const R = await p.evaluate(() => {
    offlineRunning = true;
    const R = { badTabs: [], tabs: tabs.length };
    s = fresh(); s.seed = 77; s.cash = 5e8; session = true; s.paused = true; ensureV4();
    for (let i = 0; i < companyCatalog.length && s.businesses.filter(Boolean).length < 3; i++) { try { buyBusiness(i); } catch (e) {} }
    for (let k = 0; k < 500; k++) step();
    for (const t of tabs) {
      if (t[0] === 'home') continue;
      try { navigate(tabIndex(t[0])); render(true); const txt = byId('view').innerText; if (/undefined|NaN|\[object/.test(txt)) R.badTabs.push(t[0] + ' (texte invalide)'); }
      catch (e) { R.badTabs.push(t[0] + ' : ' + e.message); }
    }
    try { validate(migrate(JSON.parse(JSON.stringify(s)))); R.save = true; } catch (e) { R.save = e.message; }
    // probabilités du casino : calculs exacts
    const sl = slotStats(), bc = bacStats();
    R.slotRtp = sl.rtp; R.bacSum = bc.P + bc.B + bc.T;
    // Casino Hold'em : 100 000 mains avec la stratégie conseillée
    s.cash = 1e12; cas().table = 5; casinoBet = 100;
    const inp = document.createElement('input'); inp.id = 'casinoBet'; inp.value = '100'; document.body.appendChild(inp);
    let antes = 0; const c0 = s.cash;
    for (let i = 0; i < 100000; i++) { actions.chDeal(); const h = cas().ch; antes += h.ante; const five = h.cards.slice(0, 2).concat(h.cards.slice(4, 7)); if (chAdviceText(five).call) actions.chCall(); else actions.chFold(); }
    R.holdemEdge = -(s.cash - c0) / antes;
    return R;
  });
  ok('toutes les pages s’affichent (' + R.tabs + ' onglets)', R.badTabs.length === 0, R.badTabs.join(' | '));
  ok('sauvegarde : validation après simulation', R.save === true, String(R.save));
  ok('machine à sous : retour théorique entre 94 % et 95,5 %', R.slotRtp > 0.94 && R.slotRtp < 0.955, String(R.slotRtp));
  ok('baccara : probabilités sommées à 1', Math.abs(R.bacSum - 1) < 1e-9, String(R.bacSum));
  ok('Casino Hold’em : avantage maison entre -1 % et 5 % (théorie ≈ 1,8 %, marge d’erreur ±0,7 %)', R.holdemEdge > -0.01 && R.holdemEdge < 0.05, (R.holdemEdge * 100).toFixed(2) + ' %');

  const q = await b.newPage();
  await q.goto('file://' + FILE);
  const eq = await q.evaluate(() => {
    x6Legacy = true; s = fresh(); s.seed = 123456789; s.cash = 1e13; session = true;
    for (let i = 0; i < companies.length; i++) { try { buyBusiness(i); } catch (e) {} }
    for (let i = 0; i < jobs.length; i++) { try { startJob(i); } catch (e) {} }
    for (let i = 0; i < 14400; i++) step(true);
    return worth();
  });
  ok('simulation d’origine inchangée (mode legacy)', eq === EQ_WORTH, String(eq));
  await b.close();
  console.log(failed ? '\n' + failed + ' échec(s).' : '\nTout est vert.');
  process.exit(failed ? 1 : 0);
})();
