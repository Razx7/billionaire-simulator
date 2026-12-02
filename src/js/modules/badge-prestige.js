/* ===== Badge de prestige =====
   Pastille en chiffres romains sur la couronne de l'encart profil (#sideProfile) dès le rang 1 de Dynastie ; infobulle : rang et prochain seuil.
   Mise à jour 1×/s, le DOM n'est touché que si le texte change. Purement visuel : rien n'est sauvegardé, aucun rng(). */
const PRESTIGE_ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
function prestigeBadgeTick(){
 if(typeof session==='undefined'||!session||!s)return;
 const p=byId('sideProfile'),crown=p&&p.querySelector('.sp-crown');if(!crown)return;
 const r=s.prestige|0;let b=byId('spRank');
 if(r<1){if(b)b.remove();if(p.title)p.removeAttribute('title');delete p.dataset.rank;return;}
 if(!b){b=document.createElement('span');b.id='spRank';b.className='sp-rank';b.setAttribute('aria-hidden','true');crown.appendChild(b);}
 const txt=PRESTIGE_ROMAN[r]||String(r);
 if(b.textContent!==txt)b.textContent=txt;
 const tip=r>=PRESTIGE_MAX?'Dynastie rang '+r+' · rang maximal':'Dynastie rang '+r+' / '+PRESTIGE_MAX+' · prochain rang à '+compact(prestigeNeed());
 if(p.title!==tip)p.title=tip;
 if(p.dataset.rank!==String(r))p.dataset.rank=String(r);
}
setInterval(()=>{try{prestigeBadgeTick();}catch(e){}},1000);
