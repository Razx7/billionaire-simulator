const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1280,height:800}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
 await p.addInitScript(()=>{window.__long=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__long.push(Math.round(e.duration)))).observe({entryTypes:['longtask']});}catch(e){}});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(async()=>{ s=fresh(); s.seed=42; s.cash=5e9; session=true; for(let i=0;i<20;i++){try{buyBusiness(i)}catch(e){}} for(let i=0;i<5;i++){try{mortgage(i)}catch(e){}} save();
   s.stamp=Date.now()-14400*1000; localStorage.setItem(KEY,encodeSave(s)); for(let i=0;i<100&&(idbFlushing||idbPending.size);i++)await new Promise(r=>setTimeout(r,20)); await new Promise(r=>{idbDB.close();const q=indexedDB.deleteDatabase('billionaire-simulator');q.onsuccess=q.onerror=r;}); });
 const t0=Date.now();
 await p.reload();
 await p.waitForSelector('#catchup',{timeout:3000}).then(()=>console.log('overlay shown')).catch(()=>console.log('NO overlay'));
 const mid=await p.evaluate(()=>({inert:document.querySelector('main').inert,pct:document.getElementById('catchup-pct')?.textContent}));
 console.log('mid',JSON.stringify(mid));
 await p.waitForSelector('#catchup',{state:'detached',timeout:60000});
 console.log('catch-up total ms',Date.now()-t0);
 const r=await p.evaluate(()=>({t:s.t,rep:!!offlineReport,msg:offlineMessage,long:window.__long,inert:document.querySelector('main').inert,saved:JSON.stringify(Object.keys(localStorage)),stamp:Date.now()-s.stamp}));
 console.log(JSON.stringify(r));
 // visit all tabs
 const n=await p.evaluate(()=>tabs.length);
 for(let i=0;i<n;i++){ await p.evaluate(i=>navigate(i),i); }
 await p.screenshot({path:'shot.png'});
 console.log('errors:',errs.length?errs.join('\n'):'none');
 await b.close();
})();
