/* Badge de prestige : pastille romaine sur la couronne du profil. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  offlineRunning=true;s=fresh();s.seed=9;s.cash=500;session=true;s.paused=true;ensureV4();offlineRunning=false;
  navigate(tabIndex('income'));render(true);chromeTick();prestigeBadgeTick();
  R.none=!document.getElementById('spRank')&&!document.getElementById('sideProfile').title;
  s.prestige=2;chromeTick();prestigeBadgeTick();
  const bd=document.getElementById('spRank');
  R.roman=!!bd&&bd.textContent==='II'&&document.getElementById('sideProfile').dataset.rank==='2';
  R.tip=/Dynastie rang 2 \/ 6/.test(document.getElementById('sideProfile').title)&&/100 Md/.test(document.getElementById('sideProfile').title);
  R.once=document.querySelectorAll('#spRank').length===1;prestigeBadgeTick();R.stable=document.getElementById('spRank')===bd;
  await wait(700);   // fin de l'animation d'apparition
  const r=bd.getBoundingClientRect(),c=document.querySelector('#sideProfile .sp-crown').getBoundingClientRect();
  R.pos=r.width>=18&&r.right>c.right-2&&r.bottom>c.bottom-2;   // dans l'angle de la couronne
  s.prestige=6;prestigeBadgeTick();R.max=document.getElementById('spRank').textContent==='VI'&&/maximal/.test(document.getElementById('sideProfile').title);
  s.prestige=0;prestigeBadgeTick();R.removed=!document.getElementById('spRank');
  s.prestige=12;prestigeBadgeTick();R.old=document.getElementById('spRank').textContent==='XII';
  document.body.classList.add('nav-compact');s.prestige=3;prestigeBadgeTick();R.compact=getComputedStyle(document.getElementById('spRank')).display!=='none';document.body.classList.remove('nav-compact');
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
