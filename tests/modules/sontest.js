/* Ambiance sonore : effets, musique générative (démarrage, humeurs, réglages, persistance), bloc Paramètres. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await b.newPage({viewport:{width:1200,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url+'?son=1'); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 await p.mouse.click(600,400);  // premier geste : démarre la musique
 const R=await p.evaluate(async()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=false;ensureV4();offlineRunning=false;render(true);
  R.btn=!!byId('musicBtn')&&byId('musicBtn').querySelector('svg')!==null;
  await new Promise(r=>setTimeout(r,2600));
  const st=AMB.state();R.started=st.started;R.running=st.running;R.chords=st.chords>=1;
  // tous les effets se jouent sans erreur
  R.fx=['click','cash','alert','tab','buy','win','error','fanfare','inconnu'].every(t=>{try{sfx.play(t);return true}catch(e){return false}});
  // humeurs selon le cycle économique
  s.cycle=3;AMB.tick();R.dark=AMB.state().mood==='dark';
  s.cycle=1;AMB.tick();R.bright=AMB.state().mood==='bright';
  s.cycle=0;AMB.tick();R.neutral=AMB.state().mood==='neutral';
  // réglages : coupure, volumes, persistance
  AMB.toggleMusic(false);R.off=!AMB.state().music&&JSON.parse(localStorage.getItem('billionaire-audio-v1')).music===false;
  AMB.setVol('music',.2);AMB.setVol('sfx',7);R.vol=AMB.prefs.mv===.2&&AMB.prefs.sv===1;
  AMB.toggleMusic(true);R.on=AMB.state().music;
  // s.sound=false coupe tout
  s.sound=false;const n0=AMB.state().chords;AMB.tick();sfx.play('win');R.mute=AMB.state().chords===n0;s.sound=true;
  // page Paramètres : bloc d'ambiance présent
  navigate(tabIndex('settings'));render(true);
  R.block=!!byId('ambMusicVol')&&!!byId('ambSfxVol')&&!!byId('ambToggle');
  return R;
 }).catch(e=>({ERR:e.message}));
 // clic réel sur le bouton du haut
 const before=await p.evaluate(()=>AMB.state().music);
 await p.click('#musicBtn');
 const after=await p.evaluate(()=>AMB.state().music);
 R.click=before!==after;
 console.log(JSON.stringify(R),errs);
 const keys=['btn','started','chords','fx','dark','bright','neutral','off','vol','on','mute','block','click'];
 const ok=!R.ERR&&keys.every(k=>R[k])&&!errs.length;
 console.log(ok?'OK':'ECHEC',R.running?'':'(contexte audio non démarré dans ce navigateur)'); await b.close(); process.exit(ok?0:1);
})();
