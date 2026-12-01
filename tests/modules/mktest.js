const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1360,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  s=fresh();s.seed=12;s.cash=2e6;session=true;s.paused=true;ensureV4();
  navigate(tabIndex('stock'));render(true); R.empty=/Aucune position pour l’instant/.test(document.body.innerText); R.tiles0=document.querySelectorAll('.mk-tile').length;
  for(let k=0;k<400;k++)T('step',()=>step());
  for(const i of [0,3,7,12,20,40])T('buy'+i,()=>{document.getElementById('tradeQty')||(()=>{const e=document.createElement('input');e.id='tradeQty';e.value='50';document.body.appendChild(e);})();document.getElementById('tradeQty').value='50';marketIndex=i;actions.buy(i);});
  for(let k=0;k<300;k++)T('step',()=>step());
  navigate(tabIndex('stock'));render(true);
  R.tiles=document.querySelectorAll('.mk-tile').length; R.held=document.querySelectorAll('.mk-tile.held').length; R.donut=!!document.querySelector('.mk-donut'); R.spark=document.querySelectorAll('.mk-pos .mk-spark').length;
  R.bad=/undefined|NaN/.test(document.getElementById('view').innerText);
  actions.mkMode(1); R.posMode=document.querySelectorAll('.mk-tile').length;
  actions.mkMode(2); R.favMode=document.querySelectorAll('.mk-tile').length; actions.mkMode(0);
  const tile=document.querySelectorAll('.mk-tile')[5]; tile.click(); R.selected=marketIndex;
  mkLive(); R.live='ok';
  navigate(tabIndex('crypto'));render(true); R.cryptoTiles=document.querySelectorAll('.mk-tile').length; R.cryptoBad=/undefined|NaN/.test(document.getElementById('view').innerText);
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs);
 await p.evaluate(()=>{navigate(tabIndex('stock'));render(true);});
 await p.screenshot({path:'shots/mk-desktop.png',fullPage:false});
 await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>render(true)); console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));
 await b.close();
})();
