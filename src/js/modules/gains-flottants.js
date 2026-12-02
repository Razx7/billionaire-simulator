/* ===== Gains flottants : « +1,2 k€ » qui monte au-dessus du solde quand l'argent rentre =====
   Une fois par seconde, compare les liquidités à la seconde précédente ; au plus un chiffre à l'écran par seconde.
   Pas d'animation infinie (le <span> se retire à la fin de la sienne), rien n'est sauvegardé, aucun rng(). */
let gfPrev=null;
function gainFloat(amount){
 const b=byId('balance');if(!b)return;
 const r=b.getBoundingClientRect();if(!r.width)return;
 const el=document.createElement('span');
 el.className='gain-float'+(amount<0?' neg':'');
 el.textContent=(amount<0?'−':'+')+compact(Math.abs(amount));
 el.style.left=Math.round(r.left+r.width/2)+'px';el.style.top=Math.round(r.bottom)+'px';
 el.addEventListener('animationend',()=>el.remove());
 document.body.appendChild(el);
}
function gainTick(){
 if(typeof session==='undefined'||!session||offlineRunning||document.hidden||s.paused){gfPrev=null;return;}
 const c=s.cash;
 if(gfPrev!==null){const d=c-gfPrev;if(d>=1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)gainFloat(d);}
 gfPrev=c;
}
setInterval(gainTick,1000);
