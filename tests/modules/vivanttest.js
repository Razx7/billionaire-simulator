/* Scène vivante (modules/scene-empire.js) et chiffres vivants (modules/chiffres-vivants.js).
   Scène : une silhouette par secteur (éolienne, fumée, enseigne, croix…), terrains à bâtir (6 si vide, 3 ensuite), quai et yacht sur l'eau,
   ciel selon l'heure réelle (jour / crépuscule / nuit), seul un élément acheté pendant la session pousse (pas au chargement d'une partie),
   classe retirée ensuite, zone figée hors écran (fluidité). Chiffres : pièces vers le bouton pour une dépense et vers le solde pour une rentrée,
   éclat d'une hausse ≥ 3 %, éclat de palier, rien si l'on réduit les animations, aucune donnée sauvegardée, aucune erreur de page. */
const { chromium } = require('playwright');
const path=require('path');
(async()=>{
 const url=(process.argv[2]||path.resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(),R={},errs=[];
 const open=async(hour,motion)=>{
  const p=await b.newPage({viewport:{width:1100,height:800},reducedMotion:motion});p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(h=>{Date.prototype.getHours=function(){return h;};},hour);
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.profile.mode='sandbox';s.cash=1e13;s.motion=true;session=true;s.paused=true;ensureV4();applyTheme('empire');offlineRunning=false;
   s.notifications=false;moment=()=>false;navigate(tabIndex('dashboard'));render(true);});
  return p;};
 const p=await open(23,'no-preference');
 Object.assign(R,await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),sc=()=>(()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})();
  /* la scène n'est plus affichée au tableau de bord : montée hors de #view */
  R.notInDash=!document.querySelector('#view .em-scene');
  R.emptyLots=sc().querySelectorAll('.em-lot').length===6&&sc().classList.contains('em-night')&&!!sc().querySelector('.em-water');
  /* une société par secteur, achetées d'un coup (= chargement : rien ne pousse) */
  for(let sec=0;sec<8;sec++)buyBusiness(companyCatalog.findIndex(c=>c[2]===sec&&c[3]===undefined),0);
  render(true);
  R.loadNoGrow=sc().querySelectorAll('.em-new').length===0&&sc().querySelectorAll('.em-b').length===8;
  R.sectors=!!sc().querySelector('.em-rot')&&!!sc().querySelector('.em-smoke')&&!!sc().querySelector('.em-sign')&&!!sc().querySelector('.em-awn')&&sc().querySelectorAll('.em-lot').length===3;
  R.lit=sc().querySelectorAll('.em-win.lit').length>0&&sc().querySelectorAll('.em-win:not(.lit)').length>0;
  /* un achat de plus : il pousse, puis la classe disparaît */
  const j=companyCatalog.findIndex((c,k)=>c[2]===1&&c[3]===undefined&&!s.businesses[k]&&k>0);buyBusiness(j,0);render(true);
  const nw=sc().querySelectorAll('.em-new');R.grow=nw.length===1&&nw[0].dataset.b===String(j);
  await wait(2700);render(true);R.growEnd=sc().querySelectorAll('.em-new').length===0;
  /* yacht sur le quai */
  const y=luxuries.findIndex(l=>/^Yacht/.test(l[0]));s.lux[y]=true;render(true);
  R.yacht=!!sc().querySelector('.em-yacht .em-bob');
  R.flScene=FL_TARGETS.some(t=>t[0]==='scene');
  /* chiffres : dépense et rentrée par un vrai clic */
  Object.assign(actions,{cvSpend:()=>{s.cash-=5e6;},cvGain:()=>{s.cash+=5e6;}});
  const v=document.getElementById('view');v.insertAdjacentHTML('afterbegin','<button id="t1" data-action="cvSpend">a</button><button id="t2" data-action="cvGain">b</button>');
  document.getElementById('t1').click();await wait(30);R.coinsOut=document.querySelectorAll('#cvCoins .cv-coin.cv-out').length>=3;
  await wait(1700);R.coinsGone=document.querySelectorAll('#cvCoins .cv-coin').length===0;
  v.insertAdjacentHTML('afterbegin','<button id="t3" data-action="cvGain">b</button>');document.getElementById('t3').click();await wait(30);
  R.coinsIn=document.querySelectorAll('#cvCoins .cv-coin.cv-in').length>=3;
  await wait(1700);
  /* hausse ≥ 3 % : éclat ; petite hausse : rien */
  const el=document.createElement('b');document.body.appendChild(el);updateCounter(el,1000);updateCounter(el,1010);const small=el.classList.contains('cv-surge');
  updateCounter(el,1200);R.surge=!small&&el.classList.contains('cv-surge');
  /* palier */
  cvLevel='Ancien palier';cvWorth=0;await wait(2200);R.tier=document.getElementById('balance').classList.contains('cv-tier');
  R.save=!!validate(migrate(JSON.parse(JSON.stringify(s))))&&!('cv' in s.v4);
  return R;}));
 const d=await open(13,'no-preference');R.day=await d.evaluate(()=>((()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})()).classList.contains('em-day'));
 const k=await open(19,'no-preference');R.dusk=await k.evaluate(()=>((()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})()).classList.contains('em-dusk'));
 const q=await open(23,'reduce');
 R.reduced=await q.evaluate(async()=>{Object.assign(actions,{cvSpend:()=>{s.cash-=5e6;}});document.getElementById('view').insertAdjacentHTML('afterbegin','<button id="t1" data-action="cvSpend">a</button>');
  document.getElementById('t1').click();await new Promise(r=>setTimeout(r,30));return document.querySelectorAll('#cvCoins .cv-coin').length===0;});
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
