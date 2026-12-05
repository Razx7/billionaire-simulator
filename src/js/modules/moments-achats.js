/* ===== Moments d'achat : les gros achats (entreprise, bien immobilier, objet de luxe) ont leur écran plein cadre =====
   Enveloppe de `actions.firm`, `actions.property` (bouton de la page Immobilier ; `buyEstate` est l'ancienne action sans bouton), `actions.luxury` : le coût réel = liquidités avant − après.
   Seuil : ACHAT_MIN. Réutilise `moment()` (jamais hors connexion, jamais en rattrapage). Rien n'est sauvegardé, aucun rng(). */
const ACHAT_MIN=1e6;
MOMENT_KINDS.purchase={cls:'gold',icon:'business',tag:'Achat majeur'};
function achatMoment(title,cost,text){
 if(!(cost>=ACHAT_MIN))return;
 try{ensureTrp();s.v4.trp.buys++;}catch(e){}
 if(moment({kind:'purchase',title,value:compact(cost),text}))sfx.play('buy');
}
function achatWrap(name,info){
 const orig=actions[name];if(typeof orig!=='function')return;
 actions[name]=function(i,j){
  const c0=s.cash,r=orig.apply(this,arguments);
  try{const cost=c0-s.cash;if(cost>0){const [t,,x]=info(i,j,cost);achatMoment(t,cost,x);}}catch(e){}
  return r;
 };
}
achatWrap('firm',(i,count)=>[companyCatalog[i][0]+(count>1?' ×'+count:''),0,'Nouvelle entreprise au sein de ton groupe.']);
achatWrap('buyEstate',i=>[properties[i][0],0,'Un nouveau bien rejoint ton patrimoine.']);
achatWrap('property',i=>[properties[i][0],0,'Un nouveau bien rejoint ton patrimoine.']);   /* bouton réel de la page Immobilier */
achatWrap('luxury',i=>[luxuries[i].name,0,'Une pièce de prestige de plus dans ta collection.']);
