/* Énergie (modules/energie/) : neutralité en x6Legacy, achat/revente, plafonds, verrou de recherche, baisse des frais d'énergie
   (sociétés, minage, IA) plafonnée à −60 %, flux quotidiens (revente du surplus, entretien, combustible), historique,
   fortune, ESG, assainissement et aller-retour de sauvegarde, page rendue (vitrine 3D, vignettes), aucune boucle
   requestAnimationFrame hors de la page Énergie, aucune erreur. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:850}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.__raf=0;window.requestAnimationFrame=f=>{window.__raf++;return r(f);};});
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(b));
  const setup=()=>{offlineRunning=true;s=fresh();s.seed=91;s.profile.mode='sandbox';s.cash=5e10;session=true;s.paused=true;ensureV4();
   for(let i=0;i<12;i++){try{buyBusiness(i,0);}catch(e){}}s.businesses.forEach(b=>{if(b)b.level=10;});offlineRunning=false;nrgDirty=true;};
  setup();
  // 1. état vierge : aucun effet
  const fixed0=s.businesses.map((b,i)=>b?businessFinance(b,i).fixed:0),esg0=computeESG(),w0=worth();
  R.fresh=nrgCut()===1&&nrgUnits()===0&&nrgWorth()===0&&s.v4.nrg.n.length===6;
  // 2. achat : prix, plafond, verrou
  const c0=s.cash;actions.nrgBuy(0,8);R.buy=s.v4.nrg.n[0]===8&&near(c0-s.cash,8*NRG_T[0].price);
  let lockErr=false;try{actions.nrgBuy(4,1);}catch(e){lockErr=/Recherche/.test(e.message);}R.locked=lockErr&&s.v4.nrg.n[4]===0;
  actions.nrgBuy(2,20);R.maxCap=s.v4.nrg.n[2]===NRG_T[2].max;let fullErr=false;try{actions.nrgBuy(2,1);}catch(e){fullErr=true;}R.full=fullErr;
  // 3. baisse des frais : bornée à 60 %, sur les frais fixes des sociétés
  const cut=nrgCut();R.cut=cut<1&&cut>=1-NRG_SAVE-1e-9;
  const fixed1=s.businesses.map((b,i)=>b?businessFinance(b,i).fixed:0);R.bizCheaper=fixed1.some((f,i)=>f<fixed0[i])&&fixed1.every((f,i)=>f<=fixed0[i]+1e-9);
  s.tech[5]=true;s.tech[6]=true;actions.nrgBuy(5,5);R.cutCap=near(nrgCut(),1-NRG_SAVE)&&nrgState.cover===1;
  // minage et IA passent par nrgCut
  s.rig=5;const mf=miningFee();nrgRaw=true;const mf0=miningFee();nrgRaw=false;R.mining=near(mf,mf0*nrgCut());
  // 4. flux quotidiens
  nrgRefresh();const st=nrgState,cash1=s.cash;nrgDaily();
  R.daily=st.surplus>0&&near(s.cash-cash1,st.sold-st.maint-st.fuel,1e-6)&&s.v4.nrg.hist.length===1&&s.v4.nrg.sold>0&&s.v4.nrg.cost>0;
  for(let i=0;i<40;i++)nrgDaily();R.hist=s.v4.nrg.hist.length===NRG_HIST;
  // 5. fortune et ESG
  const wa=worth();s.v4.nrg.n[1]++;const wb=worth();s.v4.nrg.n[1]--;
  R.worth=near(nrgWorth(),s.v4.nrg.n.reduce((a,n,k)=>a+n*NRG_T[k].price*NRG_RESALE,0))&&near(wb-wa,NRG_T[1].price*NRG_RESALE,1e-6);
  R.esgUp=computeESG()>=esg0;actions.nrgBuy(3,20);nrgRefresh();R.gasEsg=nrgEsg()<8;
  // 6. revente
  const n0=s.v4.nrg.n[0],c2=s.cash;actions.nrgSell(0);R.sell=s.v4.nrg.n[0]===n0-1&&near(s.cash-c2,NRG_T[0].price*NRG_RESALE);
  // 7. assainissement et aller-retour
  s.v4.nrg={n:[999,-4,'x',2.7,null,1e9],saved:-5,sold:'a',cost:1e30,hist:[[1,2],[3],'z',[-1,5],[NaN,4]]};ensureV4();
  const e=s.v4.nrg;R.sanitize=e.n.join()===[60,0,0,3,0,5].join()&&e.saved===0&&e.sold===0&&e.cost===1e18&&e.hist.length===3&&e.hist[1][0]===0;
  s.v4.nrg='cassé';ensureV4();R.sanitizeObj=Array.isArray(s.v4.nrg.n)&&s.v4.nrg.n.every(x=>x===0);
  s.v4.nrg.n=[3,2,1,4,0,0];s.v4.nrg.hist=[[10,20],[30,20]];
  const back=validate(migrate(JSON.parse(JSON.stringify(s))));R.roundTrip=!!back&&JSON.stringify(back.v4.nrg.n)===JSON.stringify([3,2,1,4,0,0])&&back.v4.nrg.hist.length===2;
  // 8. x6Legacy : neutre
  x6Legacy=true;nrgDirty=true;const cashL=s.cash;nrgDaily();
  R.legacy=nrgCut()===1&&nrgWorth()===0&&nrgEsg()===0&&s.cash===cashL&&/Simulation/.test(energyPage());x6Legacy=false;nrgDirty=true;
  // 9. page : vitrine, sélecteur, 6 cartes, vignettes 3D, aucune boucle hors page
  navigate(tabIndex('energy'));render(true);await wait(1500);render(true);
  R.page=!!document.querySelector('#nrgStage')&&document.querySelectorAll('.nrg-sel-b').length===6&&document.querySelectorAll('.nrg-card').length===6
   &&!!document.querySelector('.nrg-gauge')&&!!document.querySelector('.nrg-mix-bar')&&!!document.querySelector('.nrg-hist');
  R.thumbs=!nrg3dOk||document.querySelectorAll('.nrg-th img').length===6;
  R.shadows=!nrg3dOk||!!(nrg3dGL&&nrg3dGL.fbOk);
  actions.nrgPick(4);R.pick=nrgView.sel===4&&document.querySelector('.nrg-sel-b.on').textContent==='Nucléaire'&&document.querySelector('.nrg-card.sel')!=null;
  R.inHub=HUBS.some(h=>h[0]==='firms'&&h[3].some(x=>x[0]==='energy'));
  // vitrine sortie de l'écran (page défilée) : la boucle s'arrête, et repart quand elle revient
  if(nrg3dOk){window.scrollTo(0,document.body.scrollHeight);document.getElementById('nrgStage').dataset.vis='0';await wait(400);const q0=window.__raf;await wait(800);R.offStop=window.__raf-q0===0;
   window.scrollTo(0,0);await wait(600);const q1=window.__raf;await wait(800);R.backOn=window.__raf-q1>0;}
  navigate(tabIndex('dashboard'));render(true);await wait(400);const r0=window.__raf;await wait(1200);R.noRafOff=window.__raf-r0===0;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
