const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(async()=>{
  const R={}; offlineRunning=true;
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=1e13;session=true;s.paused=true;ensureV4();casinoBet=0;rouBets=[];rouPrev=[];for(const k in casLast)casLast[k]=null;};
  const setBet=v=>{casinoBet=v;let e=byId('casinoBet');if(e)e.value=v;};
  const rtp=(game,n)=>{const [a,b]=cas().per[game];return +(b/a).toFixed(4);};
  // 1. pages
  fresh0(); R.pages={};
  for(const id of ['casino','roulette','blackjack','slots','baccarat','vpoker','craps']){ try{navigate(tabIndex(id));render(true);R.pages[id]=byId('view').innerText.length;}catch(e){R.pages[id]='ERR '+e.message;} }
  // 2. roulette RTP
  fresh0(); setBet(1000);
  for(let i=0;i<200000;i++){rouBets=[{k:100,amt:1000}];actions.rouSpin();}
  R.rouRed=rtp('rou'); 
  fresh0(); for(let i=0;i<200000;i++){rouBets=[{k:17,amt:1000},{k:106,amt:500}];actions.rouSpin();} R.rouMix=rtp('rou');
  // controlled spin : numéro plein
  fresh0(); casinoRand=n=>17%n; rouBets=[{k:17,amt:100},{k:100,amt:100},{k:109,amt:100}]; // 17 noir, colonne 2
  const c0=s.cash; actions.rouSpin(); R.rouCtl={n:casLast.rou.n,pay:casLast.rou.pay,delta:s.cash-c0}; // 3600 + 0 + 0 (17%3=2 -> col2 only if code 110) 
  casinoRand=undefined; 
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R,null,1)); console.log('errors',errs);
 await b.close();
})();
