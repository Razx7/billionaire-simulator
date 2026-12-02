/* Squelettes de chargement : démarrage, graphique sans données, vue Empire, encart vide. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url,{waitUntil:'domcontentloaded'});
 const R={};
 R.html=await p.evaluate(()=>!!document.querySelector('html')&&document.body.innerHTML.includes('sk-page'));   // squelette présent dans le HTML source
 await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 R.replaced=await p.evaluate(()=>!document.querySelector('#view .sk-page[aria-busy]'));   // remplacé par la vraie page
 Object.assign(R,await p.evaluate(()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();offlineRunning=false;
  R.page=/sk-title/.test(skeletonPage())&&(skeletonPage(3,1).match(/sk-block/g)||[]).length===4;
  // graphique : peu de points → squelette ; beaucoup → rien
  s.history=s.history.slice(0,1);navigate(tabIndex('accounts'));render(true);
  const c=document.querySelector('#view .chart');R.emptyOn=!!c&&c.classList.contains('sk-empty');
  R.label=!!c&&getComputedStyle(c,'::after').content.includes('arrivent');
  s.t=2e6;offlineRunning=true;for(let k=0;k<2000;k++)step();offlineRunning=false;
  navigate(tabIndex('accounts'));render(true);const c2=document.querySelector('#view .chart');
  R.emptyOff=!!c2&&!c2.classList.contains('sk-empty')&&(seriesData().points||[]).length>=2;
  navigate(tabIndex('empire'));render(true);
  R.empire=!!document.querySelector('.empire-wrap')&&getComputedStyle(document.querySelector('.empire-wrap')).backgroundImage.includes('gradient');
  return R;
 }).catch(e=>({ERR:e.message})));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&R.html&&R.replaced&&R.page&&R.emptyOn&&R.label&&R.emptyOff&&R.empire&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
