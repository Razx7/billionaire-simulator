const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,120))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(async()=>{
  const R={};
  const fresh0=()=>{s=fresh();s.seed=77;s.cash=5e8;session=true;s.paused=true;ensureV4();for(let i=0;i<14;i++){try{buyBusiness(i)}catch(e){}}for(let i=0;i<14;i++){const bb=s.businesses[i];if(bb){bb.level=4;}}for(let i=0;i<10;i++){try{actions.hire(i,1);actions.hire(i,2)}catch(e){}}};
  fresh0();
  // ---------- Rivalités
  const kinds={war:0,poach:0,offer:0}; let first={};
  const rv=s.v4.x2.rivalry;
  for(let d=1;d<=900;d++){ s.t=d*DAY; rivalDaily(); for(const ev of rv.events){ if(!first[ev.kind]){first[ev.kind]={...ev};} } while(rv.events.length){const ev=rv.events[0];kinds[ev.kind]++;rv.events.shift();} }
  R.rivalEvents={total900days:kinds,rate:+( (kinds.war+kinds.poach+kinds.offer)/900).toFixed(3)};
  // war effect
  s.t=1000000; rv.events=[]; const sec=companies[0].sector; const f0=rivalDemandFactor(sec);
  rv.events.push({id:90,kind:'war',rival:3,biz:0,sector:sec,born:s.t,until:s.t+900,amount:500,emp:0}); const f1=rivalDemandFactor(sec);
  const net0=(rv.events=[],businessFinance(s.businesses[0],0).net); rv.events.push({id:90,kind:'war',rival:3,biz:0,sector:sec,born:s.t,until:s.t+900,amount:500,emp:0}); const net1=businessFinance(s.businesses[0],0).net;
  R.war={factorBefore:f0,factorDuring:f1,netBefore:Math.round(net0),netDuring:Math.round(net1)};
  const cash0=s.cash; actions.rivalCounter(90); R.counter={cost:Math.round(cash0-s.cash),events:rv.events.length,won:rv.won};
  // poach
  const staffBefore=s.businesses[1].staff.length; rv.events.push({id:91,kind:'poach',rival:4,biz:1,sector:companies[1].sector,born:s.t,until:s.t+240,amount:800,emp:0}); s.t+=300; rivalDaily();
  R.poach={before:staffBefore,after:s.businesses[1].staff.length,lost:rv.lost,eventsLeft:rv.events.length};
  // offer accept
  const w0=worth(); const val2=businessValue(s.businesses[2],2); rv.events.push({id:92,kind:'offer',rival:5,biz:2,sector:companies[2].sector,born:s.t,until:s.t+300,amount:Math.round(val2*1.2),emp:0}); const c1=s.cash; actions.rivalAccept(92);
  R.offer={sold:s.businesses[2]===null,cashDelta:Math.round(s.cash-c1),worthDelta:Math.round(worth()-w0),valueWas:Math.round(val2)};
  // snipe
  s.t=0; s.v4.ext.reno.bucket=-1; extRefresh(); const hot=renoHotSet(); const before=hot.map(k=>!!renoSniped(k)); s.t=450; const after=hot.map(k=>!!renoSniped(k));
  R.snipe={hot,beforeSniped:before,after450s:after,other:[0,1,2,3,4].filter(k=>!hot.includes(k)).map(k=>!!renoSniped(k))};
  // ---------- Marchés publics
  fresh0(); x2Refresh(); const T=s.v4.x2.tenders; const offers=[0,1,2].map(tenderOffer);
  R.tenders={offers:offers.map(o=>({sector:o.sector,min:o.minLevel,dur:o.dur,elig:tenderEligible(o).length}))};
  let signed=false; for(let tb=0;tb<40&&!signed;tb++){ s.t=tb*900+5; x2Refresh(); for(let k=0;k<3;k++){const o=tenderOffer(k); const el=tenderEligible(o); if(el.length){ const sel=document.createElement('select'); sel.id='tenderCo'+k; sel.innerHTML='<option value="'+el[0]+'" selected>x</option>'; document.body.appendChild(sel); try{actions.tenderSign(k,T.bucket);signed=true;R.signedAt={bucket:tb,k,co:el[0],contract:{...T.contracts[0]}};}catch(e){R.signErr=e.message} sel.remove(); break;} } }
  const cb=s.cash; const done0=T.done; for(let i=0;i<5000;i++){s.paused=false;step(true);}
  R.tenderRun={done:T.done,failed:T.failed,earned:Math.round(T.earned),contracts:T.contracts.length,cashDelta:Math.round(s.cash-cb)};
  // subventions
  s.v4.esg=75; const gs=[0,1,2].map(grantStatus); R.grants=gs.map(g=>({n:g.name,ok:g.ok,amt:Math.round(g.amount),wait:g.wait}));
  try{const c2=s.cash;actions.grantClaim(0);R.grant0={gain:Math.round(s.cash-c2)};}catch(e){R.grantErr=e.message}
  try{actions.grantClaim(0)}catch(e){R.grantAgain=e.message}
  // ---------- Découvert & levier
  fresh0(); s.paused=true; const mk=i=>{ const el=(id,v)=>{let e=document.getElementById(id); if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e);} e.value=v;}; return el; };
  const setv=(id,v)=>{let e=document.getElementById(id); if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e);} e.value=v;};
  const A=0; const price0=s.market[A].price;
  const w1=worth(); setv('marginAsset',A);setv('marginSide','long');setv('marginAmount',5000);setv('marginLev',3); actions.marginOpen();
  setv('marginSide','short');setv('marginAmount',5000);setv('marginLev',2); actions.marginOpen();
  R.margin={positions:s.v4.x2.margin.positions.length,worthDeltaAtOpen:Math.round(worth()-w1),longDebt:s.v4.x2.margin.positions[0].debt,qty:s.v4.x2.margin.positions[0].qty};
  s.market[A].price=price0*1.10; const m1=s.v4.x2.margin.positions.map(p=>({side:p.side,pnl:Math.round(marginMetrics(p).pnl),ratio:+marginMetrics(p).ratio.toFixed(2)}));
  s.market[A].price=price0*.70; const m2=s.v4.x2.margin.positions.map(p=>({side:p.side,pnl:Math.round(marginMetrics(p).pnl),ratio:+marginMetrics(p).ratio.toFixed(2)}));
  R.marginMoves={up10:m1,down30:m2};
  const cc=s.cash; s.t+=DAY; marginDaily(); R.marginLiq={left:s.v4.x2.margin.positions.map(p=>p.side),calls:s.v4.x2.margin.calls,cashDelta:Math.round(s.cash-cc),realized:Math.round(s.v4.x2.margin.realized)};
  s.market[A].price=price0; if(s.v4.x2.margin.positions.length){const c3=s.cash;actions.marginClose(0);R.marginClose={payout:Math.round(s.cash-c3)};}
  try{setv('marginAmount',10);actions.marginOpen()}catch(e){R.marginErr1=e.message}
  try{setv('marginAmount',1e12);actions.marginOpen()}catch(e){R.marginErr2=e.message}
  // ---------- Salle des ventes
  fresh0(); s.t=1300; x2Refresh(); const AR=s.v4.x2.art; const lots=[0,1,2].map(artLot);
  R.lots=lots.map(l=>({est:Math.round(l.est),v:Math.round(l.v),lim:Math.round(l.lim),interest:artInterest[l.cls],shown:artInterest[l.shown],stars:l.sig}));
  setv('bid0',Math.round(lots[0].lim*0.5)); try{actions.auctionBid(0,AR.bucket)}catch(e){R.bidLose=e.message}
  const wa=worth(),ca=s.cash; setv('bid1',Math.round(lots[1].lim*1.5)); try{actions.auctionBid(1,AR.bucket); R.bidWin={paid:Math.round(ca-s.cash),premiumIncluded:true,items:AR.items.length,worthDelta:Math.round(worth()-wa),trueValue:Math.round(lots[1].v)};}catch(e){R.bidErr=e.message}
  try{actions.artSell(0)}catch(e){R.sellEarly=e.message}
  s.t+=400; const cs=s.cash; actions.artSell(0); R.sell={cashDelta:Math.round(s.cash-cs),realized:Math.round(AR.realized)};
  // ---------- Studio média
  fresh0(); x2Refresh(); const M=s.v4.x2.media; const repBefore=reputation(s.businesses[0]);
  actions.mediaLaunch(0); actions.mediaLaunch(2); R.media0={channels:M.channels.length,cap:M.cap};
  for(let i=0;i<4000;i++){s.paused=false;step(true);} s.paused=true;
  R.media1={aud:M.channels.map(c=>Math.round(c.audience*10)/10),revDay:M.channels.map(c=>mediaRevenueDay(c)),rep:Math.round(groupRep()),repBonus:+mediaBonus().toFixed(2),repDelta:+(reputation(s.businesses[0])-repBefore).toFixed(2),scandals:M.scandals};
  try{actions.mediaSponsor(0,0)}catch(e){R.sponsorErr=e.message}
  M.channels[0].audience=150; try{const cs2=s.cash;actions.mediaSponsor(0,1);R.sponsor={bonus:Math.round(s.cash-cs2)}}catch(e){R.sponsorErr2=e.message}
  actions.mediaUpgrade(1); actions.mediaContent(1);
  M.crisis={until:s.t+240,channel:0,before:M.channels[0].audience,cost:Math.round(M.cap*8)}; M.channels[0].audience*=.75; const au=M.channels[0].audience; actions.mediaCrisis(); R.crisis={audBefore:Math.round(au),after:Math.round(M.channels[0].audience)};
  // ---------- pages, import hostile, aller-retour
  const pg=[]; for(const id of ['rivalry','tenders','margin','auction','media']){navigate(tabIndex(id)); pg.push(id+':'+document.getElementById('view').innerHTML.length);} R.pages=pg;
  s.v4.x2={rivalry:{events:[{kind:'war',rival:99999,biz:-4,sector:99,until:'a'},{kind:'hack'}],seq:'x'},tenders:{contracts:[{i:99999,reward:NaN}],grants:'zzz'},margin:{positions:[{side:'long',i:99999,qty:-3,entry:0,collateral:NaN},{side:'evil'}]},art:{items:[{name:'<img src=x onerror=1>',paid:1e30}],taken:[9,9,'q']},media:{channels:[{type:9,level:99,audience:-5,sponsor:7}],crisis:{until:'x'}}};
  ensureV4(); const x=s.v4.x2; R.sanitized={rivEv:x.rivalry.events.length,rivSeq:x.rivalry.seq,ten:x.tenders.contracts,grants:x.tenders.grants,pos:x.margin.positions.length,art:x.art.items.map(i=>i.name),taken:x.art.taken,ch:x.media.channels,crisis:x.media.crisis,finite:Number.isFinite(worth())};
  return R;
 });
 console.log(JSON.stringify(R,null,1)); console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
