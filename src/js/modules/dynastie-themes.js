/* ===== Thèmes de dynastie : une identité et des objectifs propres à chaque rang de prestige =====
   L'ordre des 6 thèmes est tiré une fois de la graine (hash32, mélange de Fisher-Yates) puis conservé dans s.v4.dyn.order ;
   le rang r (1 à 6) joue le thème order[r-1]. Au rang 0, aucun thème (début de partie inchangé).
   Effet : +10 % de chiffre d'affaires sur les sociétés liées au thème, −3 % sur les autres (facteur dynThemeBoost(sector,b) dans
   businessFinance, exactement 1 au rang 0 et en x6Legacy). Les secteurs liés comptent toujours au moins un grand secteur.
   3 objectifs de long terme par thème, sans échelle absolue (nombres de sociétés, parts du chiffre d'affaires ou de la fortune) pour rester
   atteignables du rang 1 au rang 6 ; ils s'ajoutent aux 3 jalons de fortune. Vérifiés chaque jour de jeu ; un objectif atteint reste acquis
   pour le rang. Les 3 réunis : thème terminé (bit dans s.v4.dyn.done, conservé d'un rang à l'autre) et trophée (catégorie dynastie).
   État (assaini par ensureDyn → dynThemeSan) : order (permutation de 0..5), obj (masque 0..7 du rang objRank), objRank, done (masque 0..63).
   Aucun rng(). */
const DYN_THEME_BONUS=.10, DYN_THEME_MALUS=.03;
const dtCount=f=>sum(s.businesses,(b,i)=>b&&f(b,i)?1:0);
const dtRevShare=f=>{let a=0,t=0;s.businesses.forEach((b,i)=>{if(!b)return;const r=Math.max(0,businessFinance(b,i).revenue||0);t+=r;if(f(b,i))a+=r;});return t>0?a/t:0;};
const dtWorthShare=v=>{const w=worth();return w>0?Math.max(0,v)/w:0;};
const dtSect=l=>(b,i)=>l.includes(companies[i].sector);
const dtExport=b=>b.office&&b.office.exportTo>=0;
/* [nom, adjectif, secteurs liés (ou null : sociétés exportatrices), description, objectifs [libellé, mesure(), cible, pourcentage ?]] */
const DYN_THEMES=[
 ['Industriel','industrielle',[2,5,6],'L’usine, l’énergie et la logistique font la puissance de la maison.',[
  ['Posséder 6 entreprises industrielles',()=>dtCount(dtSect([2,5,6])),6],
  ['Employer 60 personnes',()=>employeeCount(),60],
  ['Industrie, énergie et transport : 50 % du chiffre d’affaires',()=>dtRevShare(dtSect([2,5,6])),.5,1]]],
 ['Financier','financière',[4,1],'La maison prospère par le capital, les marchés et le conseil.',[
  ['Détenir 10 actifs cotés différents',()=>s.hold.filter(p=>p.qty+p.stake>0).length,10],
  ['Actifs cotés : 25 % de la fortune',()=>dtWorthShare(sum(s.hold,positionValue)),.25,1],
  ['Posséder 3 sociétés de finance ou de services',()=>dtCount(dtSect([4,1])),3]]],
 ['Immobilier','immobilière',[0,6],'Les murs, les commerces et les flux de marchandises.',[
  ['Posséder 8 biens immobiliers',()=>s.estates.filter(Boolean).length,8],
  ['Immobilier : 20 % de la fortune',()=>dtWorthShare(sum(s.estates,(p,i)=>p?estateValue(p,i):0)),.2,1],
  ['Posséder 4 sociétés de commerce ou de transport',()=>dtCount(dtSect([0,6])),4]]],
 ['Technologique','technologique',[3,7],'La recherche et l’innovation avant tout.',[
  ['Débloquer 8 technologies',()=>s.tech.filter(Boolean).length,8],
  ['Posséder 4 sociétés de technologie ou de santé',()=>dtCount(dtSect([3,7])),4],
  ['Technologie et santé : 50 % du chiffre d’affaires',()=>dtRevShare(dtSect([3,7])),.5,1]]],
 ['Médiatique','médiatique',[1,3],'L’image, l’influence et les plateformes.',[
  ['Atteindre un score ESG de 75',()=>(s.v4&&s.v4.esg)||0,75],
  ['Posséder 4 sociétés de services ou de technologie',()=>dtCount(dtSect([1,3])),4],
  ['Services et technologie : 50 % du chiffre d’affaires',()=>dtRevShare(dtSect([1,3])),.5,1]]],
 ['Mondial','mondiale',null,'Une maison sans frontières : exporter partout.',[
  ['Posséder 5 sociétés exportatrices',()=>dtCount(dtExport),5],
  ['Être implanté dans 4 pays',()=>new Set(s.businesses.filter(Boolean).map(b=>b.office&&b.office.country)).size,4],
  ['Exportations : 50 % du chiffre d’affaires',()=>dtRevShare(dtExport),.5,1]]]
];
const DYN_SECTORS_TXT=l=>l?l.map(k=>sectors[k]).join(', '):'sociétés exportatrices';
/* ordre des thèmes : fonction pure de la graine */
function dynThemeOrder(seed){
 const o=[0,1,2,3,4,5];
 for(let i=o.length-1;i>0;i--){const j=Math.floor(hash32(seed|0,i,0xD7A5)*(i+1));[o[i],o[j]]=[o[j],o[i]];}
 return o;
}
function dynThemeSan(d){
 const o=Array.isArray(d.order)?d.order:null;
 d.order=o&&o.length===6&&[0,1,2,3,4,5].every(k=>o.includes(k))&&o.every(k=>Number.isInteger(k))?o.slice():dynThemeOrder(s.seed);
 d.done=SAN.int(d.done,0,63,0);d.obj=SAN.int(d.obj,0,7,0);d.objRank=SAN.int(d.objRank,0,12,s.prestige|0);
 if(d.objRank!==(s.prestige|0)){d.obj=0;d.objRank=s.prestige|0;}   /* nouveau rang : objectifs remis à zéro */
}
const dynThemeOn=()=>!x6Legacy&&s.prestige>=1&&!!(s.v4&&s.v4.dyn&&s.v4.dyn.order);
/* thème du rang r (1..6), ou -1 */
const dynThemeOf=(r=s.prestige)=>{const d=s.v4&&s.v4.dyn;if(!d||!Array.isArray(d.order)||r<1)return -1;return d.order[Math.min(PRESTIGE_MAX,r)-1];};
const dynThemeIdx=()=>dynThemeOn()?dynThemeOf():-1;
function dynThemeLinked(k,sector,b){const l=DYN_THEMES[k][2];return l?l.includes(sector):!!(b&&dtExport(b));}
function dynThemeBoost(sector,b){
 const k=dynThemeIdx();if(k<0)return 1;
 return dynThemeLinked(k,sector,b)?1+DYN_THEME_BONUS:1-DYN_THEME_MALUS;
}
const dynThemeDone=k=>!!(s.v4&&s.v4.dyn&&(s.v4.dyn.done>>k&1));
function dynThemeProgress(k){
 const d=s.v4.dyn;
 return DYN_THEMES[k][4].map(([label,f,target,pct],j)=>{let v=0;try{v=+f()||0;}catch(e){}
  const ok=!!(d.obj>>j&1)||v>=target;return {label,v,target,pct:!!pct,ok,p:ok?1:clip(v/target,0,1)};});
}
function dynThemeDay(){
 const k=dynThemeIdx();if(k<0||s.profile.mode==='sandbox')return;
 const d=s.v4.dyn,before=d.obj;
 dynThemeProgress(k).forEach((o,j)=>{if(o.ok)d.obj|=1<<j;});
 if(d.obj===before)return;
 const n=[0,1,2].filter(j=>d.obj>>j&1).length,name=DYN_THEMES[k][0];
 if(d.obj===7&&!(d.done>>k&1)){
  d.done|=1<<k;
  if(!offlineRunning){log('Dynastie '+DYN_THEMES[k][1]+' accomplie','Les 3 objectifs du thème '+name+' sont atteints.','good');
   notice('Thème '+name+' accompli : les 3 objectifs sont atteints.','good');}
  if(typeof trophyCheck==='function')trophyCheck();
 }else if(!offlineRunning)notice('Objectif de dynastie ('+name+') : '+n+' / 3 atteints.','good');
}
const dtFmt=(o,v)=>o.pct?percent(v):(Math.floor(v)===v?String(v):v.toFixed(0));
/* carte détaillée (page Succès, à côté de la carte Dynastie) */
function dynThemeCard(){
 if(x6Legacy||!s.v4||!s.v4.dyn)return '';
 const k=dynThemeIdx(),next=s.prestige<PRESTIGE_MAX?dynThemeOf(s.prestige+1):-1,d=s.v4.dyn;
 const chips='<div class="dyn-jalons">'+DYN_THEMES.map((t,i)=>'<span class="dyn-jalon'+(dynThemeDone(i)?' done':'')+(i===k?' cur':'')+'">'+(dynThemeDone(i)?'✓ ':'')+esc(t[0])+'</span>').join('')+'</div>';
 let body;
 if(k<0)body='<p>Aucun thème au rang 0. '+(next>=0?'Ton premier rang de dynastie sera <strong>'+esc(DYN_THEMES[next][0])+'</strong> : +'+percent(DYN_THEME_BONUS)+' de chiffre d’affaires sur '+esc(DYN_SECTORS_TXT(DYN_THEMES[next][2]))+', −'+percent(DYN_THEME_MALUS)+' ailleurs.':'')+'</p>';
 else{
  const t=DYN_THEMES[k],pr=dynThemeProgress(k);
  body='<p><strong class="dth-name">Dynastie '+esc(t[1])+'</strong> · '+esc(t[3])+'</p>'
   +'<p class="muted">+'+percent(DYN_THEME_BONUS)+' de chiffre d’affaires : '+esc(DYN_SECTORS_TXT(t[2]))+' · −'+percent(DYN_THEME_MALUS)+' sur les autres sociétés.</p>'
   +'<ul class="dth-obj">'+pr.map(o=>'<li class="'+(o.ok?'done':'')+'"><span>'+(o.ok?'✓ ':'')+esc(o.label)+'</span><small>'+(o.ok?'Atteint':dtFmt(o,o.v)+' / '+dtFmt(o,o.target))+'</small>'
    +'<div class="qst-bar"><i style="width:'+Math.round(o.p*100)+'%"></i></div></li>').join('')+'</ul>'
   +(dynThemeDone(k)?'<p class="muted">Thème accompli : trophée obtenu.</p>':'<p class="muted">Les 3 objectifs réunis accomplissent le thème et donnent un trophée. Ils s’ajoutent aux 3 jalons de fortune.</p>')
   +(next>=0?'<p class="muted">Rang suivant : thème '+esc(DYN_THEMES[next][0])+'.</p>':'');
 }
 return '<section class="card section dth-card"><div class="row"><h2>Thème de dynastie</h2><small class="muted">'+[0,1,2,3,4,5].filter(dynThemeDone).length+' / 6 accomplis</small></div>'+body+chips+'</section>';
}
/* rappel court sur le tableau de bord */
function dynThemeHint(){
 const k=dynThemeIdx();if(k<0)return '';
 const t=DYN_THEMES[k],n=[0,1,2].filter(j=>s.v4.dyn.obj>>j&1).length;
 return '<section class="card dth-hint"><div class="row"><h3>Dynastie '+esc(t[1])+'</h3><small class="muted">'+n+' / 3 objectifs</small></div>'
  +'<p class="muted">+'+percent(DYN_THEME_BONUS)+' de chiffre d’affaires : '+esc(DYN_SECTORS_TXT(t[2]))+'.</p>'
  +'<div class="qst-bar"><i style="width:'+Math.round(n/3*100)+'%"></i></div></section>';
}
/* prestige : s est recréé par fresh() ; l'ordre des thèmes et les thèmes accomplis suivent la dynastie */
{const _p=actions.prestige;actions.prestige=function(){
 const d=s.v4&&s.v4.dyn?{order:s.v4.dyn.order,done:s.v4.dyn.done}:null,r=s.prestige;
 const out=_p.apply(this,arguments);
 if(d&&s.prestige!==r){ensureV4();Object.assign(s.v4.dyn,d);ensureDyn();}
 return out;
};}
onDay(dynThemeDay);
