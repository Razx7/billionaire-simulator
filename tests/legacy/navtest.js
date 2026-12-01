const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:800}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,100))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{s=fresh();s.cash=1e7;session=true;s.paused=true;for(let i=0;i<4;i++){try{buyBusiness(i)}catch(e){}}save();navigate(tabIndex('dashboard'));});
 // couverture : chaque page appartient à un domaine, une seule fois
 const cov=await p.evaluate(()=>{const all=tabs.map(t=>t[0]);const inHub=HUBS.flatMap(h=>h[3].map(x=>x[0]));return {tabs:all.length,inHubs:inHub.length,missing:all.filter(i=>!inHub.includes(i)),dup:inHub.filter((i,k)=>inHub.indexOf(i)!==k),unknown:inHub.filter(i=>!all.includes(i))};});
 console.log('couverture:',JSON.stringify(cov));
 // clics réels : domaine -> onglet -> mémoire de la dernière page du domaine
 await p.click('.hubs button[data-hub="markets"]'); await p.waitForTimeout(150);
 let st=await p.evaluate(()=>({tab,hubCurrent:document.querySelector('.hubs [aria-current]')?.dataset.hub,sub:document.querySelector('.subtab[aria-current]')?.textContent}));
 console.log('clic Marchés →',JSON.stringify(st));
 await p.click('.subtab:has-text("Découvert")'); await p.waitForTimeout(150);
 st=await p.evaluate(()=>({tab,sub:document.querySelector('.subtab[aria-current]')?.textContent}));
 console.log('onglet Découvert →',JSON.stringify(st));
 await p.click('.hubs button[data-hub="bank"]'); await p.waitForTimeout(100); await p.click('.hubs button[data-hub="markets"]'); await p.waitForTimeout(150);
 st=await p.evaluate(()=>({tab}));
 console.log('retour sur Marchés (mémorise la dernière page) →',JSON.stringify(st));
 // raccourcis clavier et liens internes
 await p.keyboard.press('Alt+2'); await p.waitForTimeout(100); console.log('Alt+2 →',await p.evaluate(()=>tab));
 await p.evaluate(()=>{dispatch('go',tabIndex('rivalry'))}); await p.waitForTimeout(100); console.log('lien interne vers Rivalités →',await p.evaluate(()=>({tab,hub:document.querySelector('.hubs [aria-current]')?.dataset.hub})));
 // pour chaque page : l'onglet courant est bien marqué, une seule fois
 const bad=await p.evaluate(()=>{const o=[];for(const t of tabs){navigate(tabIndex(t[0]));const n=document.querySelectorAll('.subtab[aria-current]').length;const hubs=document.querySelectorAll('.hubs [aria-current]').length;if(t[0]!=='home'&&(n!==1||hubs!==1))o.push(t[0]+':'+n+'/'+hubs);}return o;});
 console.log('pages sans onglet/domaine actif unique:',bad.length?bad:'aucune');
 // mode compact + mobile
 await p.evaluate(()=>{dispatch('collapseNav');navigate(tabIndex('owned'));}); await p.waitForTimeout(250); await p.screenshot({path:'ui/n-compact.png'});
 await p.evaluate(()=>{dispatch('collapseNav');});
 await p.setViewportSize({width:390,height:800}); await p.evaluate(()=>{navigate(tabIndex('owned'));window.scrollTo(0,0);}); await p.waitForTimeout(250); await p.screenshot({path:'ui/n-mob1.png'});
 await p.click('#menu'); await p.waitForTimeout(250); await p.screenshot({path:'ui/n-mob2.png'});
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
