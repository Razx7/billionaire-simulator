/* Sauvegarde différée (modules/sauvegarde-differee.js) : après un clic, l'écran est rendu d'abord et la partie est sauvegardée
   juste après (une image) ; plusieurs clics rapides = une seule sauvegarde ; contenu identique ; fermeture de page = sauvegarde immédiate. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');await p.waitForTimeout(500);
 const R=await p.evaluate(async()=>{const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  offlineRunning=true;s=fresh();session=true;s.paused=true;ensureV4();offlineRunning=false;save();
  s.paused=true;Object.assign(actions,{tSave:()=>{s.cash+=7;}});
  const rev0=s.revision;let saves=0;const _sv=save;save=function(){saves++;return _sv.apply(this,arguments);};
  dispatch('tSave');R.renderFirst=s.revision===rev0&&saves===0;            // rien n'est encore écrit au retour du clic
  await wait(300);R.saved=saves===1&&s.revision===rev0+1;
  const raw=localStorage.getItem(KEY);R.content=!!raw&&raw===editToken;
  // cinq clics rapides : une seule sauvegarde, avec le dernier état
  saves=0;const c=s.cash;for(let i=0;i<5;i++)dispatch('tSave');await wait(300);R.coalesce=saves===1&&s.cash===c+35;
  {const d=decodeSave(localStorage.getItem(KEY));R.roundTrip=!!d&&d.cash===s.cash&&!!validate(migrate(JSON.parse(JSON.stringify(d))));}
  // une sauvegarde immédiate absorbe celle en attente ; la fermeture de page la force
  saves=0;dispatch('tSave');save();await wait(300);R.absorb=saves===1;
  saves=0;dispatch('tSave');window.dispatchEvent(new Event('pagehide'));R.pagehide=saves>=1;await wait(300);R.noExtra=saves<=2;
  save=_sv;return R;});
 console.log(JSON.stringify(R),JSON.stringify(errs));
 await b.close();
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
