/* Icônes vectorielles pour les pages / sous-onglets / statuts, et effets de fête (confettis aux paliers de fortune).
   Les animations d'entrée, de survol et d'appui sont en CSS pur : css/99-animations.css. */
Object.assign(NAV_ICONS,{
 ailab:'<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/>',
 aimarket:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
 aiinfra:'<rect x="4" y="4" width="16" height="6" rx="1.2"/><rect x="4" y="14" width="16" height="6" rx="1.2"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
 aimodels:'<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6"/>',
 aitalent:'<path d="M12 3.5 19 6v5.5c0 4.3-3 7.4-7 9-4-1.6-7-4.7-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
 coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.7 9.4c-.5-.9-1.5-1.4-2.7-1.4-1.5 0-2.6.8-2.6 1.9 0 2.5 5.2 1.3 5.2 3.8 0 1.2-1.1 2-2.6 2-1.2 0-2.2-.5-2.7-1.5M12 6V8M12 16v2"/>',
 auction:'<path d="m13.5 4 6.5 6.5-3 3L10.5 7z"/><path d="m11.5 11.5-7 7"/><path d="M12.5 20.5h8"/>',
 media:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
 rivalry:'<path d="m5 5 9 9M19 5l-9 9"/><path d="m4 19 3-3M20 19l-3-3"/>',
 tenders:'<path d="M7 3.5h8l3.5 3.5v13.5H7z"/><path d="M10 12h6M10 15.5h6M10 8.5h3"/>',
 margin:'<path d="M7 8h12M16 5l3 3-3 3"/><path d="M17 16H5M8 13l-3 3 3 3"/>',
 trade:'<path d="m3.5 15.5 8.5 3.5 8.5-3.5-2-4.5H5.5z"/><path d="M12 11V4.5L16.5 8"/>',
 studio:'<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M3.5 9 20 5M8 7.5l2 3M13 6.3l2 3"/>',
 casino:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5"/>',
 cards:'<rect x="5" y="4" width="10" height="15" rx="1.5"/><path d="M9 20.5h8a2 2 0 0 0 2-2V8"/><path d="m10 9 1.5 2-1.5 2-1.5-2z"/>',
 dice:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
 roulette:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><path d="m8.5 8.5 7 7M15.5 8.5l-7 7"/>',
 slots:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M9.3 5v14M14.7 5v14M6.6 12h.01M12 12h.01M17.4 12h.01"/>',
 distress:'<path d="M12 4 21 19H3z"/><path d="M12 10v4M12 16.6v.01"/>',
 ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 bolt:'<path d="M13 3.5 5.5 13H12l-1 7.5L18.5 11H12z"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 medal:'<circle cx="12" cy="14.5" r="5"/><path d="m8.5 10.5-3-7h4.5l2 4M15.5 10.5l3-7H14l-2 4"/>'
});
/* onglet → icône (à défaut : l'icône de l'onglet de même nom, sinon celle de son domaine) */
const TAB_ICON={
 ailab:'ailab',aimarket:'aimarket',aiinfra:'aiinfra',aimodels:'aimodels',aitalent:'aitalent',aifund:'coin',income:'coin',
 auction:'auction',media:'media',rivalry:'rivalry',tenders:'tenders',margin:'margin',trade:'trade',studio:'studio',
 casino:'casino',blackjack:'cards',baccarat:'cards',vpoker:'cards',chold:'cards',craps:'dice',roulette:'roulette',slots:'slots',
 distress:'distress',friends:'staff'
};
function tabIco(id,size=18){
 const k=TAB_ICON[id]||(NAV_ICONS[id]?id:(hubOfTab(id)||[])[2]);
 return k&&NAV_ICONS[k]?svgIcon(NAV_ICONS[k],size):'';
}
/* petite icône de statut insérable dans une phrase : ico('ok'), ico('bolt',14)… */
const ico=(k,size=14)=>NAV_ICONS[k]?'<span class="ico-i">'+svgIcon(NAV_ICONS[k],size)+'</span>':'';

/* ---- Confettis : lancés quand la fortune franchit une puissance de 10 (jamais au rattrapage ni au chargement) ---- */
function celebrate(level=1){
 if(typeof canAnimate==='function'&&!canAnimate())return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||$('fx-confetti'))return;
 const cv=document.createElement('canvas');cv.id='fx-confetti';cv.setAttribute('aria-hidden','true');
 cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);
 const g=cv.getContext('2d'),cols=['#ffd88a','#f2b84b','#4da3ff','#ffffff','#7fe0b0'];
 const n=Math.min(180,70+level*8),P=[];
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*1.7,v=7+Math.random()*9;P.push({x:cv.width/2+(Math.random()-.5)*160,y:cv.height*.72,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*5,h:3+Math.random()*4,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});}
 const t0=performance.now();
 const frame=now=>{
  const k=(now-t0)/2600;
  g.clearRect(0,0,cv.width,cv.height);
  for(const p of P){p.vy+=.28;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
   g.save();g.globalAlpha=Math.max(0,1-k*k);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore();}
  if(k<1)requestAnimationFrame(frame);else cv.remove();
 };
 requestAnimationFrame(frame);
}
let celebMag=null;
setInterval(()=>{
 if(typeof session==='undefined'||!session||offlineRunning||document.hidden)return;
 const w=worth();if(!(w>=1))return;
 const m=Math.floor(Math.log10(w));
 if(celebMag===null||m<celebMag){celebMag=m;return;}
 if(m>celebMag){celebMag=m;if(m>=4){notice('Cap franchi : fortune de '+compact(Math.pow(10,m))+' !','good');sfx.play('fanfare');celebrate(m);}}
},2000);

/* bannière illustrée : variable --ban-<clé> dans css/96-bannieres.css ; clé par page, sinon par domaine */
const BAN_TAB={achievements:'succes',rank:'succes',news:'actualites'};
const BAN_HUB={income:'income',firms:'firms',markets:'markets',wealth:'wealth',bank:'bank',world:'world',ai:'ai',casino:'casino'};
function banCls(){if(!session)return '';const h=hubOfTab(tab),k=BAN_TAB[tab]||(h&&BAN_HUB[h[0]]);return k?' ban ban-'+k:'';}

/* mobile : l'onglet de page actif est recentré dans la rangée défilante (une fois par changement de page) */
setInterval(()=>{
 if(!session||innerWidth>700)return;
 const sn=document.querySelector('.subnav'),a=sn&&sn.querySelector('[aria-current]');
 if(!sn||!a||sn.dataset.sc===tab)return;
 sn.dataset.sc=tab;sn.scrollLeft=Math.max(0,a.offsetLeft-(sn.clientWidth-a.offsetWidth)/2);
},300);
