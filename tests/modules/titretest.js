const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1300,height:800}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 const R={};
 // 1) en test automatisé (webdriver) l'écran est ignoré : le jeu reste jouable sans clic
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]');
 R.auto=await p.evaluate(()=>!document.getElementById('title'));
 await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=9;s.cash=2e7;s.profile.group='Groupe Test';session=true;ensureV4();for(let k=0;k<600;k++)step();offlineRunning=false;save();});
 await p.waitForTimeout(300);
 // 2) avec ?titre : intro puis menu
 await p.goto('file://'+url+'?titre=1'); await p.waitForSelector('html[data-ready]');
 R.shown=await p.evaluate(()=>!!document.getElementById('title')&&getComputedStyle(document.getElementById('title')).display!=='none'&&document.getElementById('sidebar').inert===true);
 await p.waitForSelector('#title.ti-ready',{timeout:9000});
 R.menu=await p.evaluate(()=>[...document.querySelectorAll('#title .ti-btn')].map(b=>b.textContent.trim().split('\n')[0]).length===4&&document.querySelectorAll('#tiSlots .ti-slot').length===4);
 R.summary=await p.evaluate(()=>/Groupe Test/.test(document.getElementById('tiCont2').textContent)&&!document.getElementById('tiContinue').disabled);
 await p.waitForTimeout(500);   // le focus est posé 350 ms après l'affichage du menu
 R.focus=await p.evaluate(()=>document.activeElement&&document.activeElement.id==='tiContinue');
 R.pct=await p.evaluate(()=>/100/.test(document.getElementById('tiPct').textContent));
 // 3) Continuer ferme l'écran et rend la main au jeu
 await p.click('#tiContinue'); await p.waitForFunction(()=>!document.getElementById('title'),null,{timeout:3000});
 R.closed=await p.evaluate(()=>!document.getElementById('sidebar').inert&&!document.querySelector('body>main').inert&&!(document.getElementById('quick-dock')||{}).inert);
 // 4) clavier : Entrée passe l'intro puis continue
 await p.goto('file://'+url+'?titre=1'); await p.waitForSelector('html[data-ready]');
 await p.keyboard.press('Enter'); await p.waitForSelector('#title.ti-ready',{timeout:3000});
 await p.keyboard.press('Enter'); await p.waitForFunction(()=>!document.getElementById('title'),null,{timeout:3000});
 R.keys=true;
 // 5) nouvelle partie dans l'écran titre (emplacement 2)
 await p.goto('file://'+url+'?titre=1'); await p.waitForSelector('#title.ti-ready',{timeout:9000});
 p.on('dialog',d=>d.accept());
 await p.click('[data-ti="new"]'); await p.waitForSelector('#tiForm');
 R.form=await p.evaluate(()=>document.querySelectorAll('#tiForm input[name=tiLogo]').length===LOGOS.length&&LOGOS.length>=24&&document.querySelectorAll('#tiForm input[name=tiMode]').length===5&&document.querySelector('#tiForm .ti-cash').hidden===true);
 await p.fill('#tiForm [name=tiName]','Alex'); await p.fill('#tiForm [name=tiGroup]','Empire Nova'); await p.check('#tiForm input[name=tiLogo][value="✦"]'); await p.check('#tiForm input[name=tiMode][value="expert"]'); await p.check('#tiForm input[name=tiSlot][value="2"]');
 await p.keyboard.press('Escape'); R.back=await p.evaluate(()=>!document.getElementById('title').classList.contains('ti-newmode'));
 await p.click('[data-ti="new"]'); await p.waitForSelector('#tiForm');
 await p.fill('#tiForm [name=tiGroup]','Empire Nova'); await p.check('#tiForm input[name=tiMode][value="hardcore"]'); await p.check('#tiForm input[name=tiSlot][value="2"]'); await p.check('#tiForm input[name=tiLogo][value="♛"]');
 await p.click('#tiForm button[type=submit]'); await p.waitForFunction(()=>!document.getElementById('title'),null,{timeout:4000});
 R.created=await p.evaluate(()=>s.profile.group==='Empire Nova'&&s.profile.logo==='♛'&&s.profile.mode==='hardcore'&&slot==='2'&&session===true&&(()=>{try{validate(migrate(JSON.parse(JSON.stringify(s))));return true;}catch(e){return false;}})());
 // 6) petit écran : pas de débordement horizontal
 await p.setViewportSize({width:390,height:844}); await p.goto('file://'+url+'?titre=1'); await p.waitForSelector('#title.ti-ready',{timeout:9000});
 R.mobile=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById('tiContinue').getBoundingClientRect().right<=innerWidth);
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length; console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
