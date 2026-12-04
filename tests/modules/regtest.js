const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'))); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  const R={hooks:[changeHandlers.length,ensureHooks.length,dayHooks.length,worthHooks.length]};
  s=fresh();s.seed=14;s.cash=4e7;session=true;s.paused=true;ensureV4();
  // un champ inconnu traverse toute la chaîne sans effet ni erreur
  R.unknown=runChange({id:'zzInconnu',value:'1'})===false;
  // les champs des modules sont bien pris en charge (ils renvoient true)
  const ids=['casStop','aiLine','aiDcTier','aiShape','aiPriceMul','x6Life','x6Sort','tradeGood','fleetFilter','globalSearchInput'];
  R.handled=ids.map(id=>[id,runChange({id,value:'1',dataset:{},checked:false})]).filter(x=>x[1]!==true).map(x=>x[0]);
  // le traitement de base reste atteint (via handleChange)
  handleChange({id:'speed',value:'2'});R.speed=s.speed===2;
  // fortune = somme du noyau et des modules ; ordre d'inscription = ext, x2, x3, x5
  R.worth=Number.isFinite(worth());
  // ensureV4 assainit tous les modules
  delete s.v4.x5;delete s.v4.x6;delete s.v4.x4;ensureV4();R.ens=!!(s.v4.x5&&s.v4.x6&&s.v4.x4);
  // actions d'affichage seul : pas de sauvegarde, rendu fait, actions de jeu : sauvegarde
  const so=save;let n=0;save=()=>{n++;};
  navigate(tabIndex('rank'));render(true);
  dispatch('rkSel',0);dispatch('rkScale',1);dispatch('mkMode',1);dispatch('wmLayer',0);dispatch('dzRange',30);dispatch('estOpen',0);
  R.uiSaves=n;R.uiSet=['rkSel','rkScale','rvSel','mkMode','wmLayer','dzRange','dzClassic','estOpen'].every(x=>uiOnly.has(x));
  s.cash=1e9;dispatch('luxury',0);/* sauvegarde différée (sauvegarde-differee.js) : programmée, puis écrite */if(typeof saveFlush==='function')saveFlush();R.gameSaves=n-R.uiSaves;save=so;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.hooks.join()==='8,21,24,11'&&R.unknown&&R.handled.length===0&&R.speed&&R.worth&&R.ens&&R.uiSaves===0&&R.uiSet&&R.gameSaves>=1&&!errs.length;
 console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
