/* ===== Moments forts : écrans plein cadre =====
   Fortune qui franchit 1 M€, 1 Md€, 1 000 Md€… · rachat finalisé · krach · gros gain au casino.
   `moment({kind,title,value,text})` affiche un écran (clic, Échap ou Entrée pour fermer ; fermeture automatique après 6 s).
   Un seul écran à la fois, 2 en attente au plus. Jamais au chargement, au rattrapage hors connexion, onglet masqué ou notifications coupées.
   Rien n'est sauvegardé et aucun rng() : détection par variables de session, comme les confettis. */
const MOMENT_KINDS={
 fortune:{cls:'gold',icon:'achievements',tag:'Cap franchi'},
 deal:{cls:'cyan',icon:'business',tag:'Acquisition'},
 crash:{cls:'red',icon:'alerts',tag:'Alerte marchés'},
 jackpot:{cls:'jade',icon:'casino',tag:'Casino'}
};
let momentQueue=[],momentTimer=null;
function momentOn(){return typeof session!=='undefined'&&session&&!offlineRunning&&!document.hidden&&s.notifications!==false;}
function moment(o){
 if(!momentOn())return false;
 const k=MOMENT_KINDS[o.kind];if(!k)return false;
 if(byId('moment')){if(momentQueue.length<2)momentQueue.push(o);return true;}
 const el=document.createElement('div');
 el.id='moment';el.className='moment m-'+k.cls;el.setAttribute('role','dialog');el.setAttribute('aria-label',o.title);el.tabIndex=-1;
 el.innerHTML='<div class="m-card">'+(o.img?'<img class="m-trp'+(o.plat?' plat':'')+'" src="'+esc(o.img)+'" alt="">':'<span class="m-ico">'+svgIcon(NAV_ICONS[k.icon]||'',44)+'</span>')+'<small class="m-tag">'+esc(k.tag)+'</small>'
  +'<h2>'+esc(o.title)+'</h2>'+(o.value?'<strong class="m-val">'+esc(o.value)+'</strong>':'')+(o.text?'<p>'+esc(o.text)+'</p>':'')
  +'<span class="m-hint">Touche ou clique pour continuer</span></div>';
 el.addEventListener('click',momentClose);
 document.body.appendChild(el);el.focus({preventScroll:true});
 clearTimeout(momentTimer);momentTimer=setTimeout(momentClose,6000);
 if(o.num>0)momentCount(el.querySelector('.m-val'),o.num,o.value);
 if(o.kind==='crash')sfx.play('alert');else if(o.kind==='jackpot')sfx.play('fanfare');
 if((o.kind==='fortune'||o.kind==='jackpot')&&typeof celebrate==='function')celebrate(o.level||6);
 return true;
}
/* le montant défile de 0 à `num` en 1,3 s (frames finies, pas de boucle permanente) ; la valeur finale est celle de `value` */
function momentCount(el,num,final){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const t0=performance.now(),D=1300;el.textContent=compact(0);
 (function f(now){
  if(!el.isConnected)return;
  const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);
  el.textContent=k>=1?final:compact(num*e);
  if(k<1)requestAnimationFrame(f);
 })(t0);
}
function momentClose(){
 const el=byId('moment');if(!el)return;
 clearTimeout(momentTimer);el.classList.add('out');
 setTimeout(()=>{el.remove();const n=momentQueue.shift();if(n)moment(n);},260);
}
document.addEventListener('keydown',e=>{if(byId('moment')&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();momentClose();}});

/* fortune : 1 M€, 1 Md€, 1 000 Md€… (la 1re fois dans la session) */
let momMag=null;
setInterval(()=>{
 if(!momentOn())return;
 const w=worth();if(!(w>=1))return;
 const m=Math.floor(Math.log10(w));
 if(momMag===null||m<momMag){momMag=m;return;}
 if(m>momMag){momMag=m;if(m>=6&&m%3===0)moment({kind:'fortune',level:m,title:m===6?'Premier million':m===9?'Le milliard':'Nouveau palier',value:compact(Math.pow(10,m)),num:Math.pow(10,m),text:'Ta fortune franchit un nouveau cap : '+compact(w)+'.'});}
},2000);

/* rachat finalisé, gros gain au casino : à partir du journal */
{const _log=log;log=function(title,detail,tone){
 const r=_log.apply(this,arguments);
 try{
  if(typeof title==='string'){
   if(title.startsWith('Rachat finalisé'))moment({kind:'deal',title:'Rachat finalisé',text:detail});
   else if(title==='Gros gain au casino')moment({kind:'jackpot',title:'Jackpot !',value:(String(detail).match(/\+[^ ]+(?: [^ ]+)?/)||[''])[0],text:detail});
  }
 }catch(e){}
 return r;
};}

/* krach : le cycle économique bascule en « Krach » */
let momCycle=null;
function momentDay(){
 const c=macro()[0];
 if(momCycle!==null&&c==='Krach'&&momCycle!=='Krach')moment({kind:'crash',title:'Krach boursier',text:'Les marchés s’effondrent. Fortune actuelle : '+compact(worth())+'. Reste prudent : les actifs en difficulté se négocieront moins cher.'});
 momCycle=c;
}
onDay(momentDay);
