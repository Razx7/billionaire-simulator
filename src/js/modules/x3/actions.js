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

