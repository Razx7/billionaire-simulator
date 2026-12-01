const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  s=fresh();s.seed=3;s.cash=1e9;session=true;s.paused=true;ensureV4(); cas().table=5; casinoBet=1000;
  const inp=document.createElement('input');inp.id='casinoBet';inp.value='1000';document.body.appendChild(inp);
  R.start=cas().ach.length;
  for(let i=0;i<60;i++){T('vp',()=>{actions.vpDeal();actions.vpDraw();});}
  R.afterVP=cas().ach.slice();
  // sept jeux
  T('rou',()=>{rouBets=[{k:'red',amt:1000}];actions.rouSpin&&actions.rouSpin();});
  T('bj',()=>{actions.bjDeal();});T('slots',()=>actions.slotsSpin&&actions.slotsSpin());T('bac',()=>{actions.bacPlay&&actions.bacPlay(0);});T('ch',()=>{actions.chDeal();actions.chFold();});
  // ruine
  s.cash=1000; casinoBet=1000; document.getElementById('casinoBet').value='1000';
  for(let i=0;i<400&&s.cash>=1;i++){T('ruin',()=>{actions.vpDeal();actions.vpDraw();});}
  R.ruinUnlocked=cas().ach.includes('ruin');
  navigate(tabIndex('casino'));render(true); R.pageAch=/Succès du casino/.test(document.body.innerText);
  // persistance et assainissement
  const a=cas().ach.slice(); const js=JSON.parse(JSON.stringify(s)); js.v4.x4.casino.ach=a.concat(['hack','first','<img src=x>',5]); s=js; ensureV4(); x4Checked=new WeakSet(); R.sanit=cas().ach.slice().sort().join()===Array.from(new Set(a)).sort().join();
  R.total=cas().ach.length;
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs); await b.close();
})();
