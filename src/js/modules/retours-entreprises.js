/* ===== Retours visibles sur les cartes des entreprises =====
   Montée de niveau, record de chiffre d'affaires, acquisition : un petit encart animé (1,5 s) sur la carte de la société
   (liste « Mes sociétés », portefeuille du tableau de bord) et un éclat sur son immeuble dans la scène d'empire. Pas d'écran plein cadre.
   Détection par comparaison avec un instantané de session (rien n'est sauvegardé) : après chaque render, toutes les 2 s, et chaque jour
   pour les records (≥ +10 % au-dessus du meilleur CA vu dans la session, au plus un par société tous les 10 jours).
   Coupé si les notifications sont désactivées, pendant le rattrapage hors connexion et en x6Legacy. Aucun rng(), aucun requestAnimationFrame :
   l'animation est en CSS ; le DOM n'est modifié que pour poser ou retirer un encart. */
const FB_MS=1500;
const FB_TXT={level:l=>'Niveau '+l+' !',record:()=>'Record de CA !',buy:()=>'Acquise !'};
let fbState=null,fbOn={};   /* fbOn[i] = {k, txt, t0} */
const fbAllowed=()=>typeof session!=='undefined'&&session&&!offlineRunning&&!x6Legacy&&s.notifications!==false&&!document.hidden;
function fbSnap(){
 if(!s||!s.businesses)return;
 const lv={};s.businesses.forEach((b,i)=>{if(b)lv[i]=b.level|0;});
 if(!fbState||fbState.ref!==s){fbState={ref:s,lv,rec:{},recDay:{}};return;}   /* nouvelle partie : référence silencieuse */
 const old=fbState.lv;
 Object.keys(lv).forEach(k=>{
  if(old[k]===undefined)fbFlash(+k,'buy');
  else if(lv[k]>old[k])fbFlash(+k,'level',lv[k]);
 });
 Object.keys(fbState.rec).forEach(k=>{if(lv[k]===undefined){delete fbState.rec[k];delete fbState.recDay[k];}});
 fbState.lv=lv;
}
function fbFlash(i,k,arg){
 if(!fbAllowed())return;
 fbOn[i]={k,txt:FB_TXT[k](arg),t0:performance.now()};
 fbApply();
 setTimeout(fbApply,FB_MS+40);
}
/* pose les encarts manquants, retire les expirés (n'écrit dans le DOM que si nécessaire) */
function fbApply(){
 const now=performance.now();
 Object.keys(fbOn).forEach(i=>{
  const f=fbOn[i],age=now-f.t0,live=age<FB_MS;
  if(!live)delete fbOn[i];
  document.querySelectorAll('[data-i="'+i+'"][data-action="companyPanel"],[data-i="'+i+'"][data-action="focusFirm"]').forEach(el=>{
   const pop=el.querySelector(':scope>.fb-pop');
   if(!live){if(pop)pop.remove();if(el.classList.contains('fb-on'))el.classList.remove('fb-on','fb-level','fb-record','fb-buy');return;}
   if(!pop){const sp=document.createElement('span');sp.className='fb-pop';sp.textContent=f.txt;sp.style.animationDelay=(-age)+'ms';el.appendChild(sp);}
   if(!el.classList.contains('fb-on'))el.classList.add('fb-on','fb-'+f.k);
  });
  document.querySelectorAll('.em-b[data-b="'+i+'"]').forEach(g=>{
   if(!live){if(g.classList.contains('fb-hit'))g.classList.remove('fb-hit');return;}
   if(!g.classList.contains('fb-hit')){g.classList.add('fb-hit');g.style.animationDelay=(-age)+'ms';}
  });
 });
}
/* records de chiffre d'affaires : une fois par jour de jeu */
function fbDay(){
 if(x6Legacy||offlineRunning||!s||!s.businesses)return;
 if(!fbState||fbState.ref!==s)fbSnap();
 const day=Math.floor(s.t/DAY);
 s.businesses.forEach((b,i)=>{
  if(!b)return;
  const r=Math.max(0,businessFinance(b,i).revenue||0),best=fbState.rec[i];
  if(best===undefined){fbState.rec[i]=r;fbState.recDay[i]=day;return;}
  if(r>best*1.1&&best>0&&day-(fbState.recDay[i]||0)>=10){fbState.recDay[i]=day;fbFlash(i,'record');}
  if(r>best)fbState.rec[i]=r;
 });
}
{const _render=render;render=function(...a){const r=_render.apply(this,a);try{fbSnap();if(Object.keys(fbOn).length)fbApply();}catch(e){}return r;};}
setInterval(()=>{if(typeof session!=='undefined'&&session&&s)fbSnap();},2000);
onDay(fbDay);
