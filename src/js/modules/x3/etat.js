/* === V5.6 : ACTIFS EN DIFFICULTÉ · COMMERCE INTERNATIONAL · STUDIO DE PRODUCTION ===
   État dans s.v4.x3 (assaini par ensureX3() à chaque chargement). Les lots, les cours et le destin des productions sont des
   fonctions pures de (graine, période, rang) : rng() n'est jamais appelé, la simulation existante n'est pas modifiée. */
var x3Checked;
const TRADE_GOODS=[ /* nom, prix de base, sensibilité aux salaires, à l'énergie, à la demande */
 ['Textile',40,.9,.1,.3],['Produits alimentaires',25,.4,.4,.3],['Composants électroniques',220,.5,.3,.7],
 ['Machines-outils',480,.7,.2,.5],['Médicaments',350,.3,.1,.9],['Énergie',140,.1,1,.4]];
const studioTypes=[
 {n:'Film',dev:600,tail:600,cost:1,m:[[.1,.5],[.65,1.05],[1.2,1.9],[2.2,4.2]]},
 {n:'Série',dev:900,tail:1200,cost:1.4,m:[[.5,.8],[.9,1.1],[1.2,1.5],[1.7,2.2]]},
 {n:'Jeu vidéo',dev:1500,tail:1500,cost:2.2,m:[[.05,.4],[.6,.95],[1.3,2.2],[3,6]]}];
const studioTiers=[['Petit budget',1,0],['Budget moyen',3,.03],['Grosse production',6,.06]];
const studioClasses=['Flop','Accueil correct','Succès','Carton'];
const studioWordsA=['Les Ombres','La Dernière','Un Été','Minuit','Horizon','Le Grand','Fragments','Retour','Les Étoiles','Nuit'];
const studioWordsB=['du Nord','de Verre','Écarlate','Perdu','Sans Fin','Lointain','d’Argent','Infini','Oublié','Sauvage'];
const TRADE_SLOTS_BASE=2, TRADE_FEE=.02, TRADE_INSURANCE=.03, DISTRESS_MAX=4, STUDIO_MAX=3;
function defaultX3(){
 return {
  distress:{day:-1,seq:1,lots:[],bought:0,gain:0},
  trade:{cap:1000,fleet:1,shipments:[],press:[],done:0,lost:0,profit:0},
  studio:{cap:1000,seq:1,projects:[],history:[],hits:0,flops:0,profit:0}
 };
}
function ensureX3(){
 if(!x3Checked)x3Checked=new WeakSet();
 const v=s.v4;
 if(v.x3&&x3Checked.has(v.x3))return;
 const src=v.x3&&typeof v.x3==='object'?v.x3:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const txt=(x,n,def)=>String(x??def).replace(/[\u0000-\u001f<>&"']/g,'').slice(0,n)||def;
 const nc=countries.length-1, nr=s.rivals?s.rivals.length-1:0;
 const d=obj(src.distress), t=obj(src.trade), st=obj(src.studio), e={};
 e.distress={day:int(d.day,-1,1e9,-1),seq:int(d.seq,1,1e9,1),bought:int(d.bought,0,1e9,0),gain:num(d.gain,-1e15,1e15,0),
  lots:arr(d.lots,DISTRESS_MAX).filter(o=>['biz','estate'].includes(o.kind)).map(o=>{
   const biz=o.kind==='biz';
   return {id:int(o.id,0,1e9,0),kind:o.kind,item:int(o.item,0,biz?companyCatalog.length-1:estateCatalog.length-1,0),level:biz?int(o.level,1,20,2):int(o.level,0,5,0),
    stress:int(o.stress,0,100,0),loan:num(o.loan,0,1e15,0),factor:num(o.factor,.48,4,1),tenant:int(o.tenant,0,100,100),price:num(o.price,0,1e15,0),est:num(o.est,0,1e15,0),
    signal:int(o.signal,1,5,3),born:int(o.born,0,1e10,0),until:int(o.until,0,1e10,0),from:int(o.from,-1,nr,-1),why:o.why==='liquidation'?'liquidation':'faillite'};
  })};
 e.trade={cap:num(t.cap,100,1e15,1000),fleet:int(t.fleet,1,5,1),done:int(t.done,0,1e9,0),lost:int(t.lost,0,1e9,0),profit:num(t.profit,-1e15,1e15,0),
  shipments:arr(t.shipments,8).map(o=>({g:int(o.g,0,TRADE_GOODS.length-1,0),from:int(o.from,0,nc,0),to:int(o.to,0,nc,1),units:num(o.units,0,1e15,0),cost:num(o.cost,0,1e15,0),
   start:int(o.start,0,1e10,0),arrive:int(o.arrive,0,1e10,0),insured:o.insured===true,delayed:o.delayed?1:0})),
  press:arr(t.press,80).map(o=>({g:int(o.g,0,TRADE_GOODS.length-1,0),c:int(o.c,0,nc,0),v:num(o.v,-.5,.5,0),t:int(o.t,0,1e10,0)}))};
 e.studio={cap:num(st.cap,100,1e15,1000),seq:int(st.seq,1,1e9,1),hits:int(st.hits,0,1e9,0),flops:int(st.flops,0,1e9,0),profit:num(st.profit,-1e15,1e15,0),
  history:arr(st.history,6).map(o=>({name:txt(o.name,40,'Production'),type:int(o.type,0,2,0),cls:int(o.cls,0,3,0),profit:num(o.profit,-1e15,1e15,0)})),
  projects:arr(st.projects,STUDIO_MAX).filter(o=>['dev','preview','run'].includes(o.state)).map(o=>({type:int(o.type,0,2,0),tier:int(o.tier,0,2,0),name:txt(o.name,40,'Production'),state:o.state,
   start:int(o.start,0,1e10,0),devEnd:int(o.devEnd,0,1e10,0),previewUntil:int(o.previewUntil,0,1e10,0),tailEnd:int(o.tailEnd,0,1e10,0),cost:num(o.cost,0,1e15,0),spent:num(o.spent,0,1e15,0),
   mkt:int(o.mkt,0,3,0),q:num(o.q,0,1,.5),signal:int(o.signal,1,5,3),total:num(o.total,0,1e15,0),paid:num(o.paid,0,1e15,0),cls:int(o.cls,-1,3,-1)}))};
 v.x3=e;x3Checked.add(e);
}
const x3Salt=()=>s.v4.ext.salt;
const x3Worth=()=>{
 const x=s.v4.x3;
 return sum(x.studio.projects,p=>p.state==='run'?Math.max(0,p.total-p.paid):p.cost+p.spent)+sum(x.trade.shipments,sh=>sh.cost);
};
function x3Refresh(){
 ensureExt();ensureX3();
 const x=s.v4.x3, w=worth();
 x.trade.cap=Math.max(1000,Math.round(w*.03));
 x.studio.cap=Math.max(1000,Math.round(w*.01));
}

onEnsure(ensureX3);onWorth(x3Worth);
