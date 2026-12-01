const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  const R={}; offlineRunning=true;
  s=fresh();s.cash=5e8;session=true;s.paused=true;ensureV4();
  R.pages={}; for(const id of ['ailab','aiinfra','aimodels','aitalent']){try{navigate(tabIndex(id));render(true);R.pages[id]=byId('view').innerText.length;}catch(e){R.pages[id]='ERR '+e.message+' '+(e.stack||'').split('\n')[1];}}
  const err=fn=>{try{fn();return 'ok';}catch(e){return e.message;}};
  R.noName=err(()=>actions.aiFound());
  aiDraft.name='Prométhée Labs'; R.found=err(()=>actions.aiFound()); R.lab=aiLab().id;
  R.pages2={}; for(const id of ['ailab','aiinfra','aimodels','aitalent']){try{navigate(tabIndex(id));render(true);R.pages2[id]=byId('view').innerText.length;}catch(e){R.pages2[id]='ERR '+e.message+' '+(e.stack||'').split('\n')[1];}}
  R.build=err(()=>actions.aiBuildDC()); R.dcs=aiLab().dcs.length;
  s.t+=40*DAY; R.chips=err(()=>{byId('view'); actions.aiBuyChips(1,0);}); 
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R,null,1)); console.log('errors',errs); await b.close();
})();
