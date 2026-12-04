/* ---------- Écran titre : intro courte puis menu principal ----------
   Le HTML (#title) est dans le corps de la page : il s'affiche pendant le chargement du fichier. Ici : étapes réelles (sauvegarde lue, images
   décodées, polices prêtes), skyline qui s'allume, puis menu (Continuer, Nouvelle partie, Charger, Paramètres (panneau dans le menu : thème et son, sans lancer la partie), emplacements).
   Ignoré automatiquement en test automatisé (navigator.webdriver) sauf avec ?titre. Aucune donnée de sauvegarde. */
const TI_TIPS=[
 'Ton énergie limite le travail : repose-toi avant de lancer un gros contrat.',
 'Le Livret réglementé rapporte tous les jours, même quand tu ne joues pas.',
 'Ne mets pas toute ta fortune dans un seul secteur : une crise peut vider ta trésorerie.',
 'Recrute un responsable RH : il recrute et forme tes équipes à ta place.',
 'Un score ESG élevé protège tes sociétés des sanctions.',
 'Crée une salle dans « Amis » pour comparer ta fortune à celle de tes amis.',
 'Passe en vitesse ×4 quand tu attends un achat : la partie continue hors connexion.'
];
let tiOpen=false;
const tiSlotName=(key,i)=>{try{return browserSlotLabel(key,i).replace(/^Partie \d+ · /,'').replace(/^Sandbox · /,'');}catch{return 'libre';}};
function tiSet(p,label){
 const bar=byId('tiLit');if(!bar)return;
 if(bar.style.animation!=='none'){const w=getComputedStyle(bar).width;bar.style.animation='none';bar.style.width=w;void bar.offsetWidth;bar.style.transition='width .7s cubic-bezier(.2,.7,.2,1)';}
 bar.style.width=Math.round(p*100)+'%';
 if(label)byId('tiLabel').textContent=label;
 byId('tiPct').textContent=Math.round(p*100)+' %';
}
function tiRefresh(){
 const c1=byId('tiCont1'),c2=byId('tiCont2'),cont=byId('tiContinue');if(!c1)return;
 if(session){
  c1.textContent='Continuer';
  c2.textContent=s.profile.group+' · '+compact(worth())+' · jour '+day();
  cont.disabled=false;
 }else{c1.textContent='Continuer';c2.textContent='Aucune partie sur cet emplacement';cont.disabled=true;}
 const box=byId('tiSlots');
 box.innerHTML=SLOTS.map((k,i)=>'<button type="button" class="ti-slot" data-slot="'+i+'" aria-pressed="'+(slot===k)+'" title="Ouvrir cet emplacement">'+(k==='sandbox'?'Sandbox':'Partie '+(i+1))+' : '+esc(tiSlotName(k,i))+'</button>').join('');
}
function tiClose(){
 const el=byId('title');if(!el||!tiOpen)return;
 tiOpen=false;
 ['sidebar','quick-dock'].forEach(id=>{const e=byId(id);if(e)e.inert=false;});
 const m=document.querySelector('body>main');if(m)m.inert=false;
 el.classList.add('ti-out');
 setTimeout(()=>el.remove(),700);
}
function tiMenuReady(){
 const el=byId('title');if(!el||el.classList.contains('ti-ready'))return;
 tiRefresh();el.classList.add('ti-ready');
 setTimeout(()=>{const b=session?byId('tiContinue'):el.querySelector('[data-ti="new"]');if(b&&tiOpen)b.focus({preventScroll:true});},350);
}
const TI_DIFF=[['relax','Détente','Revenus généreux, chocs atténués'],['normal','Normal','Expérience de référence'],['expert','Expert','Revenus réduits, chocs plus forts'],['hardcore','Hardcore','Très peu de revenus, chocs violents'],['sandbox','Sandbox','Budget libre pour tester']];
function tiNewOpen(){
 const el=byId('title'),box=byId('tiNew');if(!box)return;
 const logos=LOGOS;
 box.innerHTML='<form id="tiForm" autocomplete="off"><h2>Nouvelle partie</h2>'
  +'<div class="ti-row"><label class="ti-f"><span>Nom du joueur</span><input name="tiName" maxlength="32" placeholder="Facultatif"></label>'
  +'<label class="ti-f"><span>Nom du groupe</span><input name="tiGroup" maxlength="45" value="Groupe Horizon"></label></div>'
  +'<fieldset class="ti-f"><legend>Logo</legend><div class="ti-chips ti-logos">'+logos.map((l,i)=>'<label class="ti-chip ti-logo"><input type="radio" name="tiLogo" value="'+l+'"'+(i===0?' checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>'
  +'<label class="ti-f"><span>Pays de départ</span><select name="tiCountry">'+positionOptions.map(([i,n])=>'<option value="'+i+'"'+(i===selectedCountry?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
  +'<fieldset class="ti-f"><legend>Difficulté</legend><div class="ti-diff">'+TI_DIFF.map(([k,n,d])=>'<label class="ti-card"><input type="radio" name="tiMode" value="'+k+'"'+(k==='normal'?' checked':'')+'><span><strong>'+n+'</strong><small>'+d+'</small></span></label>').join('')+'</div></fieldset>'
  +'<label class="ti-f ti-cash" hidden><span>Budget de départ (€)</span><input name="tiCash" type="number" min="0" max="10000000000000" step="1" value="25000"></label>'
  +'<fieldset class="ti-f ti-slotsel"><legend>Emplacement</legend><div class="ti-chips">'+['1','2','3'].map((k,i)=>{const n=tiSlotName(k,i);return '<label class="ti-chip"><input type="radio" name="tiSlot" value="'+k+'"'+(k===(slot==='sandbox'?'1':slot)?' checked':'')+'><span>Partie '+k+(n==='libre'?' (libre)':' : '+esc(n))+'</span></label>';}).join('')+'</div><small class="ti-warn" id="tiWarn"></small></fieldset>'
  +'<div class="ti-actions"><button type="submit" class="ti-btn ti-main ti-go-btn"><span class="ti-t"><strong>Lancer l’aventure</strong></span></button><button type="button" class="ti-btn" data-ti="back"><span class="ti-t"><strong>Retour</strong></span></button></div></form>';
 const form=byId('tiForm'),sync=()=>{
  const sb=form.tiMode.value==='sandbox';
  form.querySelector('.ti-cash').hidden=!sb;
  form.querySelector('.ti-slotsel').hidden=sb;
  const k=form.tiSlot.value,i=SLOTS.indexOf(k),n=tiSlotName(k,i);
  byId('tiWarn').textContent=!sb&&n!=='libre'?'Cet emplacement contient « '+n+' » : elle sera remplacée.':'';
 };
 form.addEventListener('change',sync);sync();
 form.addEventListener('submit',e=>{e.preventDefault();tiLaunch(form);});
 el.classList.add('ti-newmode');
 setTimeout(()=>{const i=form.querySelector('input[name="tiName"]');if(i&&tiOpen)i.focus({preventScroll:true});},120);
}
/* [id, libellé, fond, panneau, bordure, texte, discret, accent, gain, perte] : copie des variables des thèmes pour l'aperçu */
const TI_THEMES=[['prestige','Prestige (noir et or)','#070605','#16130e','#5a4a2c','#f6efe0','#b7a98c','#e3c27a','#8fd9a8','#ff8f80'],
 ['empire','Empire (nuit vitrée)','#050b1f','#0b1533','#1f3270','#eaf1ff','#93a6d8','#4da3ff','#36e0a0','#ff7a90'],
 ['original','Original (vert & or)','#0b100f','#111b19','#283c35','#f2f3ed','#9eb2a9','#e9c47d','#6ee5ae','#ff9c9c'],
 ['slate','Galerie (clair)','#eef0f6','#ffffff','#d6dae8','#0a0e2a','#566079','#1b2cf0','#0b7a4f','#c4203d'],
 ['emerald','Nuit (bleu)','#070a1c','#0e1330','#252d5c','#eceeff','#9ba4d8','#8a98ff','#4fe3a1','#ff8097'],
 ['terminal','Terminal','#050705','#0a0f0a','#1e381e','#d8f8d8','#78a878','#ffb000','#33ff33','#ff4d4d'],
 ['neon','Néon','#090914','#121326','#2d325a','#f4f5ff','#9ba2d1','#f7b955','#00f5a0','#ff5c8a']];
function tiPreview(k){
 const c=TI_THEMES.find(x=>x[0]===k)||TI_THEMES[0];
 return '<div class="ti-pv" style="background:'+c[2]+';border-color:'+c[4]+'"><div class="ti-pv-card" style="background:'+c[3]+';border-color:'+c[4]+';color:'+c[5]+'"><strong>Aperçu : '+esc(c[1])+'</strong><small style="color:'+c[6]+'">Texte secondaire</small>'
  +'<div class="ti-pv-row"><span class="ti-pv-btn" style="background:'+c[7]+';color:'+c[2]+'">Bouton</span><b style="color:'+c[8]+'">+12,4 %</b><b style="color:'+c[9]+'">−3,1 %</b></div></div></div>';
}
function tiSettingsOpen(){
 const el=byId('title'),box=byId('tiNew');if(!box)return;
 const cur=document.body.dataset.theme||'prestige',p=AMB.prefs;
 box.innerHTML='<form id="tiForm" autocomplete="off"><h2>Paramètres</h2>'
  +'<fieldset class="ti-f"><legend>Thème visuel</legend><div class="ti-chips">'+TI_THEMES.map(([k,n,c2,c3,c4,c5,c6,c7,c8])=>'<label class="ti-chip"><input type="radio" name="tiTheme" value="'+k+'"'+(k===cur?' checked':'')+'><span><i class="ti-sw" style="background:linear-gradient(90deg,'+c2+' 0 34%,'+c7+' 34% 67%,'+c8+' 67%)"></i>'+n+'</span></label>').join('')+'</div></fieldset><div id="tiPv" aria-live="polite">'+tiPreview(cur)+'</div>'
  +'<fieldset class="ti-f"><legend>Son</legend><div class="ti-chips"><label class="ti-chip"><input type="checkbox" name="tiMusic"'+(p.music?' checked':'')+'><span>Musique</span></label></div></fieldset>'
  +'<label class="ti-f"><span>Volume de la musique</span><input type="range" name="tiMv" min="0" max="100" value="'+Math.round(p.mv*100)+'"></label>'
  +'<label class="ti-f"><span>Volume des effets</span><input type="range" name="tiSv" min="0" max="100" value="'+Math.round(p.sv*100)+'"></label>'
  +'<div class="ti-actions"><button type="button" class="ti-btn ti-main" data-ti="back"><span class="ti-t"><strong>Retour au menu</strong></span></button></div></form>';
 const form=byId('tiForm');
 form.addEventListener('change',e=>{
  const n=e.target.name;
  if(n==='tiTheme'){try{applyTheme(e.target.value);writeThemePreference(e.target.value);}catch{}byId('tiPv').innerHTML=tiPreview(e.target.value);}
  else if(n==='tiMusic')AMB.toggleMusic(e.target.checked);
 });
 form.addEventListener('input',e=>{
  if(e.target.name==='tiMv')AMB.setVol('music',e.target.value/100);
  else if(e.target.name==='tiSv')AMB.setVol('sfx',e.target.value/100);
 });
 form.addEventListener('submit',e=>e.preventDefault());
 el.classList.add('ti-newmode');
 setTimeout(()=>{const b=form.querySelector('input[name="tiTheme"]:checked');if(b&&tiOpen)b.focus({preventScroll:true});},120);
}
function tiNewClose(){
 const el=byId('title');if(!el)return;
 el.classList.remove('ti-newmode');
 const b=el.querySelector('[data-ti="new"]');if(b)b.focus({preventScroll:true});
}
function tiLaunch(form){
 const before=s;
 try{
  navigate(tabIndex('home'));
  const put=(id,v)=>{const e=byId(id);if(!e)throw Error('Formulaire indisponible.');e.value=v;};
  put('newName',form.tiName.value);put('newGroup',form.tiGroup.value);put('newLogo',form.tiLogo.value);put('newCountry',form.tiCountry.value);
  const mode=form.tiMode.value;put('newMode',mode);
  if(mode==='sandbox')put('sandboxCash',form.tiCash.value);
  newSlot=mode==='sandbox'?'sandbox':form.tiSlot.value;
  startNew();
  if(s!==before)tiClose();
 }catch(err){notice(err.message,'bad');}
}
function tiAct(what){
 if(what==='continue'){if(!session)return;tiClose();navigate(0);}
 else if(what==='new')tiNewOpen();
 else if(what==='back')tiNewClose();
 else if(what==='import'){byId('import').click();}
 else if(what==='settings')tiSettingsOpen();
}
function titleStart(){
 const el=byId('title');if(!el)return;
 if(document.documentElement.classList.contains('ti-off')){el.remove();return;}
 tiOpen=true;
 ['sidebar','quick-dock'].forEach(id=>{const e=byId(id);if(e)e.inert=true;});
 const m=document.querySelector('body>main');if(m)m.inert=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, t0=performance.now(), minMs=reduce?350:2600;
 byId('tiTip').textContent='Astuce : '+TI_TIPS[(Math.floor(Date.now()/60000)+TI_TIPS.length*7)%TI_TIPS.length];
 el.classList.add('ti-go');
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-ti]'),sl=e.target.closest('[data-slot]');
  if(b&&!b.disabled)tiAct(b.dataset.ti);
  else if(sl){gotoSlot(Number(sl.dataset.slot));tiRefresh();}
  else if(!el.classList.contains('ti-ready')){tiSet(1,'Prêt');tiMenuReady();}
 });
 document.addEventListener('keydown',e=>{
  if(!tiOpen)return;
  if((e.key==='Enter'||e.key===' ')&&!el.classList.contains('ti-ready')){e.preventDefault();tiSet(1,'Prêt');tiMenuReady();return;}
  if(e.key==='Escape'&&el.classList.contains('ti-newmode')){e.preventDefault();tiNewClose();return;}
  if(e.key==='Enter'&&el.classList.contains('ti-ready')&&!el.classList.contains('ti-newmode')&&!(e.target.closest&&e.target.closest('button,input,select,form'))){e.preventDefault();tiAct(session?'continue':'new');}
 });
 /* étapes réelles */
 const decode=name=>{
  const v=getComputedStyle(document.documentElement).getPropertyValue(name),m=/url\((.+)\)/.exec(v);
  if(!m)return Promise.resolve();
  const img=new Image();img.src=m[1].replace(/^["']|["']$/g,'');
  return (img.decode?img.decode():Promise.resolve()).catch(()=>{});
 };
 tiSet(.4,session?'Sauvegarde lue':'Nouvelle aventure');
 Promise.all([decode('--img-title'),decode('--img-menu')]).then(()=>{tiSet(.72,'Images prêtes');return document.fonts&&document.fonts.ready;}).catch(()=>{}).then(()=>{
  tiSet(.92,'Dernières vérifications');
  const wait=Math.max(0,minMs-(performance.now()-t0));
  setTimeout(()=>{if(!tiOpen||el.classList.contains('ti-ready'))return;tiSet(1,'Prêt');setTimeout(tiMenuReady,reduce?0:450);},wait);
 });
}
