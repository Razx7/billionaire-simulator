/* Moments forts : écrans plein cadre (fortune, rachat, krach, jackpot casino). */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),has=()=>!!document.getElementById('moment');
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();for(let k=0;k<50;k++)step();offlineRunning=false;
  s.v4.trp.init=false;trophyCheck();   // trophées déjà acquis : accordés sans écran
  // rachat : passe par le journal
  log('Rachat finalisé','Boulangerie entre dans le groupe.','good');
  R.deal=has()&&document.querySelector('#moment').classList.contains('m-cyan')&&/Boulangerie/.test(document.getElementById('moment').textContent);
  // un seul écran à la fois + file d'attente ; clic ferme et le suivant s'affiche
  log('Gros gain au casino','Machines à sous : +1,2 M€ pour 10 k€ misés.','good');
  R.single=document.querySelectorAll('#moment').length===1;
  document.getElementById('moment').click();await wait(450);
  R.next=has()&&document.querySelector('#moment').classList.contains('m-jade')&&/Jackpot/.test(document.getElementById('moment').textContent);
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await wait(450);R.esc=!has();
  // krach : transition de cycle (pas au chargement)
  const ki=cycles.findIndex(c=>c[0]==='Krach'),oi=cycles.findIndex(c=>c[0]!=='Krach');
  s.cycle=oi;momentDay();R.noLoad=!has();
  s.cycle=ki;momentDay();R.crash=has()&&document.querySelector('#moment').classList.contains('m-red');
  document.getElementById('moment').click();await wait(450);
  momentDay();R.noRepeat=!has();
  // jamais hors connexion, ni notifications coupées
  offlineRunning=true;R.offline=moment({kind:'deal',title:'x'})===false&&!has();offlineRunning=false;
  s.notifications=false;R.muted=moment({kind:'deal',title:'x'})===false;s.notifications=true;
  R.unknown=moment({kind:'zzz',title:'x'})===false;
  // le montant défile (0 → valeur finale)
  moment({kind:'fortune',title:'Test',value:'1 Md €',num:1e9});
  await wait(120);const mid=document.querySelector('#moment .m-val').textContent;
  await wait(1500);const fin=document.querySelector('#moment .m-val').textContent;
  R.count=mid!=='1 Md €'&&fin==='1 Md €';
  document.getElementById('moment').click();await wait(450);
  // échappement du texte
  moment({kind:'deal',title:'<img src=x onerror=1>',text:'<b>t</b>'});R.xss=!document.querySelector('#moment img')&&!document.querySelector('#moment b');
  document.getElementById('moment').click();await wait(450);
  // fermeture automatique
  moment({kind:'fortune',title:'Premier million',value:'1 M€'});R.fortune=has()&&document.querySelector('#moment').classList.contains('m-gold');
  R.fixed=getComputedStyle(document.getElementById('moment')).position==='fixed';
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
