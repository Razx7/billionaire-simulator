const estatePrice=i=>round(properties[i][1]*macro()[3]*(activeEvent()?.[6]||1));
function dispatch(name,i=0,j=0){
 userActed=true;
 const readOnly=['companyPanel','closeCompany','companyList','catalogList','hrList','hrClose','hrFocus','hrSelectAll','hrClear','recruitQty','collapseNav','markAlerts','focusFirm','go','team','selectAsset','filterPrev','filterNext','gotoSlot','period','full','recover','navigateAsset','catalogItem','searchPage','toggleWidget','casChip','rouBet','rouClear','rouUndo','rouRepeat','rouDouble','x6Tab'].includes(name)||name==='export'||uiOnly.has(name);
 if(!readOnly&&name!=='newGame'&&!canWrite())return;
 sfx.play('click');
 try{
  actions[name](i,j);
  if(!readOnly&&!['import','save','newGame'].includes(name)){ensureV4();s.v4.esg=computeESG();refreshLuxury();technologyBonuses();render(true);if(typeof saveSoon==='function')saveSoon();else save();}
 }catch(err){notice(err.message,'bad');}
}
function syncTime(repaint=true){
 if(!session||blocked||catchUp)return;
 const now=Date.now();
 if(s.paused){lastTick=now;return;}
 const elapsed=clip(Math.floor((now-lastTick)*s.speed/1000),0,modes().away);
 if(elapsed===0)return;
 lastTick=elapsed===modes().away?now:lastTick+elapsed*1000/s.speed;
 if(elapsed>CATCHUP_SYNC){
  startCatchUp(elapsed,()=>{if(s.t-lastSavedTick>=20){save();lastSavedTick=s.t;}render(true);});
  return;
 }
 for(let i=0;i<elapsed;i++)step(elapsed>8);
 if(s.t-lastSavedTick>=20){save();lastSavedTick=s.t;}
 header();
 const focus=document.activeElement;
 const editing=focus&&byId('view').contains(focus)&&['INPUT','SELECT','CANVAS'].includes(focus.tagName);
 if(repaint&&!editing&&!chartHover&&!byId('view').querySelector('details[open]'))refreshLive();
}
function boot(){
 const initialTheme=readThemePreference();
 if(initialTheme)document.body.dataset.theme=initialTheme;
 load();
 byId('nav').innerHTML=navLayout();
 byId('nav').addEventListener('click',e=>{
  const b=e.target.closest('button[data-i]');
  if(!b)return;
  syncTime(false);
  navigate(Number(b.dataset.i));
  byId('sidebar')?.classList.remove('open');
  byId('menu')?.setAttribute('aria-expanded','false');
 });
 navigate(tabs.findIndex(t=>t[0]==='home'));
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(b&&!b.disabled){
   syncTime(false);dispatch(b.dataset.action,Number(b.dataset.i),Number(b.dataset.j));
  }
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='staffIndex'){staffIndex=Number(e.target.value);render();return;}
  if(e.target.id==='autoJob'&&canWrite()){s.autoJob=Number(e.target.value);save();return;}
  handleChange(e.target);
 });
 byId('pause').onclick=()=>{syncTime(false);dispatch('pause');};
 byId('menu').onclick=()=>byId('menu').setAttribute('aria-expanded',String(byId('sidebar').classList.toggle('open')));
 byId('import').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file||!canWrite())return;
  try{
   if(file.size>4200000)throw Error('Sauvegarde trop volumineuse.');
   const imported=validate(decodeSave(await file.text()));
   importSave(imported);
  }catch(err){notice(err instanceof SyntaxError?'Le fichier ne contient pas de JSON valide.':err.message,'bad');}
 };
 window.addEventListener('resize',plot);
 window.addEventListener('storage',e=>{
  if(e.key===KEY&&session&&e.newValue!==editToken){blocked=true;notice('Partie ouverte ailleurs. Recharge cette page pour retrouver la dernière sauvegarde.','bad');}
 });
 window.addEventListener('pagehide',()=>{syncTime();save();});
 document.addEventListener('visibilitychange',()=>{syncTime();if(document.hidden)save();});
 wireV2();
 lastTick=Date.now();setInterval(syncTime,250);
}
