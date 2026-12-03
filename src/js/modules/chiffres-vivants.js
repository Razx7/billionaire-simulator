/* ===== Chiffres vivants (style : css/99-chiffres-vivants.css) =====
   - Les montants [data-live] et le solde défilent plus longtemps quand l'écart est grand (updateCounter, ui/helpers-calculs-affichage.js),
     et s'illuminent (cvSurge) quand ils montent d'au moins 3 % d'un coup.
   - Après un clic sur un bouton d'action qui change les liquidités, quelques pièces volent : du solde vers le bouton pour une dépense,
     du bouton vers le solde pour une rentrée d'argent (le solde « encaisse » à l'arrivée).
   - Passage à un nouveau palier de richesse (level()) : éclat doré sur le solde et la fortune nette.
   Purement visuel : rien n'est sauvegardé, aucun tirage, aucune boucle requestAnimationFrame (animations CSS supprimées à la fin),
   rien pendant le rattrapage hors connexion, coupé si l'on réduit les animations (canAnimate()). */
const CV_MAX_COINS=7;
function cvOk(){return typeof canAnimate==='function'&&canAnimate()&&!offlineRunning&&session;}
function cvSurge(el){
 if(!el||!cvOk())return;
 el.classList.remove('cv-surge');void el.offsetWidth;el.classList.add('cv-surge');
 clearTimeout(el._cvT);el._cvT=setTimeout(()=>el.classList.remove('cv-surge'),1200);
}
function cvLayer(){
 let l=byId('cvCoins');
 if(!l){l=document.createElement('div');l.id='cvCoins';l.setAttribute('aria-hidden','true');document.body.appendChild(l);}
 return l;
}
/* n pièces de (x0,y0) vers (x1,y1) ; arc : la pièce extérieure avance en X, l'intérieure monte puis descend en Y */
function cvFly(x0,y0,x1,y1,n,gain){
 const l=cvLayer();
 for(let k=0;k<n;k++){
  const o=document.createElement('span'),c=document.createElement('i'),j=(hash32(k,n,Math.round(x0))-.5)*18;
  o.className='cv-coin'+(gain?' cv-in':' cv-out');
  o.style.cssText='left:'+(x0+j).toFixed(0)+'px;top:'+(y0+j*.6).toFixed(0)+'px;--dx:'+(x1-x0-j).toFixed(0)+'px;--dy:'+(y1-y0-j*.6).toFixed(0)+'px;--d:'+(k*55)+'ms';
  o.appendChild(c);l.appendChild(o);
  const end=()=>{o.remove();if(gain&&k===n-1){const b=byId('balance');if(b){b.classList.remove('cv-hit');void b.offsetWidth;b.classList.add('cv-hit');setTimeout(()=>b.classList.remove('cv-hit'),500);}}};
  o.addEventListener('animationend',end,{once:true});setTimeout(()=>{if(o.isConnected)end();},1600);   /* filet de sécurité */
 }
}
function cvCoins(btnRect,delta){
 const b=byId('balance');if(!b||!btnRect||!btnRect.width)return;
 const r=b.getBoundingClientRect(),bx=r.left+r.width/2,by=r.top+r.height/2,ax=btnRect.left+btnRect.width/2,ay=btnRect.top+btnRect.height/2;
 const n=Math.min(CV_MAX_COINS,3+Math.floor(Math.log10(Math.abs(delta)+1)/3));
 if(delta>0)cvFly(ax,ay,bx,by,n,true);else cvFly(bx,by,ax,ay,n,false);
}
/* le clic est observé en phase de capture, avant dispatch() : on synchronise le temps d'abord pour ne mesurer que l'effet de l'action */
window.addEventListener('click',e=>{
 const btn=e.target.closest&&e.target.closest('button[data-action]');
 if(!btn||btn.disabled||!cvOk()||!s||!canWrite())return;
 try{syncTime(false);}catch(err){}
 const c0=s.cash,rect=btn.getBoundingClientRect();
 setTimeout(()=>{const d=s.cash-c0;if(Math.abs(d)>=1&&cvOk())cvCoins(rect,d);},0);
},true);
/* palier de richesse franchi : éclat doré (vérifié toutes les 2 s ; DOM touché seulement au changement) */
let cvLevel=null,cvWorth=0;
setInterval(()=>{
 if(!session||offlineRunning||typeof level!=='function')return;
 let lv,w;try{lv=level();w=worth();}catch(e){return;}
 if(cvLevel!==null&&lv!==cvLevel&&w>cvWorth&&cvOk())
  for(const el of [byId('balance'),document.querySelector('#view .dz-net')])if(el){el.classList.remove('cv-tier');void el.offsetWidth;el.classList.add('cv-tier');setTimeout(()=>el.classList.remove('cv-tier'),1700);}
 cvLevel=lv;cvWorth=w;
},2000);
