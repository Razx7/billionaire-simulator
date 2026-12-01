const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,120))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{ s=fresh(); s.seed=3; s.cash=3e6; session=true; s.tech[0]=true; s.tech[1]=true; s.tech[2]=true; save(); navigate(tabIndex('flip')); });
 // clics réels
 await p.click('button[data-action="renoBuy"]:not([disabled])');
 await p.waitForTimeout(200);
 console.log('after click buy:',await p.evaluate(()=>({proj:s.v4.ext.reno.projects.length,taken:s.v4.ext.reno.taken})));
 await p.screenshot({path:'ui-flip.png'});
 await p.evaluate(()=>navigate(tabIndex('angel')));
 await p.click('button[data-action="angelInvest"]:not([disabled])'); await p.waitForTimeout(200);
 await p.screenshot({path:'ui-angel.png'});
 await p.evaluate(()=>navigate(tabIndex('patents')));
 await p.click('button[data-action="patentFile"]:not([disabled])'); await p.waitForTimeout(200);
 await p.screenshot({path:'ui-patents.png'});
 // sauvegarde -> rechargement
 const before=await p.evaluate(()=>({proj:s.v4.ext.reno.projects.length,stakes:s.v4.ext.angel.stakes.length,patents:s.v4.ext.patents.items.length,cash:Math.round(s.cash),worth:Math.round(worth())}));
 await p.evaluate(()=>{s.paused=true;save();}); await p.reload(); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const after=await p.evaluate(()=>({proj:s.v4.ext.reno.projects.length,stakes:s.v4.ext.angel.stakes.length,patents:s.v4.ext.patents.items.length,cash:Math.round(s.cash),worth:Math.round(worth())}));
 console.log('save/load roundtrip:',JSON.stringify(before)==JSON.stringify(after)?'identique':JSON.stringify({before,after}));
 // rafraîchissement automatique de la page (5 s simulées) avec focus conservé
 const r=await p.evaluate(async()=>{ s.paused=false; navigate(tabIndex('patents')); const btn=document.querySelector('#view button[data-action]'); btn?.focus(); const h0=document.getElementById('view').innerHTML.length;
   for(let i=0;i<300;i++)step(true); lastTick=Date.now()-6000; syncTime(true); await new Promise(r=>setTimeout(r,100));
   return {status:patentStatus(patentItem(0)),focusKept:btn?document.activeElement===btn||!document.contains(btn):null,licenseBtn:!!document.querySelector('button[data-action="patentLicense"]')}; });
 console.log('auto refresh:',JSON.stringify(r));
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
