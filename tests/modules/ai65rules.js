const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={};
  const mk=(e,L,q,extra={})=>{const m={id:e.mseq++,name:'S'+L,cls:2,status:'live',C:1,prog:1,startT:0,endT:0,q,est:q,dataV:1,dataQ:50,synth:0,web:0,launchT:1,revenue:0,regress:0,setbacks:0,nextCp:11,line:L,open:0,kind:'new',parent:0,eff:1,red:0,...extra};e.models.unshift(m);return m;};
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=1e10;session=true;s.paused=true;ensureV4();aiDraft.name='Lab';actions.aiFound();const e=aiLab();e.cloud.uc=0;s.t=800*DAY;return e;};
  // 1. prix : élasticité
  let e=fresh0(); e.cloud.uc=1e6; e.dcs.push({id:99,country:0,tier:3,cool:2,contract:2,chips:[0,0,0,0,4800],built:0,cost:1,lock:.1,lockUntil:0,down:0}); const m=mk(e,0,70);
  const F=aiFront(); R.F=+F.toFixed(1);
  const rev=(mul,mode)=>{e.x.pricing.mul=mul;e.x.pricing.mode=mode;const c=aiCompute(),M=aiMarket(e,F,c.infer);return {mul,mode,D:Math.round(M.rows[0].D),ratio:+M.ratio.toFixed(2),rev:Math.round(M.rev)};};
  R.price=[rev(.6,0),rev(1,0),rev(1.6,0),rev(1,1)];
  e.cloud.uc=0; e.dcs[0].chips=[0,0,0,0,40]; e.alloc=0; R.priceLimited=[rev(.6,0),rev(1,0),rev(1.6,0)];
  // 2. open source : pas de revenus
  m.open=1; R.openRev=Math.round(aiMarket(e,F,aiCompute().infer).rev); m.open=0;
  // 3. B2B : contrat honoré puis défaut
  e.x.pricing.mul=1; e.cloud.uc=1e6;
  e.x.offers=[{id:7,line:0,client:0,qmin:40,uc:5000,prem:1.5,dur:90,excl:0,exp:s.t+DAY*20}]; actions.aiOfferAccept(7);
  const c0=e.x.contracts[0]; R.price0=+c0.price.toFixed(1);
  const r0=s.cash; s.t+=DAY; aiDaily(); R.b2bDay=Math.round(c0.rev);
  e.cloud.uc=1000; // calcul insuffisant
  for(let d=0;d<20;d++){s.t+=DAY;aiDaily();} R.afterShort={contracts:e.x.contracts.length,lost:e.x.stats.lost,arrears:Math.round(e.fin.arrears),rep:+e.rep.toFixed(1)};
  // 4. exclusivité interdit l'open source
  e=fresh0(); e.cloud.uc=3000; mk(e,0,70); e.x.offers=[{id:8,line:0,client:1,qmin:30,uc:100,prem:1.6,dur:360,excl:1,exp:s.t+DAY*20}]; actions.aiOfferAccept(8);
  try{actions.aiOpenToggle(e.models[0].id);R.exclOpen='autorisé (bug)';}catch(err){R.exclOpen=err.message;}
  // 5. offre concurrente sur vedette
  e=fresh0(); e.x.cand=[{id:1,name:'Test Star',spec:0,skill:5}]; actions.aiStarHire(1);
  const st=e.x.stars[0]; st.offer={rival:1,until:s.t+DAY*10}; R.talent=+aiTalentMult(e,0).toFixed(2);
  actions.aiStarCounter(st.id); R.counter={offer:st.offer,loy:st.loy,sal:st.sal};
  st.offer={rival:1,until:s.t-1}; s.t+=DAY; aiDaily(); R.starLeft=e.x.stars.length;
  // 6. bourse + rachat
  e=fresh0(); e.fin.ema=2e6; e.x.costEma=1e6; e.id.since=0; mk(e,0,70); R.V=Math.round(aiValuation(e));
  s.t=1200*DAY; e.x.fund.lastRound=-1e9; const c1=s.cash; actions.aiRaise(20); R.raised=Math.round(s.cash-c1);
  R.worthDelta=Math.round(x5Worth()); R.stake=e.x.fund.stake;
  s.t+=DAY; e.fin.rev=1e6;e.fin.cost=4e5; const c2=s.cash; aiDaily(); R.divCash=Math.round(s.cash-c2);
  try{actions.aiIPO();}catch(err){R.ipo=err.message;}
  // 7. puces maison
  e=fresh0(); e.talent.res=30; s.t=800*DAY; aiBuild={country:0,tier:1,cool:1,contract:2}; actions.aiBuildDC(); s.t+=100*DAY;
  R.priceBefore=aiChipPrice(2); aiChipSel={gen:2,partner:2,budget:1}; actions.aiChipStart();
  for(let d=0;d<900&&e.x.chip.phase===1;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();}
  R.chip={phase:e.x.chip.phase,days:e.x.chip.days,priceAfter:aiChipPrice(2),cap:aiChipCap(2)};
  // 8. lobbying et régulation
  e=fresh0(); actions.aiLobby(2); R.lobby=e.x.lobby;
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs); await b.close();
})();
