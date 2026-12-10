/* Licences en direct : le compte à rebours avance sans action du joueur et le bouton se dégrise à l'échéance. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();offlineRunning=false;
  // une activité dont la licence tombe dans quelques minutes de jeu
  const i=companies.findIndex(c=>permitSeconds(c[1])>s.t+200&&permitSeconds(c[1])<s.t+3700);
  const base=companies[i][1],at=permitSeconds(base);
  s.t=at-130;                                   // 130 s avant l'échéance
  navigate(tabIndex('business'));selectedCountry=selectedCountry;render(true);
  const sel=()=>document.querySelector('[data-permit="'+base+'"]');
  const before=sel();R.found=!!before;R.t0=before.textContent;
  R.btn0=before.closest('tr').querySelector('button[data-action="firm"]').disabled;
  s.paused=false;                               // le temps avance : 70 s plus tard le libellé doit changer sans re-rendu manuel
  for(let k=0;k<70;k++)step();
  await new Promise(r=>setTimeout(r,1300));
  R.t1=sel().textContent;R.moved=R.t1!==R.t0;
  for(let k=0;k<70;k++)step();                  // passage de l'échéance
  await new Promise(r=>setTimeout(r,1300));
  const after=sel();R.t2=after.textContent;R.open=/accessible/.test(R.t2);
  R.btn1=after.closest('tr').querySelector('button[data-action="firm"]').disabled;
  R.unlocked=R.btn0===true&&R.btn1===false;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.found&&R.moved&&R.open&&R.unlocked&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
