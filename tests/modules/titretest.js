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
 // 5) petit écran : pas de débordement horizontal
 await p.setViewportSize({width:390,height:844}); await p.goto('file://'+url+'?titre=1'); await p.waitForSelector('#title.ti-ready',{timeout:9000});
 R.mobile=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById('tiContinue').getBoundingClientRect().right<=innerWidth);
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length; console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
