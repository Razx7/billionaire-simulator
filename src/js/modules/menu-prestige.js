/* ===== Menu principal « Luxe et prestige » : habillage noir et or de l'écran titre (#title) =====
   Ajoute au menu existant (modules/ecran-titre.js, inchangé) : poussière d'or qui monte lentement (16 grains, CSS seul), et sur grand écran
   une carte de membre noire (.mp-card) au nom du groupe : logo, fortune nette, jour, mode ; sans partie : « Ta place est réservée ».
   La carte s'incline vers la souris (variables CSS écrites seulement au mouvement du pointeur, jamais périodiquement).
   Rien de sauvegardé, aucun rng() ; tout disparaît avec l'écran titre. Style css/99-menu-prestige.css (sélecteurs #title : prime sur les thèmes). */
const MP_MODES={relax:'Détente',normal:'Normal',expert:'Expert',hardcore:'Hardcore',sandbox:'Sandbox'};
function mpTitleDecor(){
 const el=byId('title');if(!el||el.dataset.mp)return;
 el.dataset.mp='1';
 const bg=el.querySelector('.ti-bg');
 if(bg){const d=document.createElement('div');d.className='mp-dust';d.setAttribute('aria-hidden','true');
  /* positions fixes et variées sans tirage : suites décalées */
  d.innerHTML=Array.from({length:16},(_,i)=>'<i style="--x:'+((i*37+11)%97)+'%;--s:'+(2+(i*7)%4)+'px;--t:'+(11+(i*5)%9)+'s;--d:-'+((i*13)%17)+'s;--o:'+(.35+((i*3)%5)/10)+'"></i>').join('');
  bg.appendChild(d);}
 const card=document.createElement('div');card.className='mp-card';card.setAttribute('aria-hidden','true');el.appendChild(card);
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const x=(e.clientX/innerWidth-.5).toFixed(2),y=(e.clientY/innerHeight-.5).toFixed(2);
  if(card.style.getPropertyValue('--mx')!==x)card.style.setProperty('--mx',x);
  if(card.style.getPropertyValue('--my')!==y)card.style.setProperty('--my',y);
 },{passive:true});
}
function mpCardHtml(){
 const chip='<span class="mp-chip"><i></i><i></i><i></i></span>';
 if(typeof session==='undefined'||!session||!s||!s.profile)
  return '<div class="mp-top"><span class="mp-brand">Billionaire <b>Black</b></span><span class="mp-logo">♛</span></div>'+chip
   +'<div class="mp-mid"><small>Membre</small><strong>Ta place est réservée</strong></div>'
   +'<div class="mp-bot"><span>Nouvelle partie</span><span>N° 0001</span></div>';
 let net=0;try{net=liveValues().net;}catch(e){try{net=worth();}catch(e2){}}
 let lv='';try{lv=level();}catch(e){}
 const d=typeof day==='function'?day():Math.floor(s.t/DAY);
 return '<div class="mp-top"><span class="mp-brand">Billionaire <b>Black</b></span><span class="mp-logo">'+esc(s.profile.logo||'♛')+'</span></div>'+chip
  +'<div class="mp-mid"><small>Fortune nette</small><strong>'+compact(net)+'</strong>'+(lv?'<em>'+esc(lv)+'</em>':'')+'</div>'
  +'<div class="mp-bot"><span class="mp-name">'+esc(s.profile.group||'')+'</span><span>Jour '+d+' · '+esc(MP_MODES[s.profile.mode]||'')+'</span></div>';
}
function mpCardSync(){
 const c=document.querySelector('#title .mp-card');if(!c)return;
 const h=mpCardHtml();if(c.dataset.h!==h){c.innerHTML=h;c.dataset.h=h;}
}
{const _r=tiRefresh;tiRefresh=function(){const r=_r.apply(this,arguments);try{mpTitleDecor();mpCardSync();}catch(e){}return r;};}
try{mpTitleDecor();}catch(e){}
