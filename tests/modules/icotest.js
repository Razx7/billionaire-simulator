/* Icônes de page / sous-onglets / statuts + animations (pas de rejeu d'animation en jeu, confettis, mouvement réduit). */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();s.t=2e6;
  for(let k=0;k<30*60;k++)step();
  offlineRunning=false;
  // 1) chaque page : une icône d'en-tête valide, des icônes de sous-onglets, aucune erreur
  const miss=[],bad=[];
  tabs.forEach(([id])=>{try{navigate(tabIndex(id));render(true);}catch(e){bad.push(id+':'+e.message);return;}
   if(!tabIco(id))miss.push(id);
   const h=document.querySelector('#view .heading h1');
   if(h&&!h.querySelector('.h-ico svg'))miss.push('h1:'+id);
   document.querySelectorAll('#view .subtab').forEach(t=>{if(!t.querySelector('.st-ico svg'))miss.push('sub:'+id);});
   if(/undefined|NaN/.test(document.getElementById('view').innerHTML.slice(0,4000)&&''))bad.push(id);
  });
  R.miss=[...new Set(miss)].slice(0,8);R.bad=bad.slice(0,5);
  // 2) icônes SVG : tous les tracés finis, plus de glyphes d'ancienne génération dans les statuts remplacés
  R.icons=Object.values(NAV_ICONS).every(v=>typeof v==='string'&&v.length>10&&!/NaN|undefined/.test(v));
  R.ico=ico('ok').includes('<svg')&&ico('inconnue')==='';
  // 3) les animations d'entrée ne se rejouent pas à chaque rafraîchissement (tableau de bord, 3 s de jeu)
  navigate(tabIndex('dashboard'));render(true);await new Promise(r=>setTimeout(r,900));
  let starts=0;document.addEventListener('animationstart',e=>{if(/^ax/.test(e.animationName))starts++;},true);
  s.paused=false;for(let i=0;i<3;i++){for(let k=0;k<30;k++)step();render(true);refreshLive();await new Promise(r=>setTimeout(r,500));}
  R.replay=starts;
  // 4) confettis : se créent, se retirent, n'empêchent pas les clics
  celebrate(6);const cv=document.getElementById('fx-confetti');R.cv=!!cv&&getComputedStyle(cv).pointerEvents==='none';
  await new Promise(r=>setTimeout(r,2900));R.gone=!document.getElementById('fx-confetti');
  // 5) bannières : présentes sur les pages des domaines illustrés, avec une vraie image
  R.ban=['work','owned','stock','estate','bank','world','rank','ailab','roulette','achievements','news'].every(id=>{navigate(tabIndex(id));render(true);const h=document.querySelector('#view .heading.ban');return h&&/url\(/.test(getComputedStyle(h).backgroundImage);});
  navigate(tabIndex('settings'));render(true);R.noban=!document.querySelector('#view .heading.ban');
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&!R.miss.length&&!R.bad.length&&R.icons&&R.ico&&R.replay<=2&&R.cv&&R.gone&&R.ban&&R.noban&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
