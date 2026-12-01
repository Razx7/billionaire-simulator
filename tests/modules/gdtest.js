const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  localStorage.removeItem('billionaire-guide-v1'); gd.seen=null; gd.hidden=false;
  s=fresh();s.seed=3;s.cash=5e5;session=true;s.paused=true;ensureV4();
  navigate(tabIndex('dashboard'));render(true);
  R.card0=/Parcours de démarrage · 0 \/ 10/.test(document.body.innerText); R.next0=/Décrocher ton premier contrat/.test(document.body.innerText);
  gd.last=0;gdCheck(); R.seeded=gd.seen.length;
  // progression
  s.stats.jobs=1; gd.last=0; gdCheck(); R.seenAfterJob=gd.seen.join();
  let idx=-1;for(let i=0;i<companyCatalog.length&&idx<0;i++){try{buyBusiness(i);if(s.businesses[i])idx=i;}catch(e){}}
  gd.last=0; gdCheck(); render(true); R.card1=/Parcours de démarrage · 2 \/ 10/.test(document.body.innerText)||document.body.innerText.match(/Parcours de démarrage · \d+/)[0];
  R.nextAfter=(document.body.innerText.match(/Prochaine étape\s+([^\n]+)/)||[])[1];
  // masquer / réafficher
  actions.gdHide(); render(true); R.hidden=!/Parcours de démarrage ·/.test(document.body.innerText); R.showBtn=/Réafficher le parcours/.test(document.body.innerText);
  actions.gdShow(); render(true); R.shown=/Parcours de démarrage ·/.test(document.body.innerText);
  // tout fini => carte disparue
  s.stats.jobs=20; s.saving=100; s.hold[0]={qty:1,stake:0,basis:1}; s.estates[0]={country:0,level:0,factor:1,lease:false,empty:0}; mp.room='BS-TEST'; s.cash=1e12;
  const e=aiLab(); e.id.founded=1; e.id.name='X'; s.businesses[idx].staff.push(makeEmployee(0,idx,0));
  gd.last=0;gdCheck(); render(true); R.allDone=!/Parcours de démarrage ·/.test(document.body.innerText);
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs);
 await p.screenshot({path:'shots/gd-done.png'});
 await p.evaluate(()=>{gd.hidden=false;gd.seen=null;mp.room='';s=fresh();s.seed=3;session=true;s.paused=true;ensureV4();navigate(tabIndex('dashboard'));render(true);});
 await p.screenshot({path:'shots/gd-new.png'});
 await b.close();
})();
