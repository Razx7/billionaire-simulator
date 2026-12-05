/* Longues parties simulées : dans chaque mode (Détente, Normal, Expert, Hardcore, Bac à sable), une partie part de zéro (carrière, 0 €)
   et un joueur automatique simple joue chaque jour (accepte un contrat, active l'acceptation automatique, Réinvestir, achète des biens,
   des centrales, des grands rachats) pendant plusieurs années de jeu. Invariants vérifiés :
   - s.cash, worth(), liveValues().net/.debt finis ; net = worth() − dette de vie (lifeArrears) ;
   - aucune exception dans step() ni dans les actions (hors refus en français) ;
   - step() le plus lent < 1 s (et moyenne affichée) ;
   - tous les 30 jours : la partie sauvegardée se recharge (validate(decodeSave(encodeSave))) et la fortune rechargée est la même ;
   - à la fin, toutes les pages se dessinent sans NaN / undefined / [object.
   Usage : node tests/modules/longsim.js [années=1] [graine=1] */
const { chromium } = require('playwright');
const A=process.argv.slice(2).filter(a=>!/\.html$/.test(a));
const path=require('path');
const Y=+A[0]||1,SEED=+A[1]||1;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..','..','index.html'));await p.waitForSelector('html[data-ready]');
 let bad=0;
 for(const mode of ['relax','normal','expert','hardcore','sandbox']){
  const R=await p.evaluate(({mode,Y,SEED})=>{
   const out={fails:[],maxStep:0,avgStep:0,days:0,worth:0,cash:0,biz:0};const fail=m=>{if(out.fails.length<12)out.fails.push(m);};
   offlineRunning=true;s=fresh();s.seed=1000+SEED*31+mode.length;s.profile.mode=mode;session=true;s.paused=true;ensureV4();
   const tryA=(n,...a)=>{try{if(actions[n])actions[n](...a);}catch(e){if(e&&e.constructor!==Error)fail('exception dans '+n+' : '+(e.stack||e).toString().split('\n').slice(0,2).join(' | '));}};
   const check=(where)=>{
    let w;try{w=worth();}catch(e){fail(where+' : worth() lève '+e.message);return;}
    if(!Number.isFinite(s.cash)||!Number.isFinite(w))fail(where+' : valeurs non finies cash='+s.cash+' worth='+w);
    try{const L=liveValues();if(!Number.isFinite(L.net)||!Number.isFinite(L.debt))fail(where+' : liveValues non fini');
     const want=w-lifeArrears();if(Math.abs(L.net-want)>Math.max(1,Math.abs(want)*1e-9))fail(where+' : net '+L.net+' ≠ worth − dette '+want);}catch(e){fail(where+' : liveValues lève '+e.message);}
   };
   let tot=0,n=0;const days=Y*360;
   for(let d=0;d<days;d++){
    /* le joueur du jour */
    const x=s.v4.x6;
    if(x&&!x6Legacy){if(x.board&&x.board.length&&(!x.active||!x.active.length))tryA('x6Accept',x.board[0].id);if(!x.auto)tryA('x6Auto');}
    if(d%3===0){navigate(tabIndex('owned'));tryA('reinvest');}
    if(d%10===0){navigate(tabIndex('estate'));render(true);for(let i=0;i<4;i++)if(!s.estates[i]&&s.cash>estatePrice(i)*3)tryA('property',i,0);
     (s.estates||[]).forEach((e,i)=>{if(e&&!e.lease)tryA('lease',i);});}
    if(d%15===0){for(let k=0;k<3;k++)tryA('nrgBuy',k);if(s.v4.acq&&s.v4.acq.offers&&s.v4.acq.offers.length&&s.cash>worth()*.4)tryA('acqBuy',0);}
    if(s.v4.evt&&s.v4.evt.pending)tryA('evtChoose',0);
    if(s.v4.qd&&s.v4.qd.cur)tryA('qdChoose',1);
    for(let i=0;i<DAY;i++){const t0=performance.now();try{step();}catch(e){fail('exception dans step() jour '+d+' : '+(e.stack||e).toString().split('\n').slice(0,2).join(' | '));}
     const dt=performance.now()-t0;tot+=dt;n++;if(dt>out.maxStep){out.maxStep=dt;out.maxAt='jour '+d+' s '+s.t;}}
    if(d%30===29){
     check('jour '+(d+1));
     try{ensureV4();const w0=worth();const st=validate(decodeSave(encodeSave(JSON.parse(JSON.stringify(s)))));const old=s;s=st;ensureV4();const w1=worth();s=old;ensureV4();
      if(Math.abs(w1-w0)>Math.max(1,Math.abs(w0)*1e-6))fail('jour '+(d+1)+' : fortune rechargée '+w1+' ≠ '+w0);}
     catch(e){fail('jour '+(d+1)+' : sauvegarde refusée au rechargement : '+e.message);}
    }
   }
   offlineRunning=false;
   for(const t of tabs){try{navigate(tabIndex(t[0]));const h=pages[t[0]]();const tx=String(h).replace(/<[^>]*>/g,' ');const m=tx.match(/.{0,30}(\bNaN\b|\bundefined\b|\[object |\bInfinity\b).{0,30}/);if(m)fail('page '+t[0]+' : « '+m[0]+' »');}catch(e){fail('page '+t[0]+' lève '+e.message);}}
   out.avgStep=tot/n;out.days=days;out.worth=worth();out.cash=s.cash;out.biz=s.businesses.filter(Boolean).length;
   return out;
  },{mode,Y,SEED});
  if(R.maxStep>=1000)R.fails.push('step() le plus lent : '+R.maxStep.toFixed(0)+' ms (≥ 1 s)');
  console.log((R.fails.length?'ECHEC':'OK  ')+' '+mode.padEnd(8)+' '+R.days+' j · fortune '+R.worth.toExponential(3)+' · '+R.biz+' sociétés · step() moy. '+R.avgStep.toFixed(2)+' ms, max '+R.maxStep.toFixed(0)+' ms ('+R.maxAt+')');
  for(const f of R.fails)console.log('   - '+String(f).slice(0,300));
  if(R.fails.length)bad++;
 }
 if(errs.length){console.log('erreurs JS :',errs.slice(0,5));bad++;}
 await b.close();console.log(bad?'ECHEC':'OK');process.exit(bad?1:0);
})();
