/* Tableau de bord « salle de pilotage » : trois colonnes (fortune | scène | décision), carte de décision claire
   (décision rapide > parcours > conseil), rafraîchissement sans écriture inutile, vue classique, passage en 2 puis 1 colonne. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch(); const errs=[];
 const setup=(full)=>{offlineRunning=true;s=fresh();s.seed=7;s.cash=5e9;session=true;s.paused=true;ensureV4();
  if(full){s.t=300000;for(let i=0;i<6;i++){try{buyBusiness(i*3%companyCatalog.length+companyCatalog.length*(i%2),i%4);}catch(e){}}s.cash=1.8e8;}
  offlineRunning=false;navigate(tabIndex('dashboard'));render(true);const m=document.getElementById('moment');if(m)m.remove();};
 const page=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');return p;};
 // 1) grand écran : trois colonnes
 let p=await page(1680,1000);
 const R=await p.evaluate(async(setup)=>{const R={};eval('('+setup+')(true)');
  const cols=[...document.querySelectorAll('.tp-grid>.tp-col')].map(c=>c.getBoundingClientRect());
  R.cols=cols.length===3&&cols[0].right<=cols[1].left&&cols[1].right<=cols[2].left&&Math.abs(cols[0].top-cols[2].top)<2;
  R.left=!!document.querySelector('.tp-left .dz-hero .dz-net[data-live="net"]')&&!!document.querySelector('.tp-left .tp-compo');
  R.center=!document.querySelector('#view .em-scene')&&!!document.querySelector('.tp-center .tp-emp #tpDay')&&!!document.querySelector('.tp-center .pv-chartcard')&&document.querySelectorAll('.tp-center .pv-biz').length>0;
  R.parts=document.querySelectorAll('.tp-kv dd').length===6&&!/NaN|undefined/.test(document.querySelector('.tp').innerHTML);
  R.oneScreen=document.querySelector('.tp-grid').getBoundingClientRect().bottom<1250;
  // décision : parcours (pas de décision rapide en attente)
  R.decGuide=!!document.querySelector('.tp-dec .dz-guide')&&!document.querySelector('.tp-more .dz-guide');
  // décision rapide prioritaire, carte claire
  ensureQd();s.v4.qd.cur={k:1,day:Math.floor(s.t/DAY)};render(true);
  const dc=document.querySelector('.tp-dec .qd-card');R.decQd=!!dc&&getComputedStyle(dc).backgroundColor==='rgb(241, 237, 228)'&&document.querySelectorAll('.tp-dec .qd-btn').length===2;
  R.guideBelow=!!document.querySelector('.tp-more .dz-guide');
  // sans décision ni parcours : le meilleur conseil
  s.v4.qd.cur=null;gd.hidden=true;render(true);R.decAdv=!!document.querySelector('.tp-dec .tp-next h3');
  // rafraîchissement : aucune écriture si rien ne change
  let n=0;const mo=new MutationObserver(l=>n+=l.length);mo.observe(document.querySelector('.tp-grid'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style']});
  tpLive();tpLive();await new Promise(r=>setTimeout(r,30));R.quiet=n===0;
  s.cash+=4e8;tpLive();await new Promise(r=>setTimeout(r,30));R.live=n>0&&document.getElementById('tpV0').textContent===compact(s.cash);mo.disconnect();
  // vue classique, puis retour
  actions.dzClassic();render(true);R.classic=!document.querySelector('.tp-grid');actions.dzClassic();render(true);R.back=!!document.querySelector('.tp-grid');
  /* fortune nette : même police et même graisse que le solde du haut ; rouge si négative */
  R.netLikeBar=(()=>{const n=getComputedStyle(document.querySelector('.dz-net')),b=getComputedStyle(document.getElementById('balance'));
   return ['fontFamily','fontWeight'].every(k=>n[k]===b[k])&&/gradient/.test(n.backgroundImage)&&n.color==='rgba(0, 0, 0, 0)';})();
  s.cash=-1e13;render(true);refreshLive();await new Promise(r=>setTimeout(r,900));{const n=document.querySelector('.dz-net');R.netBad=n.classList.contains('bad')&&getComputedStyle(n).color!=='rgba(0, 0, 0, 0)';}
  gd.hidden=false;
  return R;},setup.toString());
 await p.close();
 // 2) écran moyen : fortune et décision côte à côte, scène sur toute la largeur
 p=await page(1280,900);
 const M=await p.evaluate((setup)=>{eval('('+setup+')(true)');const h=document.querySelector('.tp-hero').getBoundingClientRect(),d=document.querySelector('.tp-dec').getBoundingClientRect(),sc=document.querySelector('.tp-center .tp-emp').getBoundingClientRect(),g=document.querySelector('.tp-grid').getBoundingClientRect();
  return {two:Math.abs(h.top-d.top)<2&&h.right<=d.left,sceneWide:sc.top>=h.bottom&&sc.width>g.width*.95};},setup.toString());
 await p.close();
 // 3) téléphone : une colonne, pas de défilement horizontal
 p=await page(390,844);
 const P=await p.evaluate((setup)=>{eval('('+setup+')(false)');const ws=['.tp-hero','.tp-dec','.tp-center .tp-emp','.tp-compo'].map(q=>document.querySelector(q).getBoundingClientRect());
  return {oneCol:ws.every(r=>Math.abs(r.left-ws[0].left)<2),noScroll:document.documentElement.scrollWidth<=window.innerWidth+1,order:ws[0].top<ws[1].top&&ws[1].top<ws[2].top};},setup.toString());
 await p.close();
 // 4) trésorerie à sec après un premier contrat : la carte de décision pousse à reprendre un contrat
 p=await page(1280,900);
 const C=await p.evaluate(()=>{offlineRunning=true;s=fresh();session=true;s.paused=true;ensureV4();offlineRunning=false;navigate(tabIndex('dashboard'));render(true);
  const g0=document.getElementById('tpGross').textContent===compact(0),a0=!document.querySelector('.tp-dec .tp-cash');
  s.stats.jobs=1;x6().arrears=100;render(true);const c=document.querySelector('.tp-dec .tp-cash');
  return {gross0:g0,noCashFirst:a0,cashAlert:!!c&&/dette/.test(c.textContent)&&!!c.querySelector('button[data-action="go"]')};});
 await p.close();
 // 5) argent qui dort à 10 M€ et plus ; démarrage adouci en Détente/Normal ; rien en Expert
 p=await page(1280,900);
 const D=await p.evaluate(()=>{offlineRunning=true;s=fresh();s.profile.mode='relax';session=true;s.paused=true;ensureV4();s.cash=5e7;gd.hidden=true;offlineRunning=false;navigate(tabIndex('dashboard'));render(true);
  const o={idle:!!document.querySelector('.tp-dec .tp-idle')&&/Gratte-ciel|Centre commercial/.test(document.querySelector('.tp-dec').textContent)};
  s.cash=1e5;render(true);o.idleSmall=!document.querySelector('.tp-idle');gd.hidden=false;
  const base=X6_COST[x6().lvl]*X6_LIFE[x6().life][1];s.t=0;const half=x6LifeCost();s.t=DAY*11;const full=x6LifeCost();o.ease=Math.abs(full-half-base/2)<.02;o.auto1=x6AutoNeed()===1;
  s.profile.mode='expert';s.t=0;o.expert=x6AutoNeed()===3&&x6LifeCost()===full;
  return o;});
 await p.close();
 const all={...R,...M,...P,...C,...D};
 console.log(JSON.stringify(all),errs);
 const ok=Object.values(all).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
