const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,100))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const r=await p.evaluate(async()=>{
  s=fresh(); s.seed=11; s.cash=5e7; session=true; s.paused=true; for(let i=0;i<8;i++)s.tech[i]=true; ensureV4();
  const stats={flipsSold:0,flipsLost:0};
  const norm=h=>h.replace(/ (width|height|style)="[^"]*"/g,'');
  const mism=[];
  for(let round=0;round<40;round++){
   extRefresh(); const E=s.v4.ext, rb=E.reno.bucket, ab=E.angel.bucket;
   for(let k=0;k<RENO_LISTINGS;k++){try{actions.renoBuy(k,rb)}catch(e){}}
   for(let k=0;k<ANGEL_PITCHES;k++){try{actions.angelInvest(k,ab)}catch(e){}}
   for(let i=0;i<8;i++){try{actions.patentFile(i)}catch(e){}}
   for(let i=0;i<8;i++)for(let j=0;j<3;j++){try{actions.patentLicense(i,j)}catch(e){}}
   for(let i=0;i<600;i++)step(true);
   for(let i=E.reno.projects.length-1;i>=0;i--){const before=E.reno.projects[i];try{const c=s.cash;actions.renoSell(i);(s.cash>c?0:0)}catch(e){}}
   if(round%10===0){for(const id of ['flip','angel','patents']){navigate(tabIndex(id));render(true);const d=document.createElement('div');d.innerHTML=hubNav()+pages[id]();if(norm(d.innerHTML)!==norm(document.getElementById('view').innerHTML))mism.push(id+'@'+round);}}
  }
  const E=s.v4.ext;
  return {t:s.t,cash:Math.round(s.cash),worth:Math.round(worth()),finite:Number.isFinite(worth()),reno:{sold:E.reno.sold,profit:Math.round(E.reno.profit)},patents:{earned:Math.round(E.patents.earned),items:E.patents.items.length},angel:{wins:E.angel.wins,losses:E.angel.losses,realized:Math.round(E.angel.realized),open:E.angel.stakes.length},morphMismatch:mism,logLen:s.log.length,ledger:s.ledger.length};
 });
 console.log(JSON.stringify(r,null,1));
 await p.evaluate(()=>{ s.paused=true; s.cash=3e6; ensureV4(); extRefresh(); navigate(tabIndex('flip')); });
 await p.waitForTimeout(300); await p.evaluate(()=>window.scrollTo(0,520)); await p.screenshot({path:'flip2.png'});
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
