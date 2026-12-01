const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=31;s.cash=3e8;session=true;s.paused=true;ensureV4();aiDraft.name='Prométhée';actions.aiFound();navigate(tabIndex('friends'));render(true);});
 const before=await p.evaluate(()=>document.querySelector('main, #app, body').innerText.slice(0,200));
 await p.evaluate(()=>{document.getElementById('mpName').value='Moi';document.getElementById('mpRoom').value='bs-test9';actions.mpJoin();});
 await p.waitForTimeout(6000);
 const R=await p.evaluate(()=>({room:mp.room,err:mp.err,players:mp.players.map(x=>x.name),html:/Camille/.test(document.body.innerText),perf:/Orion Test/.test(document.body.innerText)}));
 await p.evaluate(()=>{navigate(tabIndex('ailab'));render(true);});
 R.league=await p.evaluate(()=>/Camille/.test(document.body.innerText));
 await p.evaluate(()=>{navigate(tabIndex('friends'));render(true);});
 await p.screenshot({path:'shots/mp-friends.png',fullPage:true});
 console.log(JSON.stringify(R),errs); await b.close();
})();
