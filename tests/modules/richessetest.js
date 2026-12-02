/* Ambiance selon la richesse : palier de fortune → body[data-tier] et décor. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  R.tiers=[0,5e5,1e6,5e7,1e8,9e8,1e9,1e10,9e11,1e12,1e15].map(wealthTier).join()==='0,0,1,1,2,2,3,4,4,5,5';
  R.named=WEALTH_TIERS.length===6;
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();offlineRunning=false;
  navigate(tabIndex('income'));render(true);
  applyWealthTier();R.tier3=document.body.dataset.tier==='3';
  R.glow=getComputedStyle(document.body,'::before').position==='fixed';
  const ban=document.querySelector('#view .heading.ban');
  R.sweep=!!ban&&getComputedStyle(ban,'::after').animationName==='tierSweep';
  s.cash=2;s.businesses=[];s.estates=[];applyWealthTier();R.low=document.body.dataset.tier==='0';
  R.noSweepLow=!ban||getComputedStyle(ban,'::after').animationName!=='tierSweep';
  s.cash=5e12;applyWealthTier();R.top=document.body.dataset.tier==='5';
  offlineRunning=true;s.cash=2;applyWealthTier();offlineRunning=false;R.offlineKeeps=document.body.dataset.tier==='5';
  session=false;applyWealthTier();R.cleared=document.body.dataset.tier===undefined;
  // la page reste cliquable (le halo ne capte pas les clics)
  R.pe=getComputedStyle(document.body,'::before').pointerEvents==='none';
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
