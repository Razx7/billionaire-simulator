/* Tableaux → cartes : catalogue, recherche… en cartes ; listes de cours/classement/casino inchangées ; mobile = cartes partout (≥ 4 col.). */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const setup=()=>{offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();s.t=2e6;for(let k=0;k<2000;k++)step();offlineRunning=false;};
 await p.evaluate(setup);
 const R=await p.evaluate(async()=>{
  const R={};
  navigate(tabIndex('business'));render(true);
  const t=document.querySelector('#view table.cards');
  R.cards=!!t&&t.querySelectorAll('tbody tr').length>=15;
  R.labels=[...t.querySelectorAll('tbody tr:first-child td')].filter(td=>td.dataset.label).length>=4;
  R.title=!!t.querySelector('td.c-title')&&!!t.querySelector('td.c-act button');
  R.display=getComputedStyle(t.querySelector('tbody')).display==='grid'&&getComputedStyle(t.querySelector('thead')).display==='none';
  R.color=!!t.querySelector('tr[style*="--cc"]');
  // l'action d'un bouton fonctionne toujours (acheter une société)
  const btn=t.querySelector('td.c-act button:not(:disabled)');btn.click();await new Promise(r=>setTimeout(r,200));
  R.buy=/Entreprise créée/.test(document.getElementById('toast-stack').textContent);
  // pages laissées en tableau
  const keep=[];for(const id of ['stock','crypto','accounts','rank','roulette']){navigate(tabIndex(id));render(true);if(document.querySelector('#view table.cards'))keep.push(id);}
  R.keep=keep;
  // pas de rendu en double : un second render ne duplique ni classes ni attributs
  navigate(tabIndex('research'));render(true);render(true);const r=document.querySelector('#view table.cards');R.idem=!!r&&r.querySelectorAll('tr.c-wide').length===0;
  return R;
 }).catch(e=>({ERR:e.message}));
 // mobile : cartes partout
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const m=await ctx.newPage();
 await m.goto('file://'+url); await m.waitForSelector('html[data-ready]'); await m.evaluate(setup);
 const M=await m.evaluate(async()=>{navigate(tabIndex('rivalry'));render(true);await new Promise(r=>setTimeout(r,100));
  const t=[...document.querySelectorAll('#view table')].find(x=>x.querySelectorAll('thead th').length>=4);
  return {rival:!!t&&t.classList.contains('cards'),wide:document.documentElement.scrollWidth<=innerWidth+1};});
 R.mobRival=M.rival;R.mobWide=M.wide;
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.cards&&R.labels&&R.title&&R.display&&R.color&&R.buy&&R.keep.length===0&&R.idem&&R.mobRival&&R.mobWide&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
