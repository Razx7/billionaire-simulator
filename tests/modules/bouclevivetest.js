/* Boucle principale vivante : scène d'empire (contenu, cache, DOM intact sans changement), retours sur les cartes (niveau, acquisition,
   record ; coupés si notifications désactivées ou x6Legacy ; retirés après 1,5 s), décisions rapides (cadence, cohabitation avec les
   événements à enjeu, expiration, effets, assainissement, aller-retour de sauvegarde, x6Legacy neutre), aucune boucle requestAnimationFrame
   permanente, barre du haut sur une seule ligne à toutes les largeurs, aucune erreur de page. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:850}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.__raf=0;window.requestAnimationFrame=f=>{window.__raf++;return r(f);};});
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),day=()=>Math.floor(s.t/DAY);
  offlineRunning=true;s=fresh();s.seed=77;s.cash=5e7;session=true;s.paused=true;ensureV4();offlineRunning=false;s.notifications=true;
  const mk=(i,l,c)=>{s.businesses[i]={level:l,rep:20,stress:0,staff:[],automation:false,office:{...newOffice(c),cost:1000}};};
  [[40,3,0],[100,5,7],[150,2,8],[220,9,29]].forEach(a=>mk(...a));
  s.estates[0]={level:1,factor:1,country:31,ready:0,lease:false,empty:0,insured:false,manager:false,tenant:50};s.lux[3]=true;s.lux[40]=true;
  s.t=DAY*20;navigate(tabIndex('dashboard'));render(true);
  // 1. scène
  R.notInDash=!document.querySelector('#view .em-scene');const mount=()=>(()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})();const sc=mount();
  R.scene=!!sc&&sc.querySelectorAll('.em-b').length===4&&sc.querySelectorAll('.em-h').length===1&&sc.querySelectorAll('.em-l').length===2&&sc.querySelectorAll('.em-f').length===5
   &&!!sc.querySelector('[data-action="go"]');
  R.sceneHeight=[...sc.querySelectorAll('.em-b')].length&&(()=>{const h=i=>sc.querySelector('.em-b[data-b="'+i+'"]').getBBox().height;return h(220)>h(150);})();
  R.cache=emScene()===emScene();
  let muts=0;const mo=new MutationObserver(l=>muts+=l.length);mo.observe(sc.parentNode,{subtree:true,childList:true,attributes:true,characterData:true});
  render(true);render(true);mount();await wait(50);R.domStable=muts===0;
  mk(260,1,15);render(true);mount();await wait(50);R.sceneUpdates=muts>0&&document.querySelectorAll('.em-scene .em-b').length===5;mo.disconnect();
  // 2. retours sur les cartes
  await wait(1700);
  s.businesses[100].level++;mount();render(true);
  const pop=()=>document.querySelector('.pv-biz[data-i="100"]>.fb-pop');
  R.level=!!pop()&&/Niveau 6/.test(pop().textContent)&&!!document.querySelector('.em-b[data-b="100"].fb-hit');
  render(true);R.survivesRender=!!pop()&&document.querySelectorAll('.pv-biz[data-i="100"]>.fb-pop').length===1;
  await wait(1650);R.cleared=!document.querySelector('.fb-pop,.fb-on,.fb-hit');
  mk(300,1,2);render(true);R.buy=Object.values(fbOn).some(f=>f.k==='buy'&&/Acquise/.test(f.txt));
  await wait(1650);
  fbState.rec[40]=1e-9;fbState.recDay[40]=-99;fbDay();R.record=fbOn[40]&&fbOn[40].k==='record';
  await wait(1650);
  s.notifications=false;s.businesses[40].level++;render(true);R.notifOff=!document.querySelector('.fb-pop')&&!Object.keys(fbOn).length;s.notifications=true;
  x6Legacy=true;s.businesses[40].level++;render(true);R.legacyFb=!document.querySelector('.fb-pop');x6Legacy=false;render(true);
  // 3. décisions rapides
  const q=s.v4.qd;q.cur=null;q.fx=null;q.next=day();s.v4.evt.pending={k:0,day:day()};qdDay();R.waitsEvt=!q.cur&&q.next===day()+2;
  s.v4.evt.pending=null;s.v4.evt.last=day()-10;q.next=day();s.notifications=false;qdDay();R.notifQd=!q.cur;s.notifications=true;
  q.next=day();qdDay();const n0=q.n;R.proposed=!!q.cur&&q.next-day()>=7&&q.next-day()<=9;
  render(true);R.card=!!document.querySelector('.dz .qd-card')&&document.querySelectorAll('.qd-card .qd-btn').length===2;
  // effets : on impose une décision connue (campagne : −0,8 jour de CA, +6 % de CA 5 jours)
  q.cur={k:1,day:day()};const u=qdUnit(),cash0=s.cash,i=100,bz=s.businesses[i],r0=businessFinance(bz,i).revenue;
  actions.qdChoose(0);R.cash=Math.abs(cash0-s.cash-Math.round(.8*u))<=1;
  R.boost=Math.abs(businessFinance(bz,i).revenue/r0-1.06)<1e-9&&q.fx.until===day()+5&&!q.cur;
  const t0=s.t;s.t+=DAY*5;R.fxEnds=qdBoost()===1;s.t=t0;
  try{actions.qdChoose(0);R.noDouble=false;}catch(e){R.noDouble=true;}
  q.cur={k:6,day:day()};const c1=s.cash;actions.qdChoose(0);R.gain=s.cash>c1;   /* paiement anticipé : +1,5 jour de CA */
  q.cur={k:1,day:day()};s.cash=0;try{actions.qdChoose(0);R.poor=false;}catch(e){R.poor=q.cur!==null;}s.cash=5e7;
  q.cur={k:2,day:day()-3};q.next=day()+5;qdDay();R.expire=q.cur===null;
  // cadence sur 120 jours (sans événement à enjeu)
  const tt=s.t;q.cur=null;q.next=day();let props=[];for(let d=0;d<120;d++){s.t=tt+d*DAY;s.v4.evt.pending=null;s.v4.evt.last=-99;const had=q.cur;qdDay();if(q.cur&&q.cur!==had){props.push(day());q.cur=null;}}
  s.t=tt;const gaps=props.slice(1).map((d,k)=>d-props[k]);R.cadence=props.length>=12&&gaps.every(g=>g>=7&&g<=9);
  // x6Legacy
  x6Legacy=true;q.fx={pct:.05,until:day()+3,label:'x'};R.legacy=qdBoost()===1&&qdCard()==='';q.cur=null;q.next=0;qdDay();R.legacyNoProp=q.cur===null;x6Legacy=false;
  // assainissement + sauvegarde
  s.v4.qd={next:-5,cur:{k:99,day:'x'},fx:{pct:4,until:-1,label:7},n:-1,last:42};ensureQd();
  const z=s.v4.qd;R.clean=z.next===0&&z.cur.k===QD.length-1&&z.n===0&&z.last===QD.length-1&&z.fx.pct===.1&&z.fx.until===0&&typeof z.fx.label==='string';
  s.v4.qd={junk:1};ensureQd();R.cleanEmpty=s.v4.qd.cur===null&&s.v4.qd.fx===null&&s.v4.qd.next===day()+4;
  s.v4.qd.cur={k:3,day:day()};s.v4.qd.fx={pct:-.02,until:day()+2,label:'Test'};
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=cp.v4.qd.cur.k===3&&cp.v4.qd.fx.pct===-.02&&cp.v4.qd.fx.label==='Test';
  // 4. aucune boucle d'animation permanente sur le tableau de bord
  render(true);await wait(400);const r0f=window.__raf;await wait(1500);R.noRaf=window.__raf-r0f===0;
  return R;
 });
 // barre du haut : une seule ligne à toutes les largeurs d'ordinateur
 const bar={};
 for(const w of [1440,1280,1100,1000,900,800,720]){
  await p.setViewportSize({width:w,height:800});await p.waitForTimeout(120);
  bar[w]=await p.evaluate(()=>{const kids=[...document.querySelectorAll('.bar>*')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().height>0);
   const tops=kids.map(e=>Math.round(e.getBoundingClientRect().top+e.getBoundingClientRect().height/2));return Math.max(...tops)-Math.min(...tops)<=8;});
 }
 R.topBar=Object.values(bar).every(Boolean);
 console.log(JSON.stringify(R),JSON.stringify(bar),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
