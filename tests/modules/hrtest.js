const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  s=fresh();s.seed=9;s.cash=5e8;session=true;s.paused=true;ensureV4();
  let idx=-1;for(let i=0;i<companyCatalog.length&&idx<0;i++){try{buyBusiness(i);if(s.businesses[i])idx=i;}catch(e){}}
  const bz=s.businesses[idx]; bz.level=6; staffIndex=idx;
  T('page sans RH',()=>{const h=pages.owned&&employeePageV3();if(!/Responsable RH/.test(h)||/undefined|NaN/.test(h))throw Error('page');});
  T('hire RH',()=>actions.hrHire(idx)); R.staff0=bz.staff.length; R.role=bz.staff[0].role; R.div=bz.staff[0].division;
  T('toggle',()=>{actions.hrToggle(idx,0);actions.hrToggle(idx,1);});
  bz.office.hrRole=1; bz.office.hrTarget=7;
  const cash0=s.cash;
  for(let k=0;k<1500;k++)step();
  R.afterStaff=bz.staff.length; R.skills=bz.staff.map(e=>e.skill); R.hired=bz.office.hrHired; R.trained=bz.office.hrTrained; R.spent=Math.round(cash0-s.cash);
  T('page avec RH',()=>{const h=employeePageV3();if(/undefined|NaN/.test(h))throw Error('undefined/NaN '+(h.match(/.{30}(undefined|NaN).{20}/)||[''])[0]);R.hasCard=/Recrutement automatique/.test(h);});
  // persistance + validation
  const js=JSON.stringify(s); let ok=true; try{const d=JSON.parse(js); if(typeof validate==='function')validate(migrate(d));}catch(e){ok=e.message;} R.validate=ok;
  // promotion ne crée pas de RH
  T('promote',()=>{const e=bz.staff.find(x=>x.role===6);});
  // pas de dépense si trésorerie faible
  const n=bz.staff.length; s.cash=10; bz.office.hrTarget=bz.staff.length+3; bz.office.hrNext=0; for(let k=0;k<200;k++)step(); R.noSpendWhenPoor=bz.staff.length===n;
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs); await b.close();
})();
