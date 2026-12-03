/* ===== Réinvestir en un clic =====
   Constat (tools/mesure-carriere.js) : 10 M€ en 2,4-2,9 h pour un joueur qui achète chaque jour de jeu (≈ 300 créations et 1 700 améliorations),
   mais ≈ 6 h pour un joueur qui ne fait que quelques achats par visite. Le bouton « Réinvestir » fait en un clic jusqu'à RV_OPS opérations,
   chacune la meilleure entre créer une société et améliorer une société détenue, au rendement net par euro investi (businessFinance),
   en gardant de côté RV_DAYS jours de frais de vie. Mêmes règles que les boutons habituels : permis, recherche, emplacements libres, pays du profil.
   Carte en tête de « Mes sociétés » et du Catalogue, bouton dans la carte « Ton argent dort ». Aucun rng(), rien de sauvegardé ;
   ne change pas l'économie (raccourci de clics), donc disponible dans tous les modes. */
const RV_OPS=20, RV_DAYS=15;
function rvReserve(){try{return x6Legacy?0:Math.max(0,x6LifeCost()*RV_DAYS);}catch(e){return 0;}}
function rvBestBuy(budget){
 const c=s.profile.country;let bi=-1,bs=0,bc=0;
 for(let i=0;i<companyCatalog.length;i++){
  const k=freeCompany(i);if(k===undefined)continue;
  if(companyCatalog[i][3]!==undefined&&!s.tech[companyCatalog[i][3]])continue;
  if(s.t<permitSeconds(companyCatalog[i][1]))continue;
  let cost;try{cost=companyCost(k,c);}catch(e){continue;}
  if(!(cost>0)||cost>budget)continue;
  let f;try{f=businessFinance({level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(c),cost}},k).net;}catch(e){continue;}
  const sc=f/cost;if(sc>bs){bs=sc;bi=k;bc=cost;}
 }
 return {i:bi,score:bs,cost:bc};
}
function rvBestUp(budget){
 let bi=-1,bs=0,bc=0;
 s.businesses.forEach((b,i)=>{
  if(!b||b.level>=20)return;
  let c;try{c=upgradePrice(b,i);allowExpansion(c);}catch(e){return;}
  if(!(c>0)||c>budget)return;
  let d;try{d=businessFinance({...b,level:b.level+1},i).net-businessFinance(b,i).net;}catch(e){return;}
  const sc=d/c;if(sc>bs){bs=sc;bi=i;bc=c;}
 });
 return {i:bi,score:bs,cost:bc};
}
/* exécute le plan ; renvoie {buys, ups, spent} */
function rvRun(max=RV_OPS){
 const r={buys:0,ups:0,spent:0},c0=s.cash;
 for(let n=0;n<max;n++){
  const budget=s.cash-rvReserve();if(budget<=0)break;
  const b=rvBestBuy(budget),u=rvBestUp(budget);
  try{
   if(b.i>=0&&b.score>0&&b.score>=u.score){buyBusiness(b.i,s.profile.country);r.buys++;}
   else if(u.i>=0&&u.score>0){actions.upgrade(u.i);r.ups++;}
   else break;
  }catch(e){break;}
 }
 r.spent=c0-s.cash;return r;
}
/* aperçu sans rien acheter : y a-t-il au moins une opération possible ? */
function rvCan(){const budget=s.cash-rvReserve();if(budget<=0)return false;return rvBestBuy(budget).score>0||rvBestUp(budget).score>0;}
Object.assign(actions,{
 reinvest:()=>{
  const r=rvRun();
  if(!r.buys&&!r.ups)throw Error(s.cash-rvReserve()<=0?'Liquidités insuffisantes : '+compact(rvReserve())+' restent de côté pour '+RV_DAYS+' jours de frais de vie.':'Aucune création ni amélioration disponible pour l’instant (permis, recherche ou liquidités).');
  const t=[r.buys?r.buys+(r.buys>1?' sociétés créées':' société créée'):'',r.ups?r.ups+(r.ups>1?' améliorations':' amélioration'):''].filter(Boolean).join(' et ');
  log('Réinvestissement',t+' pour '+compact(r.spent)+'.','good');
  if(typeof session!=='undefined'&&session&&!offlineRunning)notice('Réinvesti '+compact(r.spent)+' : '+t+'.','good');
 }
});
function rvCard(){
 if(!session||!s)return '';
 const res=rvReserve(),ok=rvCan();
 return '<section class="card rv-card"><div class="row"><div><h3>Réinvestir en un clic</h3><p class="muted">Jusqu’à '+RV_OPS+' créations ou améliorations, les plus rentables d’abord'
  +(res>0?', en gardant '+compact(res)+' pour '+RV_DAYS+' jours de frais de vie':'')+'.</p></div>'
  +button('Réinvestir','reinvest',0,0,!ok,'primary')+'</div></section>';
}
for(const k of ['owned','business']){
 const orig=pages[k];if(typeof orig!=='function')continue;
 pages[k]=function(){const h=orig.apply(this,arguments),at=h.indexOf('</p></div>');return at<0?rvCard()+h:h.slice(0,at+10)+rvCard()+h.slice(at+10);};
}
