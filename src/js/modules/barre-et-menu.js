/* ---------- Barre du haut : sélecteur de vitesse ; menu : encart profil ----------
   Éléments créés au chargement, tenus à jour 1×/s (léger : ne touche le DOM que si le texte change). Aucune donnée de sauvegarde. */
const SPEED_OPTS=[[.5,'×0,5'],[1,'×1'],[2,'×2'],[4,'×4']];
(function chromeInit(){
 const clock=byId('clock'), sidebar=byId('sidebar'), nav=byId('nav');
 if(clock&&!byId('speedTop')){
  const sel=document.createElement('select');sel.id='speedTop';sel.setAttribute('aria-label','Vitesse du jeu');sel.title='Vitesse du jeu';
  sel.innerHTML=SPEED_OPTS.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('');
  clock.after(sel);
 }
 if(sidebar&&nav&&!byId('sideProfile')){
  const b=document.createElement('button');b.id='sideProfile';b.type='button';b.dataset.action='go';b.hidden=true;
  b.innerHTML='<span class="sp-crown" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg></span><span class="sp-txt"><strong id="spName"></strong><small id="spLvl"></small></span>';
  nav.after(b);
 }
})();
onChange(function(target){
 if(target.id!=='speedTop')return false;
 if(canWrite()){s.speed=Number(target.value);save();}
 return true;
});
function chromeTick(){
 if(!session||!s||!s.profile)return;
 const sp=byId('speedTop');
 if(sp&&sp!==document.activeElement&&sp.value!==String(s.speed))sp.value=String(s.speed);
 const p=byId('sideProfile');
 if(p){
  p.hidden=false;
  const i=tabIndex('settings');if(i>=0&&p.dataset.i!==String(i))p.dataset.i=String(i);
  const n=byId('spName'),l=byId('spLvl'),name=s.profile.group||'Mon groupe',lvl=level()+' · v7.4';
  if(n&&n.textContent!==name)n.textContent=name;
  if(l&&l.textContent!==lvl)l.textContent=lvl;
 }
}
setInterval(chromeTick,1000);
