/* Grands rachats (phase 10 → 100 M€) + fortune nette affichée nette de la dette de vie.
   Vérifie : offres à 8/15/25 % de la fortune dès 10 M€ (aucune en dessous), rachat (liquidités, fortune −10 %), dividende quotidien,
   revente à 90 %, plafond, assainissement sur place + aller-retour de sauvegarde, x6Legacy neutre, page, lien « Ton argent dort »,
   liveValues().net = worth() − dette de vie (worth() inchangé). */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1100,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  const R={};window.confirm=()=>true;
  offlineRunning=true;s=fresh();s.seed=7;s.cash=5e6;session=true;s.paused=true;s.profile.mode='normal';ensureV4();
  const day=()=>{for(let k=0;k<DAY;k++)step();};
  day();R.noneBelow=s.v4.acq.offers.length===0;
  s.cash=4e7;s.v4.acq.next=0;day();
  const v=s.v4.acq,w=worth(),O=v.offers;
  R.offers=O.length===3&&new Set(O.map(o=>o.k)).size===3&&O.every((o,j)=>Math.abs(o.p/w-ACQ_PCT[j])<.03);
  // rachat
  const w0=worth(),c0=s.cash,p0=O[2].p;actions.acqBuy(2);
  R.buy=v.own.length===1&&Math.abs(c0-s.cash-p0)<1&&Math.abs((w0-worth())-p0*(1-ACQ_RESALE))<p0*.01&&v.offers.length===2;
  const c1=s.cash;day();R.dividend=v.own[0].e>0&&v.earned===v.own[0].e&&s.cash>c1;
  const ratio=v.own[0].e/p0;R.rate=ratio>ACQ_RATE*.6&&ratio<ACQ_RATE*1.6;
  // aller-retour de sauvegarde + assainissement
  v.own.push({k:99,p:1}, {k:v.own[0].k,p:5}, 'x', {k:3,p:-1});v.own[0].junk=1;v.next='a';
  const own0=v.own;ensureV4();
  R.sanitize=v.own===own0&&v.own.length===1&&!('junk' in v.own[0])&&v.next===0;
  const back=validate(migrate(JSON.parse(JSON.stringify(s))));
  R.save=!!back;
  // revente
  const c2=s.cash;actions.acqSell(0);R.sell=v.own.length===0&&Math.abs(s.cash-c2-Math.floor(p0*ACQ_RESALE))<1;
  // plafond
  v.own=Array.from({length:ACQ_MAX},(_,k)=>({k,p:1e6,r:.005,d:0,e:0}));v.offers=[{k:ACQ_MAX,p:1e6,r:.005}];s.cash=1e8;
  try{actions.acqBuy(0);R.cap=false;}catch(e){R.cap=v.own.length===ACQ_MAX;}
  // page + domaine + carte « Ton argent dort »
  navigate(tabIndex('acq'));render(true);
  R.page=document.querySelector('#view h1')?.textContent.includes('Grands rachats')&&HUBS.find(h=>h[0]==='firms')[3].some(t=>t[0]==='acq');
  v.own=[];s.cash=3e7;R.idle=tpIdleCash().includes('data-i="'+tabIndex('acq')+'"');
  // x6Legacy : neutre
  v.own=[{k:0,p:1e7,r:.006,d:0,e:0}];const wl=worth();
  x6Legacy=true;const wL=worth(),c3=s.cash;v.next=0;acqDay();
  R.legacy=acqWorth()===0&&Math.abs(wl-wL-1e7*ACQ_RESALE)<1&&s.cash===c3&&v.own[0].e===0;
  try{actions.acqBuy(0);R.legacyBuy=false;}catch(e){R.legacyBuy=true;}
  x6Legacy=false;
  // fortune nette affichée : worth() − dette de vie
  s.v4.x6.arrears=1234;const lv=liveValues();
  R.netLife=Math.abs(lv.net-(worth()-1234))<1e-6&&Math.abs(lv.debt-(totalDebt()+1234))<1e-6&&Math.abs(lv.gross-(worth()+totalDebt()+s.publicShare))<1e-6;
  x6Legacy=true;R.netLegacy=liveValues().net===worth();x6Legacy=false;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
