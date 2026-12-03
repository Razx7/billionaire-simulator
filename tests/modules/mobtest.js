/* Passe mobile (390 px) : aucun débordement horizontal de page, barre d'état sur une ligne, onglets défilants, cibles tactiles. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();s.t=2e6;[3,14,22,40].forEach(i=>{try{buyBusiness(i)}catch(e){}});for(let k=0;k<3000;k++)step();offlineRunning=false;
  const wide=[],err=[];
  for(const [id] of tabs){try{navigate(tabIndex(id));render(true);}catch(e){err.push(id);continue;}
   await new Promise(r=>setTimeout(r,40));
   if(document.documentElement.scrollWidth>innerWidth+1)wide.push(id);}
  R.wide=wide;R.err=err;
  // barre d'état : fortune, vitesse, musique et pause sur une seule ligne, sous 130 px de haut avec le menu
  navigate(tabIndex('dashboard'));render(true);
  const bar=document.querySelector('.bar').getBoundingClientRect(),asd=document.querySelector('aside').getBoundingClientRect();
  R.barH=Math.round(bar.height);R.topH=Math.round(asd.height+bar.height);R.oneRow=bar.height<70&&asd.height+bar.height<135;
  const pa=byId('pause').getBoundingClientRect();R.pauseVisible=pa.width>30&&pa.right<=innerWidth;
  // onglets de page : une seule rangée qui défile
  const sn=document.querySelector('.subnav');R.subnav=!!sn&&getComputedStyle(sn).overflowX==='auto'&&getComputedStyle(sn).flexWrap==='nowrap';
  // cibles tactiles : boutons/menus d'une page courante ≥ 38 px (hors cases de jeu)
  navigate(tabIndex('business'));render(true);
  const small=[...document.querySelectorAll('#view button,#view select')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<38&&!el.matches('.rc,.rk-bin,.pcard,.sw,.chip')}).length;
  R.small=small;
  // roulette : tapis vertical, cases ≥ 40 px, aucun défilement horizontal
  navigate(tabIndex('roulette'));render(true);
  const rc=[...document.querySelectorAll('.rgrid .rc')].map(e=>e.getBoundingClientRect()),rb=document.querySelector('.rboard');
  R.rou=rc.length>40&&rc.every(r=>r.width>=40&&r.height>=40)&&rb.scrollWidth<=rb.clientWidth+1;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.wide.length===0&&R.err.length===0&&R.oneRow&&R.pauseVisible&&R.subnav&&R.small===0&&R.rou&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
