/* === RATTRAPAGE PAR TRANCHES ===
   Une longue absence représente jusqu'à 14 400 pas de simulation. Au-delà de CATCHUP_SYNC pas, ils sont exécutés par tranches
   de ~14 ms avec un écran de progression, au lieu de bloquer l'interface. La sauvegarde est suspendue pendant le calcul :
   si l'onglet est fermé en cours de route, l'ancien horodatage est conservé et le rattrapage reprendra au prochain chargement. */
const CATCHUP_SYNC=600, CATCHUP_SLICE=14;
let catchUp=null, catchUpRun=0;
function catchUpView(on){
 for(const el of document.querySelectorAll('#sidebar,main,#quick-dock'))el.inert=on;
 let box=byId('catchup');
 if(!on){box?.remove();return;}
 if(!box){
  box=document.createElement('div');box.id='catchup';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
  box.innerHTML='<div class="catchup-card"><strong>Retour dans la simulation</strong><p>Calcul de ton absence…</p><div class="catchup-bar"><i id="catchup-fill"></i></div><small id="catchup-pct">0 %</small></div>';
  document.body.appendChild(box);
 }
}
function catchUpPaint(){
 if(!catchUp)return;
 const pct=Math.floor(catchUp.n*100/catchUp.total);
 const fill=byId('catchup-fill'), label=byId('catchup-pct');
 if(fill)fill.style.width=pct+'%';
 if(label)label.textContent=pct+' %';
}
function startCatchUp(total,onDone){
 const run=++catchUpRun;
 catchUp={total,n:0};
 catchUpView(true);
 const finish=()=>{
  if(run!==catchUpRun)return;
  const n=catchUp.n;catchUp=null;catchUpView(false);onDone(n);
 };
 const slice=()=>{
  if(run!==catchUpRun)return;
  const t0=performance.now();
  offlineRunning=true;
  try{
   while(catchUp.n<total&&performance.now()-t0<CATCHUP_SLICE){step(true);catchUp.n++;}
  }catch(err){
   console.error(err);total=catchUp.n;
   notice('Le rattrapage a été interrompu. La partie reprend à cet instant.','bad');
  }finally{offlineRunning=false;}
  if(catchUp.n<total){catchUpPaint();setTimeout(slice,0);}else finish();
 };
 setTimeout(slice,30);
}
function catchUpAway(elapsed){
 const before=walletSnapshot();
 const report=n=>{
  offlineReport=offlineDelta(before,n);
  s.stats.offline=Math.min(LIMIT,s.stats.offline+Math.max(0,s.cash-before.cash));
  offlineMessage='Retour hors connexion · '+n+' s simulées · '+offlineReport.cash+' en banque.';
  log('Retour dans la simulation',offlineMessage,'good');
 };
 if(elapsed<=CATCHUP_SYNC){
  offlineRunning=true;try{for(let i=0;i<elapsed;i++)step(true);}finally{offlineRunning=false;}
  report(elapsed);return false;
 }
 startCatchUp(elapsed,n=>{report(n);lastTick=Date.now();lastSavedTick=s.t;save();render(true);});
 return true;
}

function load(){
 catchUpRun++;catchUp=null;catchUpView(false);
 offlineReport=null;offlineMessage='';skipDamagedBackup=false;
 try{editToken=localStorage.getItem(KEY);}catch{storageOK=false;}
 const legacy=!editToken&&slot==='1'&&storageOK?localStorage.getItem(LEGACY):null;
 const lsBackup=storageOK?localStorage.getItem(KEY+':backup'):null;
 for(const raw of [newerSave(editToken,idbCache[KEY]),lsBackup,idbCache[KEY+':backup'],legacy]){
  if(!raw)continue;
  try{
   const restored=validate(decodeSave(raw));
   if((restored.profile.mode==='sandbox')!==(slot==='sandbox'))continue;
   s=restored;ensureV4();session=true;break;
  }catch{
   if(raw===editToken)skipDamagedBackup=true;
   if(storageOK&&!localStorage.getItem(KEY+':recovery')){
    try{localStorage.setItem(KEY+':recovery',raw);}catch{}
   }
   notice('Une sauvegarde illisible a été isolée.','bad');
  }
 }
 const preferredTheme=readThemePreference();
 if(session){
  ensureV4();
  if(preferredTheme)applyTheme(preferredTheme);
  else{applyTheme(s.theme);writeThemePreference(s.theme);}
 }else{
  applyTheme(preferredTheme||s.theme||'original');
 }
 if(!session)return;
 ensureV4();
 refreshLuxury();technologyBonuses();riskPressure();
 if(!s.paused){
  const elapsed=clip(Math.floor((Date.now()-s.stamp)/1000),0,modes().away);
  if(elapsed>=8){
   if(catchUpAway(elapsed))return;
  }
 }
 save();
}

