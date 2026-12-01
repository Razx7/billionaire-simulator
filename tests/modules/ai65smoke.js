const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  const inp=(id,v)=>{let e=document.getElementById(id);if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e);}e.value=v;};
  s=fresh();s.seed=31;s.cash=3e9;session=true;s.paused=true;ensureV4(); inp('aiQty',50); inp('aiDataQty',3000);
  // pages avant fondation
  for(const k of ['ailab','aimarket','aiinfra','aimodels','aitalent','aifund']) T('pre '+k,()=>{const h=pages[k]();if(/undefined|NaN/.test(h))throw Error('undefined/NaN');});
  aiDraft.name='Lab Test'; actions.aiFound(); const e=aiLab();
  e.talent.res=12;
  T('dc',()=>{aiBuild={country:0,tier:1,cool:1,contract:2};actions.aiBuildDC();});
  s.t=100*DAY; aiDaily();
  T('chips',()=>actions.aiBuyChips(e.dcs[0].id,0));
  T('data',()=>{aiBuyData(1,3000);aiBuyData(2,3000);aiBuyData(3,500);});
  for(let L=0;L<5;L++){ T('train L'+L,()=>{aiSel.line=L;actions.aiTrain(0);}); 
   for(let d=0;d<400&&e.run;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();}
   const m=e.models.find(x=>x.status==='eval'); if(m)T('pub L'+L,()=>actions.aiPublish(m.id,L===1?1:0)); }
  R.lives=e.models.filter(m=>m.status==='live').map(m=>[m.name,m.line,m.open,Math.round(m.q)]);
  const live=e.models.find(m=>m.status==='live'&&!m.open);
  T('refine',()=>{aiSel.line=live.line;actions.aiRefine(live.id);}); for(let d=0;d<300&&e.run;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();}
  T('distill',()=>actions.aiDistill(e.models.find(m=>m.status==='live'&&m.cls>=1)?.id||0));
  for(let d=0;d<300&&e.run;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();}
  R.kinds=e.models.map(m=>m.kind+':'+m.status+':'+Math.round(m.q)+':'+m.eff);
  T('red',()=>actions.aiRed(live.id)); T('openT',()=>actions.aiOpenToggle(live.id)); T('openT2',()=>actions.aiOpenToggle(live.id));
  for(const [L,q,cls] of [[0,82,2],[2,78,2]]){const old=aiLineLive(e,L);if(old)old.status='retired';e.models.unshift({id:e.mseq++,name:'Syn'+L,cls,status:'live',C:1,prog:1,startT:0,endT:0,q,est:q,dataV:1,dataQ:50,synth:0,web:0,launchT:1,revenue:0,regress:0,setbacks:0,nextCp:11,line:L,open:0,kind:'new',parent:0,eff:1,red:0});}
  e.fin.ema=3e6;e.cloud.uc=2000;
  // 3 ans de jeu
  for(let d=0;d<1100;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();}
  R.x={offers:e.x.offers.length,cand:e.x.cand.length,news:e.x.news.length,stats:e.x.stats,lead:!!e.x.bt.lead,ransom:!!e.x.ransom,stake:e.x.fund.stake};
  T('hire',()=>actions.aiStarHire(e.x.cand[0].id)); T('hire2',()=>actions.aiStarHire(e.x.cand[0].id));
  T('offer',()=>{const o=e.x.offers.find(o=>{const m=aiLineLive(e,o.line);return m&&m.q>=o.qmin&&(!o.excl||!m.open);});if(!o)throw Error('aucune offre signable');actions.aiOfferAccept(o.id);});
  T('raise',()=>actions.aiRaise(10)); R.val=Math.round(aiValuation(e));
  T('buyback',()=>actions.aiBuyback(5));
  T('lobby',()=>actions.aiLobby(1));
  T('chip',()=>{aiChipSel={gen:2,partner:1,budget:2};e.talent.res=30;actions.aiChipStart();}); for(let d=0;d<900&&e.x.chip.phase===1;d++){s.t+=DAY;s.cash=Math.max(s.cash,1e9);aiDaily();} R.chip=e.x.chip;
  T('chipBuy',()=>actions.aiBuyChips(e.dcs[0].id,2));
  if(e.x.bt.lead)T('lead',()=>actions.aiLeadFund());
  if(e.x.ransom)T('ransom',()=>actions.aiRansomPay());
  for(const k of ['ailab','aimarket','aiinfra','aimodels','aitalent','aifund']) T('post '+k,()=>{const h=pages[k]();if(/undefined|NaN/.test(h))throw Error('undefined/NaN '+(h.match(/.{40}(undefined|NaN).{20}/)||[''])[0]);});
  T('alerts',()=>aiAlerts());
  // persistance
  const a=JSON.stringify(e.x); const js=JSON.stringify(s); s=JSON.parse(js); ensureV4(); x5Checked=new WeakSet(); ensureX5(); const c=JSON.stringify(s.v4.x5.x);
  R.persist=a===c; if(a!==c){const A=JSON.parse(a),C=JSON.parse(c);R.pd=Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(C[k]));}
  T('worth',()=>{R.worth=Math.round(worth());});
  T('buyout',()=>{const e2=aiLab();e2.x.fund.buyout={amt:5e8,until:s.t+DAY*5,from:1,cool:0};actions.aiBuyoutOk();R.afterBuyout=aiLab().id.founded;});
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R,null,1)); console.log(errs); await b.close();
})();
