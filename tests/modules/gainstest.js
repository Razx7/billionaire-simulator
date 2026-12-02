/* Gains flottants : un « +X » apparaît quand les liquidités montent, puis disparaît. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),n=()=>document.querySelectorAll('.gain-float').length;
  offlineRunning=true;s=fresh();s.seed=9;s.cash=1000;session=true;s.paused=false;ensureV4();for(let k=0;k<5;k++)step();offlineRunning=false;
  navigate(tabIndex('income'));render(true);header();
  gainTick();s.cash+=1500;gainTick();
  R.up=n()===1&&/^\+/.test(document.querySelector('.gain-float').textContent);
  gfPrev=null;gainTick();s.cash-=500;gainTick();R.noneDown=n()===1;
  s.paused=true;gainTick();s.cash+=900;gainTick();R.paused=n()===1;
  await wait(1800);R.gone=n()===0;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
