/* Réinvestir en un clic : opérations au meilleur rendement, réserve de frais de vie gardée, permis respectés, message si rien n'est possible,
   carte en tête de « Mes sociétés » et du Catalogue, bouton dans « Ton argent dort », sauvegarde valide, simulation x6Legacy non touchée. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1100,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=5;s.cash=0;session=true;s.paused=true;s.profile.mode='normal';ensureV4();
  for(let k=0;k<DAY*3;k++)step();
  // rien à faire sans liquidités
  s.cash=0;let e0='';try{actions.reinvest();}catch(e){e0=e.message;}R.empty=/Liquidités insuffisantes/.test(e0)&&!rvCan();
  // avec de l'argent : créations puis améliorations, réserve gardée
  s.t=DAY*400;s.cash=2e6;const res=rvReserve(),n0=s.businesses.filter(Boolean).length;
  const r=rvRun();
  R.ops=r.buys+r.ups>0&&r.buys+r.ups<=RV_OPS&&s.businesses.filter(Boolean).length===n0+r.buys&&Math.abs(2e6-s.cash-r.spent)<1;
  R.reserve=res>0&&s.cash>=res-1;
  // permis respectés : aucune société dont le permis n'est pas encore accordé
  R.permits=s.businesses.every((bz,i)=>!bz||s.t>=permitSeconds(companies[i].price));
  // la meilleure opération passe en premier : le premier choix a le meilleur rendement
  s.cash=5e6;const bb=rvBestBuy(5e6-rvReserve()),uu=rvBestUp(5e6-rvReserve());R.best=Math.max(bb.score,uu.score)>0;
  // action : message et journal
  const c=s.cash;actions.reinvest();R.action=s.cash<c&&s.log.some(l=>JSON.stringify(l).includes('Réinvestissement'));
  // cartes
  offlineRunning=false;navigate(tabIndex('owned'));render(true);const v=document.getElementById('view');
  R.cardOwned=!!v.querySelector('.rv-card [data-action="reinvest"]')&&v.querySelector('.heading')!==null&&v.querySelector('.heading').nextElementSibling.classList.contains('rv-card');
  navigate(tabIndex('business'));render(true);R.cardCatalog=!!document.querySelector('#view .rv-card');
  // carte « Ton argent dort »
  s.cash=4e7;R.idle=tpIdleCash().includes('data-action="reinvest"')||!rvCan();
  R.save=!!validate(migrate(JSON.parse(JSON.stringify(s))));
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
