/* ---------- Écran titre : intro courte puis menu principal ----------
   Le HTML (#title) est dans le corps de la page : il s'affiche pendant le chargement du fichier. Ici : étapes réelles (sauvegarde lue, images
   décodées, polices prêtes), skyline qui s'allume, puis menu (Continuer, Nouvelle partie, Charger, Paramètres, emplacements).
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
 const lit=byId('tiLit');if(!lit)return;
 if(lit.style.animation!=='none'){const cur=getComputedStyle(lit).clipPath;lit.style.animation='none';lit.style.clipPath=cur;void lit.offsetWidth;lit.style.transition='clip-path .7s cubic-bezier(.2,.7,.2,1)';}
 lit.style.clipPath='inset(0 '+(100-Math.round(p*100))+'% 0 0)';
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
function tiAct(what){
 if(what==='continue'){if(!session)return;tiClose();navigate(0);}
 else if(what==='new'){tiClose();navigate(tabIndex('home'));}
 else if(what==='import'){byId('import').click();}
 else if(what==='settings'){tiClose();navigate(tabIndex('settings'));}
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
  if(e.key==='Enter'&&el.classList.contains('ti-ready')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();tiAct(session?'continue':'new');}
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
