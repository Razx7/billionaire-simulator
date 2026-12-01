const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:800}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,100))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{s=fresh();s.cash=5e7;session=true;s.paused=true;for(let i=0;i<12;i++){try{buyBusiness(i)}catch(e){}}for(let i=0;i<12;i++)if(s.businesses[i])s.businesses[i].level=3;s.paused=false;for(let i=0;i<600;i++)step(true);s.paused=true;save();navigate(tabIndex('owned'));});
 // Mes sociétés : sélectionner une autre société dans la liste, puis filtrer
 const n=await p.evaluate(()=>document.querySelectorAll('.md-row').length);
 await p.click('.md-row >> nth=2'); await p.waitForTimeout(200);
 console.log('Mes sociétés :',JSON.stringify(await p.evaluate(()=>({rows:document.querySelectorAll('.md-row').length,selected:document.querySelector('.md-row.selected strong')?.textContent,detail:document.querySelector('#company-panel h2')?.textContent,sameCompany:document.querySelector('.md-row.selected strong')?.textContent===document.querySelector('#company-panel h2')?.textContent.split(' · ')[0],closeHidden:getComputedStyle(document.querySelector('[data-action="closeCompany"]')).display}))));
 await p.selectOption('#fleetFilter','loss'); await p.waitForTimeout(150);
 console.log('Filtre « en déficit » :',await p.evaluate(()=>document.querySelectorAll('.md-row').length),'ligne(s) sur',n);
 await p.selectOption('#fleetFilter','all');
 await p.click('.md-detail button[data-action="companyTab"][data-i="1"]'); await p.waitForTimeout(150);
 console.log('Onglet « Prix et implantation » du détail :',await p.evaluate(()=>!!document.getElementById('officePrice')));
 // Production
 await p.evaluate(()=>navigate(tabIndex('logistics'))); await p.waitForTimeout(150);
 console.log('Production :',JSON.stringify(await p.evaluate(()=>({sections:document.querySelectorAll('.flow-stage').length,nodes:document.querySelectorAll('.flow-node').length,tiles:document.querySelectorAll('.tiles .card').length,note:!!document.querySelector('p.muted.section')}))));
 await p.click('.flow-node button[data-action="focusFirm"] >> nth=0'); await p.waitForTimeout(200);
 console.log('« Configurer » ouvre Mes sociétés :',await p.evaluate(()=>tab));
 // Recherche
 await p.evaluate(()=>navigate(tabIndex('search'))); await p.waitForTimeout(150);
 await p.click('.chip:has-text("Technologies")'); await p.waitForTimeout(150);
 let r=await p.evaluate(()=>({chip:document.querySelector('.chip.on')?.textContent,rows:document.querySelectorAll('.result-row').length,first:document.querySelector('.result-row strong')?.textContent}));
 console.log('Recherche catégorie Technologies :',JSON.stringify(r));
 await p.fill('#globalSearchInput','robot'); await p.waitForTimeout(250);
 r=await p.evaluate(()=>({rows:document.querySelectorAll('.result-row').length,all:[...document.querySelectorAll('.chip')].map(c=>c.textContent).join(' | ')}));
 console.log('Recherche « robot » :',JSON.stringify(r));
 await p.click('.chip:has-text("Pages")'); await p.fill('#globalSearchInput','Découvert'); await p.waitForTimeout(250); 
 await p.click('.result-row >> nth=0'); await p.waitForTimeout(200);
 console.log('Un résultat « page » ouvre la bonne page :',await p.evaluate(()=>tab));
 // Barre du bas : supprimée
 console.log('Barre du bas supprimée :',JSON.stringify(await p.evaluate(()=>({element:!!document.getElementById('quick-dock'),boutonsMissionRapide:[...document.querySelectorAll('button')].filter(e=>/Mission rapide/.test(e.textContent)).length}))));
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
