/* Thèmes de dynastie : ordre déterministe (graine), bonus/malus dans businessFinance, objectifs et thème accompli (trophée),
   passage de rang (ordre et thèmes conservés), assainissement + aller-retour de sauvegarde, x6Legacy neutre, cartes, aucune erreur. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1100,height:850}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=4242;s.cash=2e6;session=true;s.paused=true;ensureV4();offlineRunning=false;
  // déterminisme
  const o1=dynThemeOrder(4242),o2=dynThemeOrder(4242),perm=o=>o.slice().sort().join()==='0,1,2,3,4,5';
  R.determinism=o1.join()===o2.join()&&perm(o1)&&s.v4.dyn.order.join()===o1.join();
  R.varies=new Set([1,2,3,4,5,6,7,8,9,10].map(k=>dynThemeOrder(k).join())).size>3&&[1,2,3,4,5,6,7,8,9,10].every(k=>perm(dynThemeOrder(k)));
  // rang 0 : neutre
  R.rank0=dynThemeBoost(2,null)===1&&dynThemeIdx()===-1&&dynThemeHint()==='';
  // rang 1, thème Industriel imposé
  s.prestige=1;s.v4.dyn.order=[0,1,2,3,4,5];s.v4.dyn.objRank=1;
  R.boost=Math.abs(dynThemeBoost(2,null)-1.1)<1e-12&&Math.abs(dynThemeBoost(3,null)-.97)<1e-12;
  // effet réel dans businessFinance : même société, thème lié puis non lié
  const i=companies.findIndex(c=>c.sector===2),bz={level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1}};
  const rLinked=businessFinance(bz,i).revenue;s.v4.dyn.order=[3,1,2,0,4,5];const rOther=businessFinance(bz,i).revenue;
  R.finance=Math.abs(rLinked/rOther-1.1/.97)<1e-9;
  // Mondial : les sociétés exportatrices sont liées
  s.v4.dyn.order=[5,0,1,2,3,4];R.mondial=dynThemeBoost(0,{office:{exportTo:3}})>1&&dynThemeBoost(0,{office:{exportTo:-1}})<1;
  // x6Legacy : neutre
  x6Legacy=true;R.legacy=dynThemeBoost(2,null)===1&&dynThemeCard()===''&&dynThemeHint()==='';x6Legacy=false;
  // objectifs : thème Technologique, 8 technologies → objectif 1 ; avec 2 et 3 déjà acquis → thème accompli + trophée
  ensureTrp();s.v4.trp.init=true;s.v4.dyn.order=[3,0,1,2,4,5];s.v4.dyn.obj=0;
  s.tech=s.tech.map((_,k)=>k<8);dynThemeDay();R.obj1=(s.v4.dyn.obj&1)===1&&!dynThemeDone(3);
  s.v4.dyn.obj=6;dynThemeDay();R.done=s.v4.dyn.obj===7&&dynThemeDone(3)&&s.v4.trp.got.dt3!==undefined;
  const m=document.getElementById('moment');if(m){m.click();await new Promise(r=>setTimeout(r,400));}
  // cartes
  navigate(tabIndex('achievements'));render(true);
  const card=document.querySelector('.dth-card');R.card=!!card&&/Dynastie technologique/.test(card.textContent)&&card.querySelectorAll('.dth-obj li').length===3&&/1 \/ 6 accomplis/.test(card.textContent);
  navigate(tabIndex('dashboard'));render(true);R.hint=!!document.querySelector('.dth-hint')&&/3 \/ 3/.test(document.querySelector('.dth-hint').textContent);
  // trophées : catégorie dynastie cohérente (le plus rare en dernier, en platine)
  const dy=TROPHEES.filter(x=>x.cat==='dynastie');
  R.trophies=dy.length===10&&dy[dy.length-1].id==='d3'&&trpMat(dy[dy.length-1])==='platine'&&dy.filter(x=>trpMat(x)==='platine').length===1&&new Set(TROPHEES.map(x=>x.id)).size===TROPHEES.length;
  // passage de rang : ordre et thèmes accomplis conservés, objectifs remis à zéro
  const ord=s.v4.dyn.order.join(),cf=window.confirm;window.confirm=()=>true;s.cash=prestigeNeed()*2;
  actions.prestige();window.confirm=cf;ensureV4();
  R.prestige=s.prestige===2&&s.v4.dyn.order.join()===ord&&dynThemeDone(3)&&s.v4.dyn.obj===0&&s.v4.dyn.objRank===2&&s.v4.dyn.marks===0;
  // assainissement
  s.v4.dyn.order=[0,0,1,2,3,4];s.v4.dyn.done=999;s.v4.dyn.obj=-5;s.v4.dyn.objRank='x';ensureDyn();
  R.clean=perm(s.v4.dyn.order)&&s.v4.dyn.done===63&&s.v4.dyn.obj===0&&s.v4.dyn.objRank===2;
  s.v4.dyn.obj=5;s.v4.dyn.objRank=1;ensureDyn();R.rankReset=s.v4.dyn.obj===0&&s.v4.dyn.objRank===2;
  delete s.v4.dyn.order;ensureDyn();R.regen=s.v4.dyn.order.join()===dynThemeOrder(s.seed).join();
  // aller-retour de sauvegarde
  s.v4.dyn.done=9;s.v4.dyn.obj=2;const cp=validate(migrate(JSON.parse(JSON.stringify(s))));
  R.save=cp.v4.dyn.done===9&&cp.v4.dyn.obj===2&&cp.v4.dyn.order.join()===s.v4.dyn.order.join();
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
