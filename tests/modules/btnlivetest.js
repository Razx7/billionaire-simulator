/* Boutons à jour (modules/boutons-a-jour.js) : un bouton grisé faute d'argent se réactive tout seul à la seconde suivante,
   sans changer de page (et se grise si l'argent manque) ; aucun rendu en plus quand rien ne change ; coupé au rattrapage. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');
 const R=await p.evaluate(()=>{const R={};
  offlineRunning=true;s=fresh();s.seed=3;s.profile.mode='normal';s.cash=0;session=true;s.paused=true;ensureV4();offlineRunning=false;
  navigate(tabIndex('business'));render(true);refreshLive();
  const off=()=>document.querySelectorAll('#view button[data-action][disabled]').length;
  const n0=off();
  // l'argent arrive : sans changer de page, les boutons se réactivent au rafraîchissement suivant
  s.cash=1e12;refreshLive();const n1=off();R.enable=n1<n0;
  // rien ne change : aucun nouveau rendu
  let renders=0;const _r=render;render=function(){renders++;return _r.apply(this,arguments);};
  refreshLive();refreshLive();R.quiet=renders===0;
  // l'argent manque : ils se grisent de nouveau
  s.cash=0;refreshLive();R.disable=off()===n0&&renders===1;
  // au rattrapage : rien
  s.cash=1e12;offlineRunning=true;refreshLive();R.offline=renders===1;offlineRunning=false;refreshLive();R.after=off()===n1;
  render=_r;
  // la page des sociétés détenues et le tableau de bord fonctionnent aussi (pas d'erreur, pas de boucle)
  for(const t of ['owned','dashboard','estate','luxury','work']){if(tabIndex(t)<0)continue;navigate(tabIndex(t));render(true);s.cash=0;refreshLive();s.cash=1e12;refreshLive();}
  R.noSave=!('btn' in s.v4);
  return R;});
 console.log(JSON.stringify(R),JSON.stringify(errs));
 await b.close();
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
