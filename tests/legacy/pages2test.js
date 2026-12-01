const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:800}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,100))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{s=fresh();s.seed=4;s.cash=5e7;session=true;s.paused=true;for(let i=0;i<3;i++){try{buyBusiness(i)}catch(e){}}for(let i=0;i<3;i++)s.businesses[i].level=3;save();navigate(tabIndex('staff'));});
 // Employés : recruter, puis voir l'équipe apparaître
 const n0=await p.evaluate(()=>s.businesses[staffIndex].staff.length);
 await p.click('tbody button[data-action="recruitToggle"]:not([disabled]) >> nth=0'); await p.waitForTimeout(200);
 await p.click('button[data-action="recruitQty"][data-i="3"]'); await p.waitForTimeout(150);
 const label3=await p.evaluate(()=>document.querySelector('button[data-action="recruitToggle"]:not([disabled])')?.textContent);
 await p.click('tbody button[data-action="recruitToggle"]:not([disabled]) >> nth=0'); await p.waitForTimeout(200);
 console.log('Employés :',JSON.stringify(await p.evaluate(a=>({avant:a,apres:s.businesses[staffIndex].staff.length,rosterRows:document.querySelectorAll('input[data-hr]').length,effectif:document.querySelector('.tiles .card strong')?.textContent}),n0)),'bouton ×3 =',label3);
 await p.click('button[data-action="hrFocus"] >> nth=0'); await p.waitForTimeout(150);
 console.log('Détail d’un salarié :',await p.evaluate(()=>!!document.querySelector('.panel-v3 #employeeOp')||!!document.getElementById('employeeOp')));
 // Catalogue : créer une société depuis le tableau, filtrer
 await p.evaluate(()=>navigate(tabIndex('business'))); await p.waitForTimeout(150);
 const rows=await p.evaluate(()=>document.querySelectorAll('tbody tr').length); const own0=await p.evaluate(()=>s.businesses.filter(Boolean).length);
 await p.click('tbody button[data-action="firm"][data-j="1"]:not([disabled]) >> nth=3'); await p.waitForTimeout(200);
 console.log('Catalogue :',JSON.stringify({lignes:rows,sociétésAvant:own0,sociétésAprès:await p.evaluate(()=>s.businesses.filter(Boolean).length)}));
 await p.fill('#catalogSearch','banque'); await p.waitForTimeout(250);
 console.log('Catalogue filtré « banque » :',await p.evaluate(()=>[...document.querySelectorAll('tbody tr td:first-child strong')].map(e=>e.textContent)));
 await p.fill('#catalogSearch',''); await p.waitForTimeout(150);
 // Recherche : financer une technologie accessible
 await p.evaluate(()=>{catalogFilter='';listingMode='all';navigate(tabIndex('research'));}); await p.waitForTimeout(150);
 const lab0=await p.evaluate(()=>s.lab.length);
 await p.click('tbody button[data-action="tech"]:not([disabled]) >> nth=0'); await p.waitForTimeout(200);
 console.log('Recherche :',JSON.stringify(await p.evaluate(a=>({projetsAvant:a,projetsApres:s.lab.length,lignes:document.querySelectorAll('tbody tr').length}),lab0)));
 // Banque : livret, placement à terme, DCA, prêt
 await p.evaluate(()=>navigate(tabIndex('bank'))); await p.waitForTimeout(150);
 await p.fill('#livretAmount','1500'); await p.click('button[data-action="livretDeposit"]'); await p.waitForTimeout(200);
 await p.fill('#termAmount','800'); await p.click('button[data-action="term"]'); await p.waitForTimeout(200);
 await p.click('button[data-action="toggleDCA"]'); await p.waitForTimeout(150);
 console.log('Banque :',JSON.stringify(await p.evaluate(()=>({livret:s.v4.livretA,placement:!!s.fixedSaving,dca:s.v4.dca.active,sections:[...document.querySelectorAll('h2.section')].map(h=>h.textContent)}))));
 // Comptabilité : détail lisible
 await p.evaluate(()=>navigate(tabIndex('accounts'))); await p.waitForTimeout(150);
 console.log('Relevé, colonne détail :',await p.evaluate(()=>[...document.querySelectorAll('.card.section table tbody tr td:last-child')].slice(0,4).map(e=>e.textContent)));
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
