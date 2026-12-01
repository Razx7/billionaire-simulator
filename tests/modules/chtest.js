const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate((N)=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  s=fresh();s.seed=3;s.cash=1e12;session=true;s.paused=true;ensureV4();
  cas().table=5; casinoBet=100;
  const inp=document.createElement('input');inp.id='casinoBet';inp.value='100';document.body.appendChild(inp);
  // pages
  navigate(tabIndex('chold'));render(true); R.page0=/Casino Hold/.test(document.body.innerText);
  // une main avec rendu UI
  T('deal',()=>actions.chDeal()); render(true); R.decisionUI=/Relancer/.test(document.body.innerText)&&/Se coucher/.test(document.body.innerText);
  // persistance à mi-main
  const js=JSON.stringify(s); s=JSON.parse(js); ensureV4(); R.persistHand=!!cas().ch&&cas().ch.cards.length===9;
  T('call',()=>actions.chCall()); render(true); R.resultUI=/Toi ·/.test(document.body.innerText);
  T('deal2',()=>actions.chDeal()); T('fold',()=>actions.chFold()); render(true); R.foldUI=/couché/.test(document.body.innerText);
  T('double-fold',()=>{try{actions.chFold();}catch(e){R.noHandErr=e.message;}});
  // simulation
  const c=cas(); const w0=c.per.ch[0], p0=c.per.ch[1]; let antes=0, calls=0, wins=0,nq=0,push=0,lose=0, cash0=s.cash;
  for(let i=0;i<N;i++){
   actions.chDeal(); const h=cas().ch; antes+=h.ante;
   const five=h.cards.slice(0,2).concat(h.cards.slice(4,7));
   if(chAdviceText(five).call){actions.chCall();calls++;const l=casLast.ch;if(l.res==='win')wins++;else if(l.res==='nq')nq++;else if(l.res==='push')push++;else lose++;}else actions.chFold();
  }
  R.N=N; R.edgePerAnte=-(s.cash-cash0)/antes; R.callRate=calls/N; R.noQ=nq/calls; R.win=wins/calls; R.push=push/calls; R.lose=lose/calls;
  R.wagered=Math.round(c.per.ch[0]-w0); R.returnOnWagered=(c.per.ch[1]-p0)/(c.per.ch[0]-w0);
  // fonds insuffisants pour le call
  s.cash=150; casinoBet=100; document.getElementById('casinoBet').value='100'; T('deal3',()=>{try{actions.chDeal();R.guard3x='accepté (bug)';}catch(e){R.guard3x=e.message;}});
  return R;
 },Number(process.argv[3]||300000)).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs); await b.close();
})();
