const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1500,height:1000}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'))); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; s=fresh();s.seed=14;s.cash=4e7;session=true;s.paused=true;ensureV4();
  for(let k=0;k<1500;k++){try{step();}catch(e){}}
  s.holding=true;
  navigate(tabIndex('rank'));render(true);
  const R={rows:document.querySelectorAll('.rk-row').length,pod:document.querySelectorAll('.rk-pod').length,bins:document.querySelectorAll('.rk-bin').length,bad:/undefined|NaN/.test(document.getElementById('view').innerText),tbl:!!document.querySelector('.table table')};
  actions.rkSel(0);R.detail=/Rang n° 1/.test(document.getElementById('rkDetail').innerText);actions.rkScale(1);R.log=document.querySelectorAll('.rk-row').length;actions.rkSel(-1);R.me=/toi/.test(document.getElementById('rkDetail').innerText);
  navigate(tabIndex('rivalry'));render(true);
  R.bub=document.querySelectorAll('circle.rv-b').length;R.rbad=/undefined|NaN/.test(document.getElementById('view').innerText);
  const d=document.querySelectorAll('circle.rv-b')[5];d.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));R.tip=!document.getElementById('rvTip').hidden;
  d.dispatchEvent(new MouseEvent('click',{bubbles:true}));R.sel=rv.sel>=0&&/Menace/.test(document.getElementById('view').innerText);
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs);
 await p.evaluate(()=>{navigate(tabIndex('rank'));render(true);});await p.screenshot({path:'/tmp/rk.png',fullPage:true});
 await p.evaluate(()=>{navigate(tabIndex('rivalry'));render(true);});await p.screenshot({path:'/tmp/rv.png',fullPage:true});
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>render(true));console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));
 await b.close();
})();
