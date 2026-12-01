const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext(); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 console.log('idbOK',await p.evaluate(()=>idbOK));
 const t1=await p.evaluate(async()=>{ s=fresh(); s.seed=7; s.cash=1e6; session=true; for(let i=0;i<500;i++)step(true); s.paused=true; save();
   for(let i=0;i<200;i++){ if(!idbFlushing&&idbPending.size===0)break; await new Promise(r=>setTimeout(r,20)); }
   const raw=await new Promise(res=>{const rq=indexedDB.open('billionaire-simulator',1);rq.onsuccess=()=>{const g=rq.result.transaction('saves').objectStore('saves').get(KEY);g.onsuccess=()=>res(g.result);}});
   return {t:s.t,idbHas:typeof raw==='string'&&raw===localStorage.getItem(KEY)}; });
 console.log('1 mirror written & identical to LS:',JSON.stringify(t1));
 // 2. localStorage vidé -> restauration depuis IndexedDB
 await p.evaluate(()=>{localStorage.clear();});
 await p.reload(); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 console.log('2 restored from IDB after LS wipe:',JSON.stringify(await p.evaluate(()=>({session,t:s.t,cash:Math.round(s.cash)}))));
 // 3. localStorage plein -> repli IndexedDB, au rechargement la copie la plus récente gagne
 const t3=await p.evaluate(async()=>{
   const orig=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(String(k).startsWith('billionaire-global-v2'))throw new DOMException('full','QuotaExceededError'); return orig.call(this,k,v); };
   s.paused=true; s.t+=1000; s.cash=777777; const r=save(); const toasts=document.getElementById('toast-stack').textContent;
   for(let i=0;i<200;i++){ if(!idbFlushing&&idbPending.size===0)break; await new Promise(r=>setTimeout(r,20)); }
   Storage.prototype.setItem=orig; return {saveReturned:r,storageOK,toast:toasts.slice(0,80)}; });
 console.log('3 LS full:',JSON.stringify(t3));
 await p.reload(); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 console.log('3b after reload newest wins:',JSON.stringify(await p.evaluate(()=>({t:s.t,cash:Math.round(s.cash)}))));
 // 4. IndexedDB indisponible -> comportement d'origine
 const p2=await ctx.newPage(); await p2.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{value:undefined});});
 await p2.goto('file://'+f); await p2.waitForSelector('html[data-ready]'); await p2.waitForFunction(()=>idbSettled,null,{timeout:6000});
 console.log('4 no IDB boots:',JSON.stringify(await p2.evaluate(()=>({idbOK,session,t:s.t}))));
 console.log('errors',errs);
 await b.close();
})();
