/* ===== Synergies : les systèmes du jeu se renforcent les uns les autres =====
   7 liens « source → cible » (SYN) calculés à partir de ce que le joueur possède déjà : biens loués, sociétés par secteur, centrales,
   brevets actifs, chaînes du studio média, pièces de luxe. Chaque lien donne un bonus en % (par unité, plafonné) :
   - sur le CA des secteurs ciblés : facteur synBoost(secteur) dans businessFinance (plafond SYN_CAP par secteur) ;
   - sur les loyers : facteur synRent() dans estateFinance.
   Valeurs en cache (synCalc), recalculées quand s.t change, après un clic d'action (synEpoch) ou un changement de partie : jamais de calcul de société dans la boucle (pas de récursion).
   Page « Synergies » (domaine Pilotage) + carte compacte en tête de « Mes sociétés » ; annonce « Nouvelle synergie » la 1re fois qu'un
   lien s'active (s.v4.syn.seen, masque de bits, assaini par ensureSyn ; silencieux au rattrapage). Aucun tirage. Neutre en x6Legacy. */
const synOn=()=>typeof x6Legacy==='undefined'||!x6Legacy;
const SYN_CAP=.25;
const synSect=n=>sectors.indexOf(n);
const synCo=i=>companies[i]||companies[i%companies.length];
/* niveaux cumulés des sociétés d'un secteur */
const synLevels=sec=>{let L=0;(s.businesses||[]).forEach((b,i)=>{if(b&&synCo(i)&&synCo(i)[2]===sec)L+=b.level||1;});return L;};
/* [id, source, cible, cibles (secteurs ou 'rent'), par unité, plafond, mesure(), unité, comment l'augmenter, page source, texte] */
const SYN=[
 ['im','Immobilier','Commerce',['Commerce'],.015,.12,()=>(s.estates||[]).filter(p=>p&&p.lease&&p.empty<=0&&p.ready<=s.t).length,['bien loué','biens loués'],'Loue des biens immobiliers','estate',
  'Tes boutiques s’installent au rez-de-chaussée de tes immeubles.'],
 ['tr','Transport','Commerce et Industrie',['Commerce','Industrie'],.008,.10,()=>synLevels(synSect('Transport')),['niveau de société de transport','niveaux de sociétés de transport'],'Crée ou améliore des sociétés de Transport','business',
  'Ta propre logistique livre plus vite et moins cher.'],
 ['nr','Énergie','Industrie et Technologie',['Industrie','Technologie'],.10,.10,()=>{try{return typeof nrgState!=='undefined'&&nrgState&&nrgUnits()?Math.round(nrgState.cover*100)/100:0;}catch(e){return 0;}},['de couverture','de couverture'],'Construis des centrales pour couvrir ta consommation','energy',
  'Tes usines et tes serveurs tournent sur ton propre courant.'],
 ['pt','Brevets','Technologie et Santé',['Technologie','Santé'],.025,.125,()=>{const it=s.v4&&s.v4.ext&&s.v4.ext.patents?s.v4.ext.patents.items:[];return it.filter(p=>p.ready<=s.t&&p.expires>s.t).length;},['brevet actif','brevets actifs'],'Dépose des brevets sur tes recherches','patents',
  'Tes laboratoires exploitent tes propres inventions.'],
 ['fi','Finance','Immobilier (loyers)','rent',.01,.10,()=>synLevels(synSect('Finance')),['niveau de société financière','niveaux de sociétés financières'],'Crée ou améliore des sociétés de Finance','business',
  'Ta gestion de patrimoine remplit et valorise tes logements.'],
 ['md','Studio média','Commerce et Services',['Commerce','Services'],.03,.09,()=>s.v4&&s.v4.x2&&s.v4.x2.media?s.v4.x2.media.channels.length:0,['chaîne','chaînes'],'Lance des chaînes dans le Studio média','media',
  'Tes chaînes font la publicité de tes enseignes.'],
 ['lx','Luxe','Services',['Services'],.005,.08,()=>(s.lux||[]).filter(Boolean).length,['pièce de collection','pièces de collection'],'Achète des pièces au Marché du luxe','luxury',
  'Ta collection attire une clientèle haut de gamme dans tes services.']
];
let synCache={k:'',sec:sectors.map(()=>1),rent:1,rows:[]},synEpoch=0,synS=null;
/* tout clic d'action peut changer ce qu'on possède : le cache est invalidé (la valeur ne change sinon qu'avec s.t) */
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-action]'))synEpoch++;},true);
function synCalc(){
 if(!s||!synOn())return synCache={k:'',sec:sectors.map(()=>1),rent:1,rows:[]};
 const k=s.t+'|'+synEpoch;
 if(synCache.k===k&&synS===s)return synCache;synS=s;
 const add=sectors.map(()=>0);let rent=0;
 const rows=SYN.map(L=>{let n=0;try{n=Math.max(0,+L[6]()||0);}catch(e){}
  const v=Math.min(L[5],n*L[4]);
  if(L[3]==='rent')rent+=v;else L[3].forEach(nm=>{const j=synSect(nm);if(j>=0)add[j]+=v;});
  return {L,n,v};});
 return synCache={k,sec:add.map(a=>1+Math.min(SYN_CAP,a)),rent:1+Math.min(SYN_CAP,rent),rows};
}
function synBoost(sector){return synOn()&&s&&s.v4?synCalc().sec[sector]||1:1;}
function synRent(){return synOn()&&s&&s.v4?synCalc().rent:1;}
function ensureSyn(){
 if(!s||!s.v4)return;
 if(s.v4.syn!==SAN.obj(s.v4.syn))s.v4.syn={};
 const all=(1<<SYN.length)-1;s.v4.syn.seen=SAN.int(s.v4.syn.seen,0,1073741823,0)&all;
}
/* 1re activation d'un lien : annonce (silencieuse au rattrapage ou notifications coupées) */
function synCheck(){
 if(!synOn()||!s||!s.v4||!s.v4.syn)return;
 const r=synCalc().rows;let seen=s.v4.syn.seen;
 r.forEach(({L,v},q)=>{if(v>0&&!(seen&(1<<q))){seen|=1<<q;
  if(!offlineRunning&&s.notifications!==false)try{notice('Nouvelle synergie : '+L[1]+' → '+L[2]+' (+'+percent(v)+')','good');}catch(e){}}});
 s.v4.syn.seen=seen;
}
const synTotal=()=>{const c=synCalc();return c.rows.filter(r=>r.v>0).length;};
function synBar(v,max){return '<div class="syn-bar"><i style="width:'+Math.round(100*v/max)+'%"></i></div>';}
function synRow({L,n,v}){
 const full=v>=L[5]-1e-9,unit=L[0]==='nr'?percent(n)+' de couverture':n+' '+L[7][n>1?1:0];
 return '<div class="syn-row'+(v>0?' on':'')+'"><div class="syn-link"><b>'+L[1]+'</b><span class="syn-arrow" aria-hidden="true">→</span><b>'+L[2]+'</b></div>'
  +'<p class="muted">'+L[10]+'</p>'
  +'<div class="syn-val"><strong class="'+(v>0?'good':'muted')+'">'+(v>0?'+':'')+percent(v)+(L[3]==='rent'?' de loyers':' de CA')+'</strong><small>'+unit+' · max +'+percent(L[5])+'</small></div>'
  +synBar(v,L[5])
  +'<div class="syn-act">'+(full?'<span class="syn-full">Au maximum</span>':'<small>'+L[8]+' : '+(L[0]==='nr'?'+'+percent(L[5])+' à couverture complète':'+'+percent(L[4])+' par '+L[7][0])+'</small>')
  +jump('Y aller',L[9])+'</div></div>';
}
function synPage(){
 if(!synOn())return heading('Synergies','Les synergies ne sont pas actives dans ce mode.');
 const c=synCalc(),act=c.rows.filter(r=>r.v>0).length;
 const best=sectors.map((n,j)=>[n,c.sec[j]-1]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 let h=heading('Synergies','Tes activités se renforcent les unes les autres : ce que tu possèdes dans un domaine augmente les revenus d’un autre.')
  +'<div class="tiles">'+tile('Synergies actives',act+' / '+SYN.length)+tile('Meilleur secteur',best.length?best[0][0]+' +'+percent(best[0][1]):'—')+tile('Bonus sur les loyers','+'+percent(c.rent-1))+'</div>'
  +'<section class="card section syn-page"><h2>Liens entre tes activités</h2><div class="syn-list">'+c.rows.map(synRow).join('')+'</div>'
  +'<p class="muted">Le bonus d’un secteur est plafonné à +'+percent(SYN_CAP)+' toutes synergies confondues. Il s’applique au chiffre d’affaires de chaque société du secteur.</p></section>';
 if(best.length)h+='<section class="card section"><h2>Bonus par secteur</h2><div class="syn-sect">'+sectors.map((n,j)=>'<div><small>'+n+'</small><strong class="'+(c.sec[j]>1?'good':'muted')+'">+'+percent(c.sec[j]-1)+'</strong></div>').join('')+'</div></section>';
 return h;
}
/* carte compacte en tête de « Mes sociétés » */
function synCard(){
 if(!synOn())return '';
 const c=synCalc(),on=c.rows.filter(r=>r.v>0),next=c.rows.filter(r=>r.v<r.L[5]-1e-9).sort((a,b)=>a.v-b.v)[0];
 return '<section class="card section syn-card"><div class="row"><h2>Synergies</h2>'+jump('Voir les '+SYN.length+' liens','syn')+'</div>'
  +(on.length?'<div class="syn-chips">'+on.map(r=>'<span class="syn-chip">'+r.L[1]+' → '+r.L[2]+' <b>+'+percent(r.v)+'</b></span>').join('')+'</div>'
   :'<p class="muted">Aucune synergie active : tes biens, centrales, brevets ou chaînes peuvent augmenter le CA de tes sociétés.</p>')
  +(next?'<p class="muted syn-next">Prochaine piste : '+next.L[8].toLowerCase()+' → '+next.L[2]+' (jusqu’à +'+percent(next.L[5])+').</p>':'')+'</section>';
}
pages.syn=synPage;tabs.push(['syn','Synergies','⟷']);
{const hub=HUBS.find(h=>h[0]==='pilot');if(hub){const at=hub[3].findIndex(t=>t[0]==='empire');hub[3].splice(at<0?hub[3].length:at+1,0,['syn','Synergies']);}}
if(typeof TAB_ICON!=='undefined')TAB_ICON.syn='trade';
{const _o=pages.owned;if(_o)pages.owned=function(){const h=_o.apply(this,arguments);if(!synOn())return h;
 const k=h.indexOf('</section>');return k>=0?h.slice(0,k+10)+synCard()+h.slice(k+10):h+synCard();};}
onEnsure(ensureSyn);onDay(synCheck);
setInterval(()=>{try{if(session&&s&&s.v4&&s.v4.syn)synCheck();}catch(e){}},3000);
