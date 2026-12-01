const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const out=[];
 for(const f of process.argv.slice(2)){
  const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+f);
  const r=await p.evaluate(()=>{
   x6Legacy=true; s=fresh(); s.seed=123456789; s.cash=1e13; session=true;
   for(let i=0;i<companies.length;i++){try{buyBusiness(i);}catch(e){}}
   for(let i=0;i<jobs.length;i++){try{startJob(i)}catch(e){}}
   const t0=performance.now(); for(let i=0;i<14400;i++)step(true);
   return {ms:Math.round(performance.now()-t0),worth:worth(),cash:s.cash,t:s.t,seed:s.seed,xp:s.xp,logs:s.log.length,lux:luxuries.length,jobs:jobs.length};
  });
  out.push(JSON.stringify(r)+' errs='+errs.join('|')); await p.close();
 }
 console.log(out.join('\n')); await b.close();
})();
