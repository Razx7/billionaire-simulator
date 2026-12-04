/* ===== Boutique de téléphones : le modèle acheté change l'apparence du téléphone =====
   6 modèles fictifs (PH_MODELS), du Basic S offert au Diamant Royal ; purement esthétique (cadre, encoche, fond d'écran, bouton flottant,
   animation d'ouverture) : aucun effet sur l'économie. Achat = dépense ; les modèles possédés comptent dans la fortune à PH_RESALE du prix
   (onWorth) et se revendent à ce prix ; le dernier acheté devient le téléphone, un ancien modèle peut être repris (« Utiliser »).
   Deux portes : l'appli « Boutique » du téléphone (dès le départ) et la rubrique « Téléphones » de la page Luxe (domaine Patrimoine).
   État s.v4.phs = {own : masque des modèles possédés (bit 0 toujours), cur : modèle utilisé}, assaini sur place par ensurePhs.
   Le modèle est posé en attribut data-model sur #lbcPhone et #lbcFab (écrit seulement s'il change). Neutre en x6Legacy (pas de téléphone). */
const PH_RESALE=.7;
/* [nom, prix, accroche, détails] */
const PH_MODELS=[
 ['Basic S',0,'Le téléphone de départ.','Coque plastique grise, grosse encoche, fond d’écran uni.'],
 ['Nova 12',800,'Coloré et réactif.','Coque bleu océan, encoche fine, fond d’écran lagon.'],
 ['Nova 15 Pro',2000,'Le haut de gamme.','Cadre aluminium brossé, pilule à la place de l’encoche, fond d’écran animé.'],
 ['Fold X',25000,'L’écran qui se déplie.','Cadre titane, écran large avec pli central, ouverture « dépliée ».'],
 ['Aurum Édition Or',500000,'Pour ceux qui ont réussi.','Cadre en or, fond noir et or, reflets dorés.'],
 ['Diamant Royal',50000000,'Pièce unique, sertie à la main.','Cadre platine serti de diamants qui scintillent, fond d’écran à facettes.']
];
function ensurePhs(){
 if(!s||!s.v4)return;
 if(s.v4.phs!==SAN.obj(s.v4.phs))s.v4.phs={};
 const P=s.v4.phs,all=(1<<PH_MODELS.length)-1;
 P.own=(SAN.int(P.own,0,1073741823,1)&all)|1;P.cur=SAN.int(P.cur,0,PH_MODELS.length-1,0);
 if(!(P.own&(1<<P.cur)))P.cur=0;
}
const phsOwn=i=>!!(s.v4&&s.v4.phs&&(s.v4.phs.own&(1<<i)));
const phsCur=()=>lbcOn()&&s&&s.v4&&s.v4.phs?s.v4.phs.cur|0:0;
const phsWorth=()=>{if(!lbcOn()||!s||!s.v4||!s.v4.phs)return 0;let w=0;for(let i=1;i<PH_MODELS.length;i++)if(s.v4.phs.own&(1<<i))w+=PH_MODELS[i][1]*PH_RESALE;return w;};
/* applique le modèle au téléphone et au bouton (écrit seulement si ça change) */
function phsApply(){
 const m='m'+phsCur();
 for(const id of ['lbcPhone','lbcFab']){const el=byId(id);if(el&&el.dataset.model!==m)el.dataset.model=m;}
}
/* miniature d'un modèle (CSS seulement) */
const phsMini=i=>'<span class="phs-mini" data-model="m'+i+'" aria-hidden="true"><i></i></span>';
function phsCards(where){
 ensurePhs();const cur=phsCur();
 return PH_MODELS.map((M,i)=>{
  const own=phsOwn(i),price=M[1];
  const btn=i===cur?'<span class="phs-cur">Ton téléphone</span>'
   :own?button('Utiliser','phsEquip',i,0,false,'primary')+(i?button('Revendre '+compact(price*PH_RESALE),'phsSell',i):'')
   :button('Acheter '+compact(price),'phsBuy',i,0,s.cash<price,'primary');
  return '<div class="phs-card'+(i===cur?' on':'')+'">'+phsMini(i)+'<div class="phs-c"><b>'+M[0]+'</b><span class="phs-p">'+(price?compact(price):'Offert')+'</span>'
   +'<small>'+M[2]+' '+M[3]+'</small><div class="phs-act">'+btn+'</div></div></div>';
 }).join('');
}
/* appli du téléphone */
function phsHtml(){
 return phHead('Boutique')+'<div class="lbc-body"><p class="lbc-hint">Change de téléphone : le modèle change l’apparence. Les modèles se revendent à '+percent(PH_RESALE)+' de leur prix.</p>'
  +'<div class="phs-list">'+phsCards('phone')+'</div></div>';
}
PHONE_APPS.push({id:4,name:'Boutique',cls:'bq',badge:()=>0,html:phsHtml});
/* page Luxe : rubrique « Téléphones » avant le reste du catalogue */
{const _l=pages.luxury;pages.luxury=function(){
 const h=_l.apply(this,arguments);if(!lbcOn())return h;
 const sec='<h2 class="section">Téléphones</h2><section class="card phs-page"><p class="muted">Le modèle choisi change l’apparence de ton téléphone (bouton en bas à droite). Aussi dans l’appli Boutique du téléphone.</p><div class="phs-list">'+phsCards('page')+'</div></section>';
 const k=h.indexOf('<div class="tiles">');
 return k>=0?h.slice(0,k)+sec+h.slice(k):h+sec;
};}
Object.assign(actions,{
 phsBuy:i=>{
  if(!lbcOn())throw Error('Indisponible dans ce mode.');
  ensurePhs();const M=PH_MODELS[i];if(!M||!i)throw Error('Modèle introuvable.');
  if(phsOwn(i))throw Error('Tu as déjà ce modèle.');
  requireCash(M[1]);s.v4.phs.own|=1<<i;s.v4.phs.cur=i;
  log('Nouveau téléphone',M[0]+' acheté '+compact(M[1])+'.','good');
  try{if(typeof achatMoment==='function')achatMoment('Nouveau téléphone · '+M[0],M[1],M[3]);}catch(e){}
  phAnim='model';lbcLast='';phsApply();
 },
 phsEquip:i=>{ensurePhs();if(!phsOwn(i))throw Error('Tu n’as pas ce modèle.');s.v4.phs.cur=i;phAnim='model';lbcLast='';phsApply();},
 phsSell:i=>{
  ensurePhs();if(!i||!phsOwn(i))throw Error('Ce modèle ne se revend pas.');
  const v=Math.round(PH_MODELS[i][1]*PH_RESALE);s.v4.phs.own&=~(1<<i);if(s.v4.phs.cur===i)s.v4.phs.cur=0;
  transferIn(v);log('Téléphone revendu',PH_MODELS[i][0]+' revendu '+compact(v)+'.','info');lbcLast='';phsApply();
 }
});
{const _p=lbcPaint;lbcPaint=function(){const r=_p.apply(this,arguments);try{phsApply();}catch(e){}return r;};}
onEnsure(ensurePhs);onWorth(phsWorth);
