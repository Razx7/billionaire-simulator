/* ===== Décisions rapides : une petite décision toutes les ~8 jours de jeu =====
   Carte sur le tableau de bord (pas d'écran plein cadre), 2 choix, effet léger et immédiat : liquidités (exprimées en jours de
   chiffre d'affaires des sociétés) ou chiffre d'affaires ±2 à 6 % pendant 5 jours de jeu (facteur qdBoost() dans businessFinance).
   Distinctes des événements à enjeu (evenements-enjeux.js) : jamais pendant un dilemme en attente ni dans les 3 jours qui suivent le
   dernier, et une décision non prise expire au bout de 3 jours. Proposées seulement en session (pas au rattrapage), avec au moins une société,
   si les notifications sont activées. Inactives en x6Legacy (qdBoost() = 1).
   État : s.v4.qd = {next, cur:null|{k,day}, fx:null|{pct,until,label}, n, last}, assaini par ensureQd. Tirages : hash32. */
const QD_LIFE=3, QD_FX_DAYS=5;
/* [titre, texte, [libellé, {cash: jours de CA (± ), ca: ±pct}], [idem]] */
const QD=[
 ['Commande urgente','Un client important demande une livraison express ce week-end.',['Accepter',{cash:1.2,ca:-.03}],['Décliner poliment',{ca:.03}]],
 ['Campagne éclair','L’agence propose une campagne publicitaire de cinq jours.',['Lancer la campagne',{cash:-.8,ca:.06}],['Garder le budget',{cash:.3}]],
 ['Prime d’équipe','Les équipes ont tenu un rythme intense ce mois-ci.',['Verser une prime',{cash:-.6,ca:.05}],['Remercier simplement',{ca:-.02}]],
 ['Fournisseur en promotion','Un fournisseur brade ses stocks pour quelques jours.',['Faire le plein',{cash:-.7,ca:.05}],['Passer son tour',{}]],
 ['Panne de production','Une ligne tombe en panne au pire moment.',['Réparer tout de suite',{cash:-.5}],['Attendre la maintenance',{ca:-.05}]],
 ['Interview télévisée','Une chaîne d’information veut ton avis sur l’économie.',['Accepter l’interview',{ca:.03}],['Envoyer un communiqué',{cash:.2}]],
 ['Paiement anticipé','Un gros client propose de régler ses factures en avance contre une remise.',['Accepter la remise',{cash:1.5,ca:-.02}],['Attendre l’échéance',{ca:.02}]],
 ['Salon professionnel','Un salon du secteur ouvre ses portes demain.',['Tenir un stand',{cash:-.7,ca:.05}],['Visiter seulement',{cash:-.1,ca:.02}]],
 ['Heures supplémentaires','Les commandes affluent plus vite que prévu.',['Ouvrir le samedi',{cash:-.4,ca:.04}],['Garder le rythme',{}]],
 ['Subvention locale','La région finance la modernisation des ateliers, dossier à remplir.',['Monter le dossier',{cash:.9,ca:-.02}],['Ne pas s’y perdre',{ca:.02}]]
];
function ensureQd(){
 const q=s.v4.qd&&typeof s.v4.qd==='object'?s.v4.qd:(s.v4.qd={});   /* sur place : worth() rappelle ensureV4 */
 const day=Math.floor((s.t|0)/DAY);
 q.next=SAN.int(q.next,0,1e9,day+4);q.n=SAN.int(q.n,0,1e9,0);q.last=SAN.int(q.last,-1,QD.length-1,-1);
 const c=q.cur;q.cur=c&&typeof c==='object'?{k:SAN.int(c.k,0,QD.length-1,0),day:SAN.int(c.day,0,1e9,day)}:null;
 const f=q.fx;q.fx=f&&typeof f==='object'&&+f.pct?{pct:SAN.num(f.pct,-.1,.1,0),until:SAN.int(f.until,0,1e9,0),label:SAN.txt(f.label,60,'')}:null;
}
function qdBoost(){
 if(x6Legacy||!s.v4||!s.v4.qd||!s.v4.qd.fx)return 1;
 const f=s.v4.qd.fx;return Math.floor(s.t/DAY)<f.until?1+f.pct:1;
}
/* jour de chiffre d'affaires des sociétés (base des effets en liquidités) */
const qdUnit=()=>Math.max(1000,sum(s.businesses,(b,i)=>b?Math.max(0,businessFinance(b,i).revenue||0):0)*DAY);
const qdSalt=()=>((s.v4.ext&&s.v4.ext.salt)|0)+2600;
function qdDay(){
 if(x6Legacy||!s.v4)return;
 ensureQd();const q=s.v4.qd,day=Math.floor(s.t/DAY);
 if(q.fx&&day>=q.fx.until)q.fx=null;
 if(q.cur&&day-q.cur.day>=QD_LIFE)q.cur=null;   /* non prise : elle expire */
 if(q.cur||day<q.next||offlineRunning||s.notifications===false||!s.businesses.some(Boolean))return;
 const e=s.v4.evt;if(e&&(e.pending||day-(e.last|0)<3)){q.next=day+2;return;}   /* laisse la place aux événements à enjeu */
 let k=Math.floor(hash32(qdSalt(),q.n,day)*QD.length);if(k===q.last)k=(k+1)%QD.length;
 q.cur={k,day};q.last=k;q.n++;q.next=day+7+Math.floor(hash32(qdSalt(),q.n,7)*3);   /* toutes les 7 à 9 jours */
}
function qdEffect(o,u){return {cash:Math.round((o.cash||0)*u),ca:o.ca||0};}
function qdTxt(o,u){
 const e=qdEffect(o,u),p=[];
 if(e.cash)p.push((e.cash>0?'+':'−')+compact(Math.abs(e.cash))+' de liquidités');
 if(e.ca)p.push((e.ca>0?'+':'−')+percent(Math.abs(e.ca))+' de CA pendant '+QD_FX_DAYS+' jours');
 return p.length?p.join(' · '):'Aucun effet';
}
function qdCard(){
 if(x6Legacy||!s.v4||!s.v4.qd||s.notifications===false)return '';
 const q=s.v4.qd,day=Math.floor(s.t/DAY);
 if(!q.cur||day-q.cur.day>=QD_LIFE)return '';
 const d=QD[q.cur.k],u=qdUnit(),left=QD_LIFE-(day-q.cur.day);
 return '<section class="card qd-card"><div class="row"><h3>Décision rapide · '+esc(d[0])+'</h3><small class="muted">expire dans '+left+' j</small></div>'
  +'<p>'+esc(d[1])+'</p><div class="qd-choices">'
  +[2,3].map((c,j)=>{const cost=qdEffect(d[c][1],u).cash;
   return '<button class="qd-btn" data-action="qdChoose" data-i="'+j+'" data-j="0"'+(cost<0&&-cost>s.cash?' disabled':'')+'><strong>'+esc(d[c][0])+'</strong><small>'+esc(qdTxt(d[c][1],u))+'</small></button>';}).join('')
  +'</div></section>';
}
function qdFxCard(){
 const f=!x6Legacy&&s.v4&&s.v4.qd&&s.v4.qd.fx,left=f?f.until-Math.floor(s.t/DAY):0;
 if(!f||left<=0||s.notifications===false)return '';
 return '<p class="qd-fx '+(f.pct>0?'good':'bad')+'">'+esc(f.label)+' : '+(f.pct>0?'+':'−')+percent(Math.abs(f.pct))+' de chiffre d’affaires, encore '+left+' j.</p>';
}
Object.assign(actions,{
 qdChoose:i=>{
  if(x6Legacy)throw Error('Indisponible.');
  ensureQd();const q=s.v4.qd,day=Math.floor(s.t/DAY);
  if(!q.cur||day-q.cur.day>=QD_LIFE)throw Error('Aucune décision en cours.');
  const d=QD[q.cur.k],c=d[i===1?3:2],e=qdEffect(c[1],qdUnit());
  if(e.cash<0)requireCash(-e.cash);
  else if(e.cash>0){give(e.cash);journal('Décision rapide',e.cash,tab);}
  if(e.ca)q.fx={pct:e.ca,until:day+QD_FX_DAYS,label:d[0]+' — '+c[0]};
  q.cur=null;
  log('Décision rapide',d[0]+' : '+c[0]+' ('+qdTxt(c[1],qdUnit())+').',e.cash<0||e.ca<0?'info':'good');
 }
});
onEnsure(ensureQd);onDay(qdDay);
