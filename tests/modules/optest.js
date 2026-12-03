/* Ouverture progressive des domaines : modes Détente/Normal seulement, seuils, annonce, domaine ouvert pour de bon,
   visite d'une page fermée, sous-onglets techniques cachés en Détente, « Tout afficher », anciennes parties, assainissement. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  const start=(mode,cash)=>{offlineRunning=true;s=fresh();s.seed=5;s.profile.mode=mode;s.cash=cash;session=true;s.paused=true;delete s.v4.op;ensureV4();offlineRunning=false;navigate(tabIndex('dashboard'));render(true);document.getElementById('moment')?.remove();};
  const hubs=()=>[...document.querySelectorAll('#nav .hubs button[data-hub]')].map(b=>b.dataset.hub).join();
  // départ en Normal : 4 domaines + rappel
  start('normal',0);R.start=hubs()==='pilot,income,firms,game'&&/7 domaines à découvrir/.test(document.querySelector('#nav .op-more')?.textContent||'');
  // seuil des marchés : annonce + menu
  s.cash=2e4;opCheck();const m=document.getElementById('moment');R.moment=!!m&&/Nouveau domaine/.test(m.textContent)&&/Marchés/.test(m.textContent);m&&m.remove();
  R.markets=hubs()==='pilot,income,firms,markets,game';
  // reste ouvert si la fortune retombe
  s.cash=0;navigate(tabIndex('dashboard'));R.stays=hubs().includes('markets');
  // visiter une page d'un domaine fermé l'ouvre
  navigate(tabIndex('casino'));navigate(tabIndex('dashboard'));R.visit=hubs().includes('casino')&&s.v4.op.on.includes('casino');
  // Normal : les sous-onglets techniques restent visibles
  navigate(tabIndex('stock'));R.normalSub=!!document.querySelector('.subtab[data-i="'+tabIndex('margin')+'"]');
  // Détente : cachés sous 100 M€, visibles au-delà
  start('relax',2e4);opCheck();document.getElementById('moment')?.remove();navigate(tabIndex('stock'));render(true);
  R.relaxHide=!document.querySelector('.subtab[data-i="'+tabIndex('margin')+'"]')&&!!document.querySelector('.subtab[data-i="'+tabIndex('crypto')+'"]');
  s.cash=2e8;render(true);R.relaxShow=!!document.querySelector('.subtab[data-i="'+tabIndex('margin')+'"]');
  // Expert : tout ouvert dès le départ, pas de carte dans les paramètres
  start('expert',0);R.expert=hubs().split(',').length===HUBS.length&&!document.querySelector('#nav .op-more');
  navigate(tabIndex('settings'));R.expertCard=!document.querySelector('.op-card');
  // Tout afficher
  start('normal',0);navigate(tabIndex('settings'));render(true);R.card=!!document.querySelector('.op-card');actions.opAll();navigate(tabIndex('dashboard'));R.all=hubs().split(',').length===HUBS.length;
  actions.opAll();navigate(tabIndex('dashboard'));R.back=hubs().split(',').length<HUBS.length;
  // ancienne partie (sans état, plus de 2 jours) : tout reste ouvert
  offlineRunning=true;s=fresh();s.profile.mode='normal';s.t=DAY*5;delete s.v4.op;ensureV4();offlineRunning=false;R.legacySave=s.v4.op.all===true;
  // assainissement + aller-retour
  s.v4.op={on:['markets','x','markets',5,'ai'],all:'oui'};ensureV4();R.san=s.v4.op.on.join()==='markets,ai'&&s.v4.op.all===false;
  s.v4.op={on:'nope'};ensureV4();R.san2=Array.isArray(s.v4.op.on)&&s.v4.op.on.length===0;
  s.v4.op={on:['bank'],all:false};const c=validate(migrate(JSON.parse(JSON.stringify(s))));R.roundTrip=!!c&&c.v4.op.on.join()==='bank';
  // simulation d'origine : neutre
  const L=x6Legacy;x6Legacy=true;R.legacy=!opActive();x6Legacy=L;
  return R;});
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
