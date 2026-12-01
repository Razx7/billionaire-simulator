const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,120))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]');
 const out=await p.evaluate(async()=>{
  const R={};
  s=fresh(); s.seed=99; s.cash=2e6; session=true; s.paused=true; ensureV4();
  const w0=worth(); R.w0=Math.round(w0);
  // ---- RENO
  extRefresh(); const rl=[0,1,2,3,4].map(renoListing); R.listings=rl.map(l=>({t:properties[l.type][0],ask:Math.round(l.ask),disc:+l.disc.toFixed(2),cond:l.cond,dur:l.dur,margin:Math.round(l.mid-l.total)}));
  const b0=s.v4.ext.reno.bucket; actions.renoBuy(0,b0); actions.renoBuy(1,b0);
  R.afterBuy={cash:Math.round(s.cash),proj:s.v4.ext.reno.projects.length,worthDelta:Math.round(worth()-w0)};
  try{actions.renoBuy(0,b0)}catch(e){R.dupErr=e.message}
  try{actions.renoSell(0)}catch(e){R.earlySellErr=e.message}
  try{actions.renoBuy(2,b0+5)}catch(e){R.staleErr=e.message}
  s.paused=false; for(let i=0;i<2400;i++)step(true);
  R.reno=s.v4.ext.reno.projects.map(p=>({done:p.end<=s.t,luck:+p.luck.toFixed(2),carry:Math.round(p.carry)}));
  const cashB=s.cash; const n=s.v4.ext.reno.projects.length;
  for(let i=n-1;i>=0;i--)try{actions.renoSell(i)}catch(e){R.sellErr=e.message}
  R.renoResult={sold:s.v4.ext.reno.sold,profit:Math.round(s.v4.ext.reno.profit),cashDelta:Math.round(s.cash-cashB)};
  // ---- PATENTS
  R.techs={n:techs.length,minCost:Math.min(...techs.map(t=>t[1])),maxCost:Math.max(...techs.map(t=>t[1]))};
  s.tech[0]=true;s.tech[3]=true; const c0=s.cash;
  actions.patentFile(0); R.pf={fee:Math.round(c0-s.cash),status:patentStatus(patentItem(0))};
  try{actions.patentLicense(0,0)}catch(e){R.earlyLic=e.message}
  for(let i=0;i<260;i++)step(true);
  R.pf.status2=patentStatus(patentItem(0));
  actions.patentLicense(0,0);actions.patentLicense(0,1);actions.patentLicense(0,2);
  R.lic={n:patentItem(0).licences.length,rival:patentItem(0).licences[2].rival,perDay:Math.round(patentPerDay())};
  try{actions.patentLicense(0,1)}catch(e){R.dupLic=e.message}
  const rivalBiz=s.rivals[patentItem(0).licences[2].rival].biz, cb=s.cash;
  for(let i=0;i<300;i++)step(true);
  R.royal={earned:Math.round(s.v4.ext.patents.earned),cashGain:Math.round(s.cash-cb),rivalBizGain:Math.round(s.rivals[patentItem(0).licences[2]?.rival??0].biz-rivalBiz)};
  for(let i=0;i<1500;i++)step(true); R.afterTerm={lic:patentItem(0).licences.length};
  for(let i=0;i<6500;i++)step(true); R.expired={status:patentStatus(patentItem(0)),lic:patentItem(0).licences.length};
  const c1=s.cash; actions.patentFile(0); R.renew={fee:Math.round(c1-s.cash),status:patentStatus(patentItem(0))};
  // ---- ANGEL
  s.cash=5e5; extRefresh(); const ab=s.v4.ext.angel.bucket;
  R.pitches=[0,1,2,3].map(k=>{const q=angelPitch(k);return {n:q.name,ask:q.ask,eq:q.equity,stars:[q.team,q.market,q.product].join('')}});
  const w1=worth(); for(let k=0;k<4;k++)actions.angelInvest(k,ab);
  R.angelWorthDelta=Math.round(worth()-w1)+' (attendu: -frais 0)';
  try{actions.angelInvest(0,ab)}catch(e){R.angelDup=e.message}
  s.cash=1e8; for(let i=0;i<5000;i++){step(true);} 
  R.angel={open:s.v4.ext.angel.stakes.length,wins:s.v4.ext.angel.wins,losses:s.v4.ext.angel.losses,realized:Math.round(s.v4.ext.angel.realized)};
  // distribution : 6000 dossiers, EV par note moyenne
  const e=s.v4.ext; const buckets={}; let tot=0,N=0;
  for(let bb=0;bb<1500;bb++){e.angel.bucket=bb; for(let k=0;k<4;k++){const q=angelPitch(k);const avg=Math.round((q.team+q.market+q.product)/3);(buckets[avg]??=[0,0]);buckets[avg][0]+=q.kind==='fail'?(q.mult):q.mult;buckets[avg][1]++;tot+=q.mult;N++;}}
  R.evBySignals=Object.fromEntries(Object.entries(buckets).map(([a,[s_,n]])=>[a+'★ (n='+n+')','x'+(s_/n).toFixed(2)])); R.evAll='x'+(tot/N).toFixed(2);
  // ---- pages + sanitisation d'un import hostile
  const pagesOK=[];
  for(const id of ['flip','angel','patents']){navigate(tabIndex(id)); pagesOK.push(id+':'+document.getElementById('view').innerHTML.length);}
  R.pages=pagesOK;
  s.v4.ext={salt:'x',reno:{projects:[{type:99,paid:NaN,works:'a',start:-5,end:1e30,cond:9,luck:50}],taken:[1,1,'z',99]},patents:{items:[{tech:-1},{tech:0,licences:[{tier:7,end:'a'},{tier:1,rival:9999,end:5},{tier:1}]},{tech:0}]},angel:{stakes:[{kind:'hack<img>',amount:5},{kind:'ipo',name:'<img src=x onerror=1>',amount:1e30,mult:-3}]}};
  ensureV4(); const x=s.v4.ext;
  R.sanitized={proj:x.reno.projects,taken:x.reno.taken,items:x.patents.items.length,lic:x.patents.items[0]?.licences,stakes:x.angel.stakes.map(k=>({n:k.name,a:k.amount,m:k.mult})),finiteWorth:Number.isFinite(worth())};
  return R;
 });
 console.log(JSON.stringify(out,null,1)); console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
