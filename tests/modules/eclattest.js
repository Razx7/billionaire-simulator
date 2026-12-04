/* Éclat « Aurore d'empire » (css/99-eclat.css + js/modules/eclat-visuel.js) : dégradés SVG injectés une seule fois et conservés
   après plusieurs rendus et changements de page, anneau et sol de la scène qui les utilisent, aurore de fond et couleurs propres à chacun
   des 6 thèmes, bloc Fortune avant la scène, écran titre aux couleurs du thème, animations coupées si l'utilisateur réduit les animations, aucune erreur de page. */
const { chromium } = require('playwright');
const path=require('path');
(async()=>{
 const url=(process.argv[2]||path.resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(),R={},errs=[];
 const open=async motion=>{
  const p=await b.newPage({viewport:{width:1100,height:760},reducedMotion:motion});p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.cash=5e8;session=true;s.paused=true;ensureV4();applyTheme('empire');offlineRunning=false;navigate(tabIndex('dashboard'));render(true);});
  return p;};
 const p=await open('no-preference');
 Object.assign(R,await p.evaluate(()=>{
  const R={};
  for(const t of ['markets','firms','dashboard','friends','dashboard'])if(tabIndex(t)>=0){navigate(tabIndex(t));render(true);}
  R.defsOnce=document.querySelectorAll('#axDefs').length===1&&!!document.getElementById('axAurora');
  const ring=document.getElementById('tpBar');R.ring=!!ring&&/gradient/.test(getComputedStyle(ring).backgroundImage);   /* barre de progression du tableau de bord */
  const g=((()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})()).querySelector('polygon[fill="url(#emGround)"]');R.ground=!!g&&/emGround/.test(getComputedStyle(g).fill);
  R.aurora=getComputedStyle(document.body,'::after').animationName==='axDrift';
  const net=document.querySelector('.dz-net');/* fortune nette dessinée comme le solde du haut : pas de balayage */R.sweep=!!net&&getComputedStyle(net).animationName==='none'&&getComputedStyle(net).fontFamily===getComputedStyle(document.getElementById('balance')).fontFamily;
  R.hub=getComputedStyle(document.querySelector('.hubs button[aria-current]')).backgroundImage.includes('gradient');
  R.netFirst=(()=>{const dz=document.querySelector('#view .dz'),h=dz&&dz.querySelector('.dz-hero'),sc=dz&&dz.querySelector('.tp-emp');
   return !document.querySelector('#view .em-scene')&&!!h&&!!sc&&!!(h.compareDocumentPosition(sc)&Node.DOCUMENT_POSITION_FOLLOWING);})();
  const stops={};
  for(const t of VALID_THEMES){applyTheme(t);render(true);
   const c1=getComputedStyle(document.querySelector('#axAurora stop')).stopColor;stops[t]=c1;
   if(getComputedStyle(document.body,'::after').animationName!=='axDrift'||!/gradient/.test(getComputedStyle(document.getElementById('tpBar')).backgroundImage)
    ||!getComputedStyle(document.querySelector('.hubs button[aria-current]')).backgroundImage.includes('gradient'))stops[t]=null;}
  R.allThemes=Object.values(stops).every(Boolean)&&new Set(Object.values(stops)).size===VALID_THEMES.length;
  const ti=document.querySelector('.ti-bar i');R.title=!ti||getComputedStyle(ti).backgroundImage.includes('gradient');
  applyTheme('empire');
  return R;}));
 const q=await open('reduce');
 R.reduced=await q.evaluate(()=>getComputedStyle(document.body,'::after').animationName==='none'&&getComputedStyle(document.querySelector('.dz-net')).animationName==='none');
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
