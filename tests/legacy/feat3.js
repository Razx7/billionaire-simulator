const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,140))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(async()=>{
  const R={}; offlineRunning=true;
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=5e8;session=true;s.paused=true;ensureV4();for(let i=0;i<12;i++){try{buyBusiness(i)}catch(e){}}for(let i=0;i<12;i++)if(s.businesses[i])s.businesses[i].level=3;x3Refresh();};
  // ---------- 1. Actifs en difficulté
  fresh0(); const D=s.v4.x3.distress; s.cycle=3;
  let seen=0,kinds={biz:0,estate:0},disc=[],lotsEver=[];
  for(let d=1;d<=2000;d++){ s.t=d*DAY; const before=D.lots.length; distressDaily(); if(D.lots.length>before){seen++; const l=D.lots[D.lots.length-1]; kinds[l.kind]++; disc.push(1-l.price/l.est); lotsEver.push({...l});} D.lots=[]; }
  R.distress={daysSimulated:2000,lotsInKrach:seen,rate:+(seen/2000).toFixed(3),kinds,discountMean:+(disc.reduce((a,b)=>a+b,0)/disc.length).toFixed(2),discountRange:[+Math.min(...disc).toFixed(2),+Math.max(...disc).toFixed(2)]};
  s.cycle=0; let seen2=0; for(let d=2001;d<=4000;d++){ s.t=d*DAY; const before=D.lots.length; distressDaily(); if(D.lots.length>before)seen2++; D.lots=[]; } R.distress.lotsInGrowth=seen2;
  // rival liquidation hook
  s.t=100000; D.lots=[]; const rid=90; Object.assign(s.rivals[rid],{cash:0,biz:5e6,estate:2e6,equity:0,debt:5e8,failed:false}); s.log=[]; rivalStep(0);
  R.rivalHook={failed:s.rivals[rid].failed,lots:D.lots.length,from:D.lots[0]?.from,why:D.lots[0]?.why,name:D.lots[0]&&distressName(D.lots[0])};
  // achat : société et bien immobilier, valeur réelle vs prix, dette cachée
  const gains=[],hidden=[]; let boughtBiz=0,boughtEst=0;
  for(let k=0;k<60;k++){ fresh0(); s.cycle=3; s.t=500+k*37; D.lots=[]; const h=n=>hash32(777+k,s.t,n); const l=distressMake(h,-1,'faillite',0,600); if(!l)continue; const w0=worth(),c0=s.cash; try{actions.distressBuy(l.id); const dw=worth()-w0; gains.push(dw); if(l.kind==='biz'){boughtBiz++; if(l.loan>0)hidden.push(l.loan/l.est);}else boughtEst++; }catch(e){R.buyErr=e.message} }
  R.distressBuy={bought:{biz:boughtBiz,estate:boughtEst},worthDeltaMean:Math.round(gains.reduce((a,b)=>a+b,0)/gains.length),positive:gains.filter(g=>g>0).length+' / '+gains.length,lossMin:Math.round(Math.min(...gains)),hiddenLoanShare:+(hidden.length/Math.max(1,boughtBiz)).toFixed(2)};
  fresh0(); D.lots=[]; const l1=distressMake(n=>hash32(5,5,n),-1,'faillite',0,600); s.t+=700; distressDaily(); try{actions.distressBuy(l1.id)}catch(e){R.expired=e.message}
  // ---------- 2. Commerce international
  fresh0(); let T=s.v4.x3.trade; s.t=0;
  const allSpreads=[]; for(const g of [0,1,2,3,4,5]){ const ps=countries.map((_,c)=>tradePrice(g,c)); allSpreads.push({g:TRADE_GOODS[g][0],min:+Math.min(...ps).toFixed(1),max:+Math.max(...ps).toFixed(1),ratio:+(Math.max(...ps)/Math.min(...ps)).toFixed(2)}); }
  R.tradePrices=allSpreads;
  const bestM=[],typM=[]; for(let t=0;t<20000;t+=700){ s.t=t; for(let g=0;g<6;g++){ const r=tradeBestRoutes(g,false); bestM.push(r[0][2]); typM.push(r[4][2]); } }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length; R.tradeMargins={best:+mean(bestM).toFixed(3),fifth:+mean(typM).toFixed(3),maxBest:+Math.max(...bestM).toFixed(3),minBest:+Math.min(...bestM).toFixed(3)};
  s.t=1000; fresh0(); T=s.v4.x3.trade; s.t=1000; x3Refresh(); const setv=(id,v)=>{let e=document.getElementById(id);if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e);}e.value=v;};
  const best=tradeBestRoutes(2,false)[0]; tradeDraft={g:2,from:best[0],to:best[1],ins:'0'}; const cap=tradeShipCap(T); setv('tradeAmount',cap);
  const w0=worth(),c0=s.cash; actions.tradeShip(); R.ship={costWithFees:Math.round(c0-s.cash),worthDelta:Math.round(worth()-w0),inTransit:T.shipments.length,dur:T.shipments[0].arrive-s.t,expectedMargin:+best[2].toFixed(3)};
  try{actions.tradeShip();actions.tradeShip();actions.tradeShip();}catch(e){R.slotErr=e.message}
  try{setv('tradeAmount',cap*10);T.shipments=T.shipments.slice(0,1);actions.tradeShip()}catch(e){R.capErr=e.message}
  try{tradeDraft.to=tradeDraft.from;setv('tradeAmount',500);actions.tradeShip()}catch(e){R.sameErr=e.message}
  // profits sur 400 expéditions (routes variées, assurance ou non)
  let tot=0,costTot=0,losses=0,n=0,prof=[]; 
  for(let k=0;k<400;k++){ fresh0(); s.t=300+k*211; x3Refresh(); const g=k%6, routes=tradeBestRoutes(g,false), r=routes[k%5]; tradeDraft={g,from:r[0],to:r[1],ins:k%2?'1':'0'}; const T2=s.v4.x3.trade; const amt=Math.round(T2.cap/2); setv('tradeAmount',amt); actions.tradeShip(); const sh=T2.shipments[0]; s.t=sh.arrive+DAY; const cb=s.cash; tradeDaily(); const rev=s.cash-cb; tot+=rev-sh.cost; costTot+=sh.cost; n++; prof.push((rev-sh.cost)/sh.cost); if(T2.lost)losses++; }
  R.tradeSim={shipments:n,meanReturnPerShipment:+(tot/costTot).toFixed(3),pillaged:losses,winRate:+(prof.filter(x=>x>0).length/n).toFixed(2),p10:+prof.sort((a,b)=>a-b)[Math.floor(n*.1)].toFixed(2),p90:+prof[Math.floor(n*.9)].toFixed(2)};
  // pression de marché : deux envois consécutifs sur la même route
  fresh0(); s.t=2000; x3Refresh(); const rt=tradeBestRoutes(1,false)[0]; tradeDraft={g:1,from:rt[0],to:rt[1],ins:'0'}; const m1=tradeMargin(1,rt[0],rt[1],false); setv('tradeAmount',tradeShipCap(s.v4.x3.trade)); actions.tradeShip(); const m2=tradeMargin(1,rt[0],rt[1],false); R.pressure={marginBefore:+m1.toFixed(3),marginAfterOneShipment:+m2.toFixed(3)};
  // blocus
  s.v4.disruption={region:regionOfCountry(rt[0]),until:s.t+9999,label:'Blocus test'}; const sh0=s.v4.x3.trade.shipments[0]; s.t=sh0.arrive+DAY; const cashB=s.cash; tradeDaily(); R.blockade={delayed:s.v4.x3.trade.shipments[0]?.delayed,stillAtSea:s.v4.x3.trade.shipments.length,cashChange:Math.round(s.cash-cashB)}; s.v4.disruption={region:-1,until:0,label:''};
  // flotte
  fresh0(); const cf=s.cash; try{actions.tradeFleet();R.fleet={level:s.v4.x3.trade.fleet,cost:Math.round(cf-s.cash),slots:tradeSlots(s.v4.x3.trade)}}catch(e){R.fleetErr=e.message}
  // ---------- 4. Studio de production
  fresh0(); const S=s.v4.x3.studio; setv('studioType',0); setv('studioTier',1);
  const wS=worth(),cS=s.cash; actions.studioStart(); R.studioStart={cost:Math.round(cS-s.cash),worthDelta:Math.round(worth()-wS),name:S.projects[0].name,state:S.projects[0].state};
  s.t+=studioTypes[0].dev+1; studioDaily(); R.preview={state:S.projects[0].state,signal:S.projects[0].signal};
  const pc=s.cash; actions.studioMarket(0); actions.studioMarket(0); R.market={mkt:S.projects[0].mkt,spent:Math.round(pc-s.cash)};
  actions.studioLaunch(0); R.release={state:S.projects[0].state,cls:studioClasses[S.projects[0].cls],total:Math.round(S.projects[0].total),cost:Math.round(S.projects[0].cost)};
  const cr=s.cash; for(let d=0;d<60;d++){s.t+=DAY;studioDaily();} R.run={received:Math.round(s.cash-cr),projects:S.projects.length,history:S.history.length,profit:Math.round(S.profit)};
  try{actions.studioStart();actions.studioStart();actions.studioStart();actions.studioStart()}catch(e){R.studioMax=e.message}
  const ab=S.projects[0]; const cb2=s.cash; actions.studioCancel=actions.studioCancel; 
  // Monte Carlo : rendement par type, budget et marketing
  const MC={}; const real=confirmOp; 
  for(const type of [0,1,2]) for(const tier of [0,1,2]) for(const mk of [0,3]){
   let sum=0,cost=0,N=3000,classes=[0,0,0,0];
   for(let k=0;k<N;k++){ const pr={type,tier,name:'x',state:'preview',start:k*13+type*7,devEnd:0,previewUntil:0,tailEnd:0,cost:1000,spent:mk*100,mkt:mk,q:hash32(x3Salt()+601,k,type*10+tier+300),signal:3,total:0,paid:0,cls:-1}; studioRelease(pr); sum+=pr.total; cost+=1000+pr.spent; classes[pr.cls]++; }
   MC[studioTypes[type].n+' · '+studioTiers[tier][0]+(mk?' · campagne ×3':'')]={retour:+(sum/cost).toFixed(2),flop:+(classes[0]/N).toFixed(2),carton:+(classes[3]/N).toFixed(2)};
  }
  R.studioMC=MC;
  // ---------- pages, import hostile, aller-retour, rendu incrémental
  fresh0(); actions.studioStart(); x3Refresh(); const pages3=[]; 
  for(const id of ['distress','trade','studio']){ navigate(tabIndex(id)); const h=document.getElementById('view').innerHTML; pages3.push(id+':'+h.length); }
  R.pages=pages3;
  const norm=h=>h.replace(/ (width|height|style)="[^"]*"/g,''); const mism=[]; for(const id of ['distress','trade','studio']){ navigate(tabIndex(id)); for(let i=0;i<40;i++)step(true); render(true); const d=document.createElement('div'); d.innerHTML=hubNav()+pages[id](); if(norm(d.innerHTML)!==norm(document.getElementById('view').innerHTML))mism.push(id);} R.morphMismatch=mism;
  const raw=encodeSave(s); const back=validate(decodeSave(raw)); R.roundTrip={studio:back.v4.x3.studio.projects.length,keys:Object.keys(back.v4.x3)};
  s.v4.x3={distress:{lots:[{kind:'biz',item:99999,level:99,stress:-5,loan:'x',price:NaN,until:'a'},{kind:'hack'}],seq:'z'},trade:{fleet:99,shipments:[{g:99,from:-5,to:'q',units:NaN,cost:1e30}],press:[{g:1,c:1,v:77}]},studio:{projects:[{state:'run',type:9,tier:-4,name:'<img src=x onerror=1>',total:-1,cls:99},{state:'evil'}],history:'nope'}};
  ensureV4(); const x=s.v4.x3; R.sanitized={lots:x.distress.lots.map(l=>({item:l.item,level:l.level,stress:l.stress,loan:l.loan,price:l.price})),fleet:x.trade.fleet,ship:x.trade.shipments,press:x.trade.press,proj:x.studio.projects.map(q=>({name:q.name,type:q.type,tier:q.tier,cls:q.cls,total:q.total})),finite:Number.isFinite(worth())};
  return R;
 });
 console.log(JSON.stringify(R,null,1)); console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
