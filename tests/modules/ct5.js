const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,150))});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  const R={}; offlineRunning=true; const real=casinoRand;
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=1e13;session=true;s.paused=true;ensureV4();casinoBet=0;rouBets=[];rouPrev=[];for(const k in casLast)casLast[k]=null;casinoRand=real;};
  const setBet=v=>{casinoBet=v;let e=byId('casinoBet');if(e)e.value=v;};
  // probabilités exactes vs simulation
  const bs=bacStats(); R.bacExact={P:+bs.P.toFixed(4),B:+bs.B.toFixed(4),T:+bs.T.toFixed(4),sum:+(bs.P+bs.B+bs.T).toFixed(6),edgeB:+(1-(bs.B*1.95+bs.T)).toFixed(4),edgeP:+(1-(bs.P*2+bs.T)).toFixed(4),edgeT:+(1-bs.T*9).toFixed(4)};
  let c={P:0,B:0,T:0}; for(let i=0;i<400000;i++){const r=bacPlayRound();c[['P','B','T'][r.win]]++;} R.bacSim={P:+(c.P/4e5).toFixed(4),B:+(c.B/4e5).toFixed(4),T:+(c.T/4e5).toFixed(4)};
  const ss=slotStats(); R.slotExact={rtp:+ss.rtp.toFixed(4),hit:+ss.hit.toFixed(4),jack:+ss.jack.toFixed(5)};
  const bj=bjStats(); R.bjExact={bust:+bj.bust.toFixed(4),nat:+bj.natural.toFixed(4),final:bj.final.map(x=>+x.toFixed(4)),sum:+(bj.bust+bj.natural+bj.final.reduce((a,b)=>a+b)).toFixed(6)};
  let bust=0,nat=0,N=300000; for(let i=0;i<N;i++){const d=[casinoRand(52),casinoRand(52)]; if(bjVal(d).t===21){nat++;continue;} while(bjVal(d).t<17)d.push(casinoRand(52)); if(bjVal(d).t>21)bust++;} R.bjSim={bust:+(bust/N).toFixed(4),nat:+(nat/N).toFixed(4)};
  // table sans limite : tout miser, jusqu'à la ruine
  fresh0(); cas().table=5; s.cash=1234567; const t0=s.cash; setBet(1); R.allInBtn=(()=>{navigate(tabIndex('slots'));render(true);return [...document.querySelectorAll('.chip-btn')].map(b=>b.textContent+':'+b.dataset.i).join(' | ');})();
  let rounds=0; casinoBet=s.cash; while(s.cash>=1&&rounds<1000){setBet(Math.floor(s.cash)); try{actions.slotSpin();}catch(e){R.stopErr=e.message;break;} rounds++;}
  R.ruine={rounds,cash:s.cash,lifeWagered:cas().life.wagered>0};
  // ruine à la roulette : tout sur le rouge
  fresh0(); cas().table=5; s.cash=100000; let r2=0; while(s.cash>=1&&r2<200){setBet(Math.floor(s.cash)); rouBets=[{k:100,amt:Math.floor(s.cash)}]; actions.rouSpin(); r2++;} R.rouRuine={rounds:r2,cash:s.cash};
  // tout miser sur une seule case de la roulette depuis l'interface
  fresh0(); cas().table=5; s.cash=777777; navigate(tabIndex('roulette')); render(true); casinoBet=777777; render(true); R.maxInput=byId('casinoBet').value;
  actions.rouBet(17); R.rouAll=rouBets[0].amt; R.rouOver=(()=>{try{actions.rouBet(100);return 'accepté';}catch(e){return e.message;}})();
  // table plafonnée : le plafond s'applique toujours
  fresh0(); cas().table=0; setBet(5e6); R.capped=(()=>{try{actions.slotSpin();return 'accepté';}catch(e){return e.message;}})();
  fresh0(); cas().table=5; setBet(5e6); R.unlimited=(()=>{try{actions.slotSpin();return 'accepté';}catch(e){return e.message;}})();
  // pages avec panneaux
  R.panels={}; for(const id of ['roulette','blackjack','slots','baccarat','vpoker','craps']){navigate(tabIndex(id));render(true);R.panels[id]=!!document.querySelector('.probbox');}
  return R;
 });
 console.log(JSON.stringify(R,null,1)); console.log('errors',errs); await b.close();
})();
