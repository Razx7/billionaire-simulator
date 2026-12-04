/* Menu principal « Luxe et prestige » (modules/menu-prestige.js) : habillage noir et or de l'écran titre.
   Vérifie : poussière d'or + carte de membre ajoutées une seule fois ; carte « Ta place est réservée » sans partie, puis groupe + fortune nette
   + jour avec une partie ; bouton principal doré (Continuer, ou Nouvelle partie sans partie) ; carte inclinée par la souris ;
   aucune réécriture de la carte quand rien ne change ; carte masquée et aucun débordement sur téléphone ; menu toujours utilisable. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(),errs=[],R={};
 const gold=el=>{const c=getComputedStyle(el).backgroundImage;return /gradient/.test(c)&&/247, 226, 166|227, 194, 122/.test(c);};
 // 1. sans partie
 let p=await b.newPage({viewport:{width:1280,height:760}});p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url+'?titre=1');await p.waitForSelector('#title.ti-ready',{timeout:15000});await p.waitForTimeout(1600);
 /* une seule page : aucune barre de défilement (colonne du menu, ni page derrière) */
 R.oneBar=await p.evaluate(()=>{const st=document.querySelector('#title .ti-stage');return st.offsetWidth-st.clientWidth===0&&innerWidth-document.documentElement.clientWidth===0&&getComputedStyle(document.documentElement).overflow==='hidden';});
 R.decor=await p.evaluate(()=>document.querySelectorAll('#title .mp-dust i').length===16&&document.querySelectorAll('#title .mp-card').length===1);
 R.cardEmpty=await p.evaluate(()=>/Ta place est réservée/.test(document.querySelector('.mp-card').textContent)&&getComputedStyle(document.querySelector('.mp-card')).display!=='none');
 R.newGold=await p.evaluate(new Function('return ('+gold+')(document.querySelector(\'#title [data-ti="new"]\'))'));
 await p.evaluate(()=>{tiRefresh();tiRefresh();});R.once=await p.evaluate(()=>document.querySelectorAll('#title .mp-card').length===1&&document.querySelectorAll('#title .mp-dust').length===1);
 await p.mouse.move(1200,100);await p.waitForTimeout(100);
 R.tilt=await p.evaluate(()=>{const c=document.querySelector('.mp-card');return c.style.getPropertyValue('--mx')!==''&&+c.style.getPropertyValue('--mx')>0.3;});
 // partie enregistrée
 await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=9;s.cash=2e7;s.profile.group='Maison Aurelius';session=true;ensureV4();for(let k=0;k<600;k++)step();offlineRunning=false;save();});
 await p.waitForTimeout(300);
 // 2. avec une partie
 await p.goto('file://'+url+'?titre=1');await p.waitForSelector('#title.ti-ready',{timeout:15000});await p.waitForTimeout(1600);
 R.cardSave=await p.evaluate(()=>{const t=document.querySelector('.mp-card').textContent;return /Maison Aurelius/.test(t)&&t.includes(compact(liveValues().net))&&/Jour \d+/.test(t);});
 R.contGold=await p.evaluate(new Function('return ('+gold+')(document.getElementById("tiContinue"))&&!document.getElementById("tiContinue").disabled'));
 R.quiet=await p.evaluate(async()=>{const c=document.querySelector('.mp-card');let n=0;const o=new MutationObserver(m=>n+=m.length);o.observe(c,{subtree:true,childList:true,characterData:true});tiRefresh();await new Promise(r=>setTimeout(r,100));o.disconnect();return n===0;});
 R.wordGold=await p.evaluate(()=>/gradient/.test(getComputedStyle(document.querySelector('.ti-w1')).backgroundImage)&&getComputedStyle(document.querySelector('.ti-w1')).opacity==='1');
 await p.click('#tiContinue');await p.waitForTimeout(900);R.play=await p.evaluate(()=>!document.getElementById('title')&&session===true&&getComputedStyle(document.documentElement).overflow!=='hidden');
 await p.close();
 // 3. téléphone : carte masquée, pas de débordement
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url+'?titre=1');await p.waitForSelector('#title.ti-ready',{timeout:15000});await p.waitForTimeout(1200);
 R.mobile=await p.evaluate(()=>getComputedStyle(document.querySelector('.mp-card')).display==='none'&&document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById('tiContinue').getBoundingClientRect().right<=innerWidth);
 await c.close();
 // 4. animations réduites (réglage du système) avec une partie : titre net, couronne, carte visibles ; pas de bouton téléphone sur l'écran titre
 {const c2=await b.newContext({viewport:{width:1536,height:739},reducedMotion:'reduce'});p=await c2.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');await p.evaluate(async()=>{s.t=DAY*2;session=true;save();await new Promise(r=>setTimeout(r,400));});
  await p.goto('file://'+url+'?titre=1');await p.waitForSelector('#title.ti-ready',{timeout:15000});await p.waitForTimeout(800);
  R.reduced=await p.evaluate(()=>{const g=q=>getComputedStyle(document.querySelector('#title '+q));const w=g('.ti-w1');
   return w.opacity==='1'&&w.filter==='none'&&g('.ti-w2').opacity==='1'&&g('.ti-ed').opacity==='1'&&g('.ti-crown path').strokeDashoffset.startsWith('0')&&g('.mp-card').opacity==='1'&&g('.mp-card').display!=='none';});
  R.noFabOnTitle=await p.evaluate(()=>{const f=document.getElementById('lbcFab');return !f||getComputedStyle(f).display==='none';});
  await c2.close();}
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
