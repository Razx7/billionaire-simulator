/* Synergies (modules/synergies.js) : 7 liens entre activités → facteur synBoost(secteur) dans businessFinance et synRent() dans estateFinance.
   Bonus par unité et plafonds, plafond total par secteur, cache invalidé, annonce unique « Nouvelle synergie », sauvegarde assainie,
   x6Legacy neutre (facteur 1, finances identiques), page et carte de « Mes sociétés », vrai clic « Y aller ». */
const { chromium } = require('playwright');
(async()=>{
 const url='file://'+(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch();const errs=[];
 const p=await b.newPage({viewport:{width:1280,height:860}});p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);await p.waitForSelector('html[data-ready]');
 const R=await p.evaluate(()=>{const R={};
  offlineRunning=true;s=fresh();s.seed=31;s.profile.mode='normal';s.cash=1e12;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*5;
  s.v4.syn.seen=5;{const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp&&cp.v4.syn.seen===5;}s.v4.syn.seen=0;
  const sec=n=>sectors.indexOf(n),idx=n=>companies.findIndex(c=>c[2]===sec(n));
  const mk=i=>{s.businesses[i]={level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(s.profile.country),cost:1,acquired:0}};synEpoch++;};
  const C=idx('Commerce'),T=idx('Transport'),F=idx('Finance');
  R.idx=C>=0&&T>=0&&F>=0;
  mk(C);R.none=synBoost(sec('Commerce'))===1&&synRent()===1;
  const r0=businessFinance(s.businesses[C],C).revenue;
  /* Transport : +0,8 % par niveau */
  mk(T);s.businesses[T].level=5;synEpoch++;
  R.transport=Math.abs(synBoost(sec('Commerce'))-1.04)<1e-9&&Math.abs(synBoost(sec('Industrie'))-1.04)<1e-9&&synBoost(sec('Santé'))===1;
  R.revenue=Math.abs(businessFinance(s.businesses[C],C).revenue/r0-1.04)<1e-9;
  /* plafond du lien (10 %) */
  s.businesses[T].level=40;synEpoch++;R.linkCap=Math.abs(synBoost(sec('Industrie'))-1.10)<1e-9;
  /* immobilier loué → Commerce ; plafond total 25 % */
  for(let i=0;i<10;i++)s.estates[i]={level:0,factor:1,lease:true,empty:0,...newProperty(s.profile.country)};
  s.v4.x2.media.channels=[{type:0,level:1,audience:1,invested:1},{type:1,level:1,audience:1,invested:1},{type:2,level:1,audience:1,invested:1}];synEpoch++;
  R.secCap=Math.abs(synBoost(sec('Commerce'))-1.25)<1e-9;   /* 10 + 12 + 9 = 31 % → 25 % */
  /* finance → loyers */
  const e0=estateFinance(s.estates[0],0).rent;mk(F);s.businesses[F].level=4;synEpoch++;
  R.rent=Math.abs(synRent()-1.04)<1e-9&&Math.abs(estateFinance(s.estates[0],0).rent/e0-1.04)<1e-9;
  /* cache : sans clic ni temps, pas de recalcul ; après un pas de temps, oui */
  s.lux[0]=true;R.cached=synBoost(sec('Services'))===1+.09;s.t++;R.refresh=Math.abs(synBoost(sec('Services'))-(1+.09+.005))<1e-9;
  /* annonce unique */
  const N=[];const _n=notice;notice=(m,t)=>N.push(m);s.v4.syn.seen=0;synCheck();const n1=N.length;synCheck();notice=_n;
  R.announce=n1===synCalc().rows.filter(r=>r.v>0).length&&N.length===n1&&/Nouvelle synergie/.test(N[0]);
  offlineRunning=true;s.v4.syn.seen=0;N.length=0;notice=(m)=>N.push(m);synCheck();notice=_n;offlineRunning=false;R.quietOffline=N.length===0&&s.v4.syn.seen>0;
  /* sauvegarde */
  s.v4.syn={seen:'x'};ensureV4();R.san1=s.v4.syn.seen===0;s.v4.syn=[3];ensureV4();R.san2=!Array.isArray(s.v4.syn)&&s.v4.syn.seen===0;
  s.v4.syn={seen:1<<20|3};ensureV4();R.san3=s.v4.syn.seen===3;
  /* x6Legacy : facteur 1 exact, finances identiques à celles sans le module */
  x6Legacy=true;const rl=businessFinance(s.businesses[C],C).revenue,el=estateFinance(s.estates[0],0).rent;
  const sb=synBoost,sr=synRent;synBoost=undefined;synRent=undefined;
  R.legacy=businessFinance(s.businesses[C],C).revenue===rl&&estateFinance(s.estates[0],0).rent===el;synBoost=sb;synRent=sr;
  R.legacyOne=synBoost(sec('Commerce'))===1&&synRent()===1&&!pages.owned().includes('syn-card');x6Legacy=false;synEpoch++;
  /* pages */
  const P=pages.syn();R.page=(P.match(/class="syn-row/g)||[]).length===SYN.length&&P.includes('Transport')&&P.includes('+25');
  R.card=pages.owned().includes('syn-card');R.hub=HUBS.find(h=>h[0]==='pilot')[3].some(t=>t[0]==='syn');
  navigate(tabIndex('syn'));render(true);return R;});
 await p.click('.syn-row:has-text("Brevets") button[data-action="go"]');
 R.goClick=await p.evaluate(()=>tab==='patents');
 await p.evaluate(()=>{navigate(tabIndex('owned'));render(true);});
 await p.click('.syn-card button[data-action="go"]');R.cardClick=await p.evaluate(()=>tab==='syn');
 await b.close();
 console.log(JSON.stringify(R),JSON.stringify(errs));
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
