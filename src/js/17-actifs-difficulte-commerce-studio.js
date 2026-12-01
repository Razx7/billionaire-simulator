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

/* ---------- 1. Actifs en difficulté ---------- */
const DISTRESS_LIFE=600, DISTRESS_LIFE_BG=450;
function distressMake(h,from,why,scale,life){
 const e=s.v4.x3.distress, w=worth(), cap=Math.max(2000,w*.01);
 const target=clip(scale||cap*(.6+2*h(1)),cap*.4,cap*4), country=s.profile.country, mm=macro()[3];
 let lot=null;
 if(h(2)<.65){
  const cand=companyCatalog.map((_,i)=>i).filter(i=>freeCompany(i)!==undefined&&(companies[i].tech===undefined||s.tech[companies[i].tech])).map(i=>{
   const L=1+(target/(companies[i].price*.85*mm)-.77)/.69;return [i,L];
  }).filter(([,L])=>L>=2&&L<=16);
  if(cand.length){
   const [i,Lf]=cand[Math.floor(h(3)*cand.length)], level=Math.round(Lf);
   const tmp={level,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(country)}};
   const stress=Math.round(h(5)*55), estClean=businessValue(tmp,i);
   const loan=h(6)<.6?round(estClean*(.05+.35*h(7))):0, price=round(estClean*(.45+.35*h(8)));
   const quality=1-((stress/55)*.6+(loan>0?Math.min(1,loan/(estClean*.4)):0)*.4);
   lot={kind:'biz',item:i,level,stress,loan,factor:1,tenant:100,price,est:estClean,signal:clip(Math.round(1+4*clip(quality+(h(9)-.5)*.5,0,1)),1,5)};
  }
 }
 if(!lot){
  const cand=estateCatalog.map((_,t)=>t).filter(t=>freeEstate(t)!==undefined).map(t=>{
   const v=estateValue({level:0,factor:1,country,ready:0},t);return [t,v];
  }).filter(([,v])=>v>=target*.3&&v<=target*3);
  const pool=cand.length?cand:estateCatalog.map((_,t)=>[t,estateValue({level:0,factor:1,country,ready:0},t)]).filter(([t])=>freeEstate(t)!==undefined).sort((a,b)=>Math.abs(a[1]-target)-Math.abs(b[1]-target)).slice(0,1);
  if(!pool.length)return null;
  const [t]=pool[Math.floor(h(3)*pool.length)], level=Math.floor(h(4)*4), factor=Math.round((.8+.2*h(5))*100)/100, tenant=Math.round(55+45*h(6));
  const estClean=estateValue({level,factor:1,country,ready:0},t), price=round(estClean*(.45+.35*h(8)));
  const quality=((factor-.8)/.2)*.5+((tenant-55)/45)*.5;
  lot={kind:'estate',item:t,level,stress:0,loan:0,factor,tenant,price,est:estClean,signal:clip(Math.round(1+4*clip(quality+(h(9)-.5)*.5,0,1)),1,5)};
 }
 lot.id=e.seq++;lot.born=s.t;lot.until=s.t+life;lot.from=from;lot.why=why;
 e.lots.push(lot);
 while(e.lots.length>DISTRESS_MAX)e.lots.shift();
 return lot;
}
function distressName(l){return l.kind==='biz'?companies[l.item].name:properties[l.item][0];}
function distressAnnounce(l){
 const who=l.from>=0?'Liquidation de '+rivalName(l.from):'Faillite d’un exploitant';
 extNotice('Vente en difficulté · '+who+' : '+distressName(l)+' à '+compact(l.price)+'.','info');
 log('Vente en difficulté',who+' · '+distressName(l)+' · '+compact(l.price)+' pendant '+secondsLabel(l.until-s.t)+'.','info');
}
function distressDaily(){
 const e=s.v4.x3.distress, d=day();
 e.lots=e.lots.filter(l=>l.until>s.t);
 if(e.day===d)return;
 e.day=d;
 if(e.lots.length>=DISTRESS_MAX)return;
 const cyc=macro()[0], p=cyc==='Krach'?.05:cyc==='Récession'?.035:.012;
 const h=n=>hash32(x3Salt()+501,d,n);
 if(h(1)>=p)return;
 const l=distressMake(h,-1,'faillite',0,DISTRESS_LIFE_BG);
 if(l)distressAnnounce(l);
}
function distressFromRival(i,value){
 ensureV4();
 if(!s.v4.x3)return;
 const e=s.v4.x3.distress;
 if(e.lots.length>=DISTRESS_MAX)return;
 const h=n=>hash32(x3Salt()+511,s.t,i*13+n), cap=Math.max(2000,worth()*.01);
 const l=distressMake(h,i,'liquidation',clip(value*.2,cap*.4,cap*4),DISTRESS_LIFE);
 if(l)distressAnnounce(l);
}
const _rivalStepX3=rivalStep;
rivalStep=function(marketMove){
 const snap=s.rivals.map(r=>r.failed?-1:r.biz+r.estate);
 _rivalStepX3(marketMove);
 try{
  s.rivals.forEach((r,i)=>{
   if(snap[i]>=0&&r.failed&&s.log.slice(-8).some(x=>x[1]==='Liquidation de '+rivalName(i)))distressFromRival(i,snap[i]);
  });
 }catch(err){console.error(err);}
};

/* ---------- 2. Commerce international ---------- */
function tradePressure(g,c){
 const r=s.v4.x3.trade.press.find(p=>p.g===g&&p.c===c);
 return r?r.v*Math.exp(-(s.t-r.t)/900):0;
}
function tradeAddPress(g,c,dv){
 const e=s.v4.x3.trade;
 let r=e.press.find(p=>p.g===g&&p.c===c);
 if(!r){r={g,c,v:0,t:s.t};e.press.push(r);}
 r.v=clip(r.v*Math.exp(-(s.t-r.t)/900)+dv,-.5,.5);r.t=s.t;
 if(e.press.length>80)e.press=e.press.filter(p=>Math.abs(p.v)>.01).slice(-80);
}
function tradePrice(g,c){
 const [,base,a,b,d]=TRADE_GOODS[g], p=place(c), salt=x3Salt();
 const m=1+.18*(a*(p.wage-1)+b*(p.energy-1)+d*(p.demand-1))+(hash32(salt+401,c,g)-.5)*.05;
 const wave=Math.sin(s.t/(500+g*70)+hash32(salt+402,c,g)*6.283)*.03+(hash32(salt+403,c*8+g,Math.floor(s.t/300))-.5)*.06;
 return Math.max(.01,base*m*(1+wave)*(1+tradePressure(g,c)));
}
const tradeTariff=(g,c)=>.02+.06*hash32(x3Salt()+404,c,g);
const tradeDuration=(from,to)=>120+110*Math.abs(regionOfCountry(from)-regionOfCountry(to));
const tradeSlots=e=>TRADE_SLOTS_BASE+e.fleet;
const tradeShipCap=e=>Math.round(e.cap*(1+.4*(e.fleet-1)));
const tradeFleetCost=e=>Math.round(e.cap*2*e.fleet);
const pct1=n=>(n*100).toFixed(1).replace('.',',')+' %';
let tradeDraft={g:0,from:0,to:1,ins:'0'};
function tradeMargin(g,from,to,insured){
 const pO=tradePrice(g,from), pD=tradePrice(g,to);
 return pD*(1-tradeTariff(g,to))/(pO*(1+TRADE_FEE+(insured?TRADE_INSURANCE:0)))-1;
}
function tradeBestRoutes(g,insured){
 const ps=countries.map((_,c)=>[c,tradePrice(g,c)]);
 const cheap=[...ps].sort((a,b)=>a[1]-b[1]).slice(0,8), dear=[...ps].sort((a,b)=>b[1]-a[1]).slice(0,8), out=[];
 for(const [a] of cheap)for(const [b] of dear)if(a!==b)out.push([a,b,tradeMargin(g,a,b,insured)]);
 return out.sort((x,y)=>y[2]-x[2]).slice(0,5);
}
function tradeDaily(){
 const e=s.v4.x3.trade, left=[], salt=x3Salt();
 for(const sh of e.shipments){
  if(sh.arrive>s.t){left.push(sh);continue;}
  const dis=activeDisruption();
  if(dis&&!sh.delayed&&(regionOfCountry(sh.from)===dis.region||regionOfCountry(sh.to)===dis.region)){
   sh.arrive=s.t+150;sh.delayed=1;left.push(sh);
   log('Cargaison retardée',TRADE_GOODS[sh.g][0]+' : '+dis.label+'. Arrivée repoussée de '+secondsLabel(150)+'.','bad');
   continue;
  }
  const loss=hash32(salt+405,sh.start,sh.g*60+sh.from)<.06?(sh.insured?.1:.4):0;
  const pD=tradePrice(sh.g,sh.to), rev=round(sh.units*(1-loss)*pD*(1-tradeTariff(sh.g,sh.to))), profit=round(rev-sh.cost);
  transferIn(rev);if(profit>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+profit);
  e.profit=round(e.profit+profit);e.done++;if(loss)e.lost++;
  tradeAddPress(sh.g,sh.to,sh.units*pD/(e.cap*30));
  journal('Négoce international',rev,TRADE_GOODS[sh.g][0]+' · '+place(sh.from).name+' → '+place(sh.to).name);
  const t=(loss?'Cargaison pillée · ':profit>=0?'Cargaison vendue · ':'Vente à perte · ')+TRADE_GOODS[sh.g][0];
  const d=place(sh.from).name+' → '+place(sh.to).name+' : '+(profit>=0?'+':'')+compact(profit)+(loss?' ('+Math.round(loss*100)+' % de la cargaison perdue)':'')+'.';
  log(t,d,profit>=0?'good':'bad');extNotice(t+' · '+d,profit>=0?'good':'bad');
 }
 e.shipments=left;
}

/* ---------- 4. Studio de production ---------- */
const studioCost=(type,tier)=>Math.round(s.v4.x3.studio.cap*studioTypes[type].cost*studioTiers[tier][1]);
function studioRelease(p){
 const q=clip(p.q+studioTiers[p.tier][2]+.06*p.mkt+.012*mediaBonus(),0,1);
 const cls=q<.32?0:q<.68?1:q<.90?2:3;
 const [lo,hi]=studioTypes[p.type].m[cls], u=hash32(x3Salt()+603,p.start,p.type*10+p.tier);
 p.cls=cls;p.total=Math.round(p.cost*(lo+(hi-lo)*u));p.paid=0;p.state='run';p.tailEnd=s.t+studioTypes[p.type].tail;
 const tone=cls>=2?'good':cls===0?'bad':'info';
 log('Sortie : '+p.name,studioClasses[cls]+' · recettes attendues '+compact(p.total)+' sur '+secondsLabel(studioTypes[p.type].tail)+'.',tone);
 extNotice('Sortie · '+p.name+' : '+studioClasses[cls]+' (recettes attendues '+compact(p.total)+').',tone);
}
function studioDaily(){
 const e=s.v4.x3.studio, left=[];
 for(const p of e.projects){
  if(p.state==='dev'&&p.devEnd<=s.t){
   p.state='preview';p.previewUntil=s.t+180;
   p.signal=clip(Math.round(1+4*clip(p.q+(hash32(x3Salt()+602,p.start,p.type)-.5)*.4,0,1)),1,5);
   extNotice('Avant-première · '+p.name+' : avis du public '+p.signal+' / 5. Tu peux soutenir la sortie ou la lancer.','info');
  }
  if(p.state==='preview'&&p.previewUntil<=s.t)studioRelease(p);
  if(p.state==='run'){
   const last=p.tailEnd<=s.t, per=Math.round(p.total/Math.max(1,studioTypes[p.type].tail/DAY));
   const pay=last?Math.max(0,p.total-p.paid):Math.min(Math.max(0,p.total-p.paid),per);
   if(pay>0){give(pay);p.paid=round(p.paid+pay);journal('Recettes de production',pay,p.name);}
   if(last){
    const profit=round(p.total-p.cost-p.spent);
    e.profit=round(e.profit+profit);if(p.cls>=2)e.hits++;else if(p.cls===0)e.flops++;
    e.history.push({name:p.name,type:p.type,cls:p.cls,profit});while(e.history.length>6)e.history.shift();
    log('Fin d’exploitation',p.name+' · résultat '+(profit>=0?'+':'')+compact(profit)+'.',profit>=0?'good':'bad');
    continue;
   }
  }
  left.push(p);
 }
 e.projects=left;
}
function extrasDay3(){
 ensureX3();
 distressDaily();tradeDaily();studioDaily();
}

/* ---------- Actions ---------- */
Object.assign(actions,{
 distressBuy:id=>{
  x3Refresh();
  const e=s.v4.x3.distress, k=e.lots.findIndex(l=>l.id===id);
  if(k<0)throw Error('Cette vente est terminée.');
  const l=e.lots[k];
  if(l.until<=s.t)throw Error('Cette vente est terminée.');
  let trueV;
  if(l.kind==='biz'){
   const slot=freeCompany(l.item);
   if(slot===undefined)throw Error('Tu détiens déjà quatre sociétés de ce type.');
   requireCash(l.price);
   s.businesses[slot]={level:l.level,rep:0,stress:l.stress,staff:[],automation:false,office:{...newOffice(s.profile.country),cost:l.price,acquired:s.t,loan:l.loan}};
   trueV=businessValue(s.businesses[slot],l.item)-l.loan;
  }else{
   const slot=freeEstate(l.item);
   if(slot===undefined)throw Error('Tu détiens déjà quatre biens de cette catégorie.');
   requireCash(l.price);
   s.estates[slot]={level:l.level,factor:l.factor,lease:false,empty:0,...newProperty(s.profile.country),tenant:l.tenant};
   trueV=estateValue(s.estates[slot],l.item);
  }
  const gain=round(trueV-l.price);
  e.gain=round(e.gain+gain);e.bought++;e.lots.splice(k,1);
  const detail=l.kind==='biz'?(l.stress>=25?'société très fragilisée':l.stress>=10?'société un peu fragilisée':'société en bon état')+(l.loan>0?', dette reprise '+compact(l.loan):''):(l.tenant<70?'locataires difficiles':'locataires corrects')+(l.factor<.9?', état dégradé':'');
  log(gain>=0?'Bonne affaire':'Affaire décevante',distressName(l)+' acquis '+compact(l.price)+' · '+detail+' · '+(gain>=0?'+':'')+compact(gain)+' de valeur réelle.',gain>=0?'good':'bad');
 },
 tradeFleet:()=>{
  x3Refresh();
  const e=s.v4.x3.trade;
  if(e.fleet>=5)throw Error('Flotte au niveau maximal.');
  requireCash(tradeFleetCost(e));e.fleet++;
  log('Flotte agrandie','Niveau '+e.fleet+' : '+tradeSlots(e)+' expéditions simultanées, '+compact(tradeShipCap(e))+' par expédition.','good');
 },
 tradePick:(from,to)=>{tradeDraft={...tradeDraft,from,to};},
 tradeShip:()=>{
  x3Refresh();
  const e=s.v4.x3.trade, {g,from,to}=tradeDraft, insured=tradeDraft.ins==='1';
  if(!TRADE_GOODS[g]||!countries[from]||!countries[to]||from===to)throw Error('Choisis deux pays différents.');
  const amount=round(Number(val('tradeAmount')));
  if(!Number.isFinite(amount)||amount<100)throw Error('Montant minimal : 100 €.');
  if(amount>tradeShipCap(e))throw Error('Plafond par expédition : '+compact(tradeShipCap(e))+'.');
  if(e.shipments.length>=tradeSlots(e))throw Error('Toutes tes expéditions sont en mer ('+tradeSlots(e)+' maximum). Agrandis ta flotte ou attends une arrivée.');
  const fee=round(amount*TRADE_FEE), ins=insured?round(amount*TRADE_INSURANCE):0, pO=tradePrice(g,from);
  requireCash(amount+fee+ins);
  tradeAddPress(g,from,amount/(e.cap*30));
  e.shipments.push({g,from,to,units:amount/pO,cost:amount+fee+ins,start:s.t,arrive:s.t+tradeDuration(from,to),insured,delayed:0});
  log('Cargaison expédiée',TRADE_GOODS[g][0]+' · '+place(from).name+' → '+place(to).name+' · '+compact(amount)+' · arrivée dans '+secondsLabel(tradeDuration(from,to))+'.','info');
 },
 studioStart:()=>{
  x3Refresh();
  const e=s.v4.x3.studio, type=Math.floor(Number(val('studioType'))), tier=Math.floor(Number(val('studioTier')));
  if(!studioTypes[type]||!studioTiers[tier])throw Error('Choisis un type de production et un budget.');
  if(e.projects.length>=STUDIO_MAX)throw Error('Ton studio mène déjà '+STUDIO_MAX+' productions.');
  const cost=studioCost(type,tier);
  requireCash(cost);
  const h=n=>hash32(x3Salt()+601,e.seq,type*10+tier+n*100);
  e.projects.push({type,tier,name:studioWordsA[Math.floor(h(1)*studioWordsA.length)]+' '+studioWordsB[Math.floor(h(2)*studioWordsB.length)],state:'dev',
   start:s.t,devEnd:s.t+studioTypes[type].dev,previewUntil:0,tailEnd:0,cost,spent:0,mkt:0,q:h(3),signal:3,total:0,paid:0,cls:-1});
  e.seq++;
  log('Production lancée',studioTypes[type].n+' · '+studioTiers[tier][0].toLowerCase()+' · '+compact(cost)+' · sortie dans '+secondsLabel(studioTypes[type].dev)+'.','info');
 },
 studioMarket:i=>{
  ensureX3();x3Refresh();
  const p=s.v4.x3.studio.projects[i];
  if(!p||p.state!=='preview')throw Error('Le soutien marketing se décide pendant l’avant-première.');
  if(p.mkt>=3)throw Error('Campagne maximale atteinte.');
  const cost=Math.round(p.cost*.1);
  requireCash(cost);p.mkt++;p.spent=round(p.spent+cost);
 },
 studioLaunch:i=>{
  ensureX3();
  const p=s.v4.x3.studio.projects[i];
  if(!p||p.state!=='preview')throw Error('La production n’est pas en avant-première.');
  studioRelease(p);
 },
 studioCancel:i=>{
  ensureX3();
  const e=s.v4.x3.studio, p=e.projects[i];
  if(!p||p.state==='run')throw Error('Cette production ne peut plus être abandonnée.');
  if(!confirmOp('Abandonner « '+p.name+' » ? Tu récupères 40 % du budget.'))return;
  const back=Math.round(p.cost*.4);
  transferIn(back);journal('Abandon de production',back,p.name);
  e.profit=round(e.profit+back-p.cost-p.spent);e.projects.splice(i,1);
  log('Production abandonnée',p.name+' · '+compact(back)+' récupérés.','info');
 }
});

/* ---------- Pages ---------- */
function distressPage(){
 x3Refresh();
 const e=s.v4.x3.distress;
 const items=e.lots.map(l=>{
  const slotFree=l.kind==='biz'?freeCompany(l.item)!==undefined:freeEstate(l.item)!==undefined;
  const who=l.from>=0?'Liquidation de '+esc(rivalName(l.from)):'Faillite d’un exploitant';
    return '<article class="card catalog-card"><small>'+who+'</small><h3>'+esc(distressName(l))+'</h3>'+metrics([
   ['Type',l.kind==='biz'?'Société · niveau '+l.level:'Bien immobilier'],['Valeur estimée',exact(l.est)],['Prix demandé',exact(l.price)],
   ['Décote','<span class="good">'+Math.round((1-l.price/l.est)*100)+' %</span>'],['Audit','<span class="stars">'+stars(l.signal)+'</span>'],['Reste',tleft(l.until-s.t)]])
   +'<p class="muted">Dettes éventuelles et état réel ne sont connus qu’après l’achat.</p>'
   +'<div class="actions">'+button(slotFree?'Acheter · '+compact(l.price):'Quatre exemplaires déjà détenus','distressBuy',l.id,0,!slotFree||s.cash<l.price,'primary')+'</div></article>';
 });
 return heading('Liquidations','Quand un concurrent est liquidé, ou qu’un exploitant fait faillite pendant une crise, ses actifs sont bradés pendant quelques minutes. Achète vite, mais méfie-toi : l’état réel et les dettes cachées ne se révèlent qu’après la signature.')
  +'<div class="tiles">'+tile('Ventes en cours',e.lots.length+' / '+DISTRESS_MAX)+tile('Actifs acquis',e.bought)+tile('Valeur réelle gagnée',compact(e.gain),e.gain<0?'bad':'good')+tile('Phase du cycle',macro()[0])+'</div>'
  +'<h2 class="section">Ventes du moment</h2>'
  +(items.length?cards(items):'<div class="card"><p>Aucune vente en difficulté pour le moment. Elles apparaissent quand un concurrent est liquidé et plus souvent pendant un krach ou une récession. Garde de la trésorerie : elles ne durent que quelques minutes.</p>'+jump('Voir les rivalités','rivalry')+'</div>');
}
function tradePage(){
 x3Refresh();
 const e=s.v4.x3.trade, d=tradeDraft, insured=d.ins==='1';
 if(d.from===d.to)d.to=(d.from+1)%countries.length;
 const pO=tradePrice(d.g,d.from), pD=tradePrice(d.g,d.to), margin=tradeMargin(d.g,d.from,d.to,insured), dur=tradeDuration(d.from,d.to), cap=tradeShipCap(e);
 const routes=tradeBestRoutes(d.g,insured), dis=activeDisruption();
 const ships=e.shipments.length?'<h2 class="section">En mer</h2><div class="table"><table><thead><tr><th>Cargaison</th><th>Trajet</th><th>Investi</th><th>Arrivée</th><th>Assurance</th></tr></thead><tbody>'
  +e.shipments.map(sh=>'<tr><td><strong>'+esc(TRADE_GOODS[sh.g][0])+'</strong></td><td>'+countryLabel(sh.from)+' → '+countryLabel(sh.to)+'</td><td>'+compact(sh.cost)+'</td><td>'+tleft(sh.arrive-s.t)+(sh.delayed?' <small class="bad">retardée</small>':'')+'</td><td>'+(sh.insured?'Oui':'Non')+'</td></tr>').join('')+'</tbody></table></div>':'';
 return heading('Commerce international','Achète des marchandises là où elles sont bon marché et revends-les dans un pays où elles sont chères. Les cours varient avec le temps, tes propres achats les font bouger, les droits de douane et les incidents logistiques réduisent la marge.')
  +'<div class="tiles">'+tile('Expéditions en mer',e.shipments.length+' / '+tradeSlots(e))+tile('Cargaisons livrées',e.done)+tile('Résultat cumulé',compact(e.profit),e.profit<0?'bad':'good')+tile('Plafond par expédition',compact(cap))+tile('Flotte','niveau '+e.fleet+' / 5')+'</div>'
  +(dis?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Incident logistique :</strong> '+esc(dis.label)+'. Les cargaisons qui touchent cette région seront retardées.</div>':'')
  +ships
  +'<section class="card section"><h2>Nouvelle expédition</h2><div class="form-row">'
  +select('Marchandise','tradeGood',TRADE_GOODS.map((g,i)=>[i,g[0]]),d.g)+select('Pays d’achat','tradeFrom',positionOptions,d.from)+select('Pays de vente','tradeTo',positionOptions,d.to)
  +entry('Montant investi (€)','tradeAmount',Math.min(cap,Math.round(cap/2)),'number','min="100" step="100"')+select('Assurance (+3 %)','tradeIns',[['0','Sans assurance'],['1','Assurée']],d.ins)+'</div>'
  +metrics([['Cours à l’achat',exact(pO)],['Cours à la vente',exact(pD)],['Droits de douane à l’arrivée',pct1(tradeTariff(d.g,d.to))],['Frais',pct1(TRADE_FEE+(insured?TRADE_INSURANCE:0))],['Durée de la traversée',tleft(dur)],
   ['Marge estimée aux cours du jour','<span class="'+(margin>=0?'good':'bad')+'">'+pct1(margin)+'</span>']])
  +'<p class="muted section">Le cours à l’arrivée peut être différent. Environ une cargaison sur seize est pillée (40 % perdus, 10 % si elle est assurée).</p>'
  +'<div class="actions">'+button('Expédier','tradeShip',0,0,e.shipments.length>=tradeSlots(e),'primary')+'</div></section>'
  +'<h2 class="section">Meilleures routes pour « '+esc(TRADE_GOODS[d.g][0])+' »</h2><div class="table"><table><thead><tr><th>Achat</th><th>Vente</th><th>Marge aux cours du jour</th><th>Durée</th><th></th></tr></thead><tbody>'
  +routes.map(([a,b,m])=>'<tr><td>'+countryLabel(a)+'</td><td>'+countryLabel(b)+'</td><td class="'+(m>=0?'good':'bad')+'">'+pct1(m)+'</td><td>'+tleft(tradeDuration(a,b))+'</td><td>'+button('Préparer','tradePick',a,b)+'</td></tr>').join('')+'</tbody></table></div>'
  +'<section class="card section"><h2>Flotte</h2><p class="muted">Chaque niveau ajoute une expédition simultanée et augmente le plafond par expédition.</p>'
  +'<div class="actions">'+button(e.fleet>=5?'Niveau maximal':'Agrandir la flotte · '+compact(tradeFleetCost(e)),'tradeFleet',0,0,e.fleet>=5||s.cash<tradeFleetCost(e))+'</div></section>';
}
function studioPage(){
 x3Refresh();
 const e=s.v4.x3.studio, boost=Math.round(mediaBonus()*1.2);
 const items=e.projects.map((p,i)=>{
  const t=studioTypes[p.type], tier=studioTiers[p.tier];
  let body='';
  if(p.state==='dev'){
   body=metrics([['Étape','Production'],['Sortie de l’avant-première dans',tleft(p.devEnd-s.t)],['Budget',exact(p.cost)]])+'<progress max="'+t.dev+'" value="'+Math.max(0,Math.min(t.dev,s.t-p.start))+'"></progress>'
    +'<div class="actions">'+button('Abandonner · récupérer '+compact(Math.round(p.cost*.4)),'studioCancel',i)+'</div>';
  }else if(p.state==='preview'){
   body=metrics([['Étape','Avant-première'],['Avis du public','<span class="stars">'+stars(p.signal)+'</span>'],['Campagne marketing',p.mkt+' / 3'],['Sortie automatique dans',tleft(p.previewUntil-s.t)]])
    +'<div class="actions">'+button('Campagne · '+compact(Math.round(p.cost*.1)),'studioMarket',i,0,p.mkt>=3||s.cash<Math.round(p.cost*.1))+button('Sortir maintenant','studioLaunch',i,0,false,'primary')+button('Abandonner','studioCancel',i)+'</div>';
  }else{
   body=metrics([['Étape','En salles'],['Accueil','<span class="'+(p.cls>=2?'good':p.cls===0?'bad':'')+'">'+studioClasses[p.cls]+'</span>'],['Recettes versées',exact(p.paid)+' / '+exact(p.total)],['Fin d’exploitation dans',tleft(p.tailEnd-s.t)]])+'<progress max="'+Math.max(1,p.total)+'" value="'+p.paid+'"></progress>';
  }
  return '<article class="card"><small>'+t.n+' · '+tier[0].toLowerCase()+'</small><h3>'+esc(p.name)+'</h3>'+body+'</article>';
 });
 const hist=e.history.length?'<h2 class="section">Dernières sorties</h2><div class="table"><table><thead><tr><th>Titre</th><th>Type</th><th>Accueil</th><th>Résultat net</th></tr></thead><tbody>'
  +[...e.history].reverse().map(h=>'<tr><td><strong>'+esc(h.name)+'</strong></td><td>'+studioTypes[h.type].n+'</td><td>'+studioClasses[h.cls]+'</td><td class="'+(h.profit>=0?'good':'bad')+'">'+(h.profit>=0?'+':'')+compact(h.profit)+'</td></tr>').join('')+'</tbody></table></div>':'';
 const opts=studioTypes.map((t,i)=>[i,t.n+' · '+secondsLabel(t.dev)+' de production']), tiers=studioTiers.map((t,i)=>[i,t[0]]);
 return heading('Studio de production','Finance des films, des séries et des jeux vidéo. Le succès est incertain : un avant-première te donne un indice, et tu peux soutenir la sortie par une campagne, la lancer ou abandonner. Ton Studio média augmente tes chances.')
  +'<div class="tiles">'+tile('Productions',e.projects.length+' / '+STUDIO_MAX)+tile('Succès et cartons',e.hits,'good')+tile('Flops',e.flops,e.flops?'bad':'')+tile('Résultat cumulé',compact(e.profit),e.profit<0?'bad':'good')+tile('Bonus du studio média',boost?'+'+boost+' pts de chances':'Aucun')+'</div>'
  +(items.length?'<h2 class="section">Productions en cours</h2>'+cards(items):'')
  +'<section class="card section"><h2>Lancer une production</h2><div class="form-row">'+select('Type','studioType',opts,0)+select('Budget','studioTier',tiers,1)+'</div>'
  +'<div class="table section"><table><thead><tr><th>Budget</th>'+studioTypes.map(t=>'<th>'+t.n+'</th>').join('')+'</tr></thead><tbody>'
  +studioTiers.map((tier,k)=>'<tr><td><strong>'+tier[0]+'</strong></td>'+studioTypes.map((t,j)=>'<td>'+exact(studioCost(j,k))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  +'<p class="muted section">Un gros budget améliore un peu les chances. Une série rapporte de façon plus régulière, un jeu vidéo est plus risqué mais peut rapporter beaucoup plus.</p>'
  +'<div class="actions">'+button('Lancer la production','studioStart',0,0,e.projects.length>=STUDIO_MAX,'primary')+'</div></section>'
  +hist;
}
const _handleChangeX3=handleChange;
handleChange=function(target){
 if(target.id==='tradeGood'){tradeDraft={...tradeDraft,g:Number(target.value)};render(true);return;}
 if(target.id==='tradeFrom'){tradeDraft={...tradeDraft,from:Number(target.value)};render(true);return;}
 if(target.id==='tradeTo'){tradeDraft={...tradeDraft,to:Number(target.value)};render(true);return;}
 if(target.id==='tradeIns'){tradeDraft={...tradeDraft,ins:target.value};render(true);return;}
 _handleChangeX3(target);
};
tabs.push(['distress','Liquidations','▼'],['trade','Commerce international','⇄'],['studio','Studio de production','▶']);
pages.distress=distressPage;pages.trade=tradePage;pages.studio=studioPage;
HUBS[1][3].push(['trade','Commerce international'],['studio','Studio de production']);
HUBS[4][3].push(['distress','Liquidations']);


