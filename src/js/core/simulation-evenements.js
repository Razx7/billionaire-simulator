function riskPressure(){
 const event=activeEvent();
 s.macroData={
  inflation:clip(.016+(event===events[1]?.042:0)+macro()[2]*.19,-.02,.09),
  rate:clip(.0036+(event===events[0]?.0031:0)+(event===events[1]?.0022:0)-macro()[2]*.015,.002,.011),
  unemployment:clip(.071+(1-macro()[1])*.12,.043,.15),
  energy:1+(event?Math.max(0,event[5]-1):0)*1.3,
  materials:1+(event===events[3]?.39:0)+(event===events[1]?.12:0),
  confidence:clip(1+macro()[2]*6,.45,1.27)
 };
}
function processOrders(){
 for(let k=s.orders.length-1;k>=0;k--){
  const o=s.orders[k], p=s.hold[o.i], price=s.market[o.i].price;
  const fill=o.kind==='limitBuy'?price<=o.target:o.kind==='stop'?price<=o.target:price>=o.target;
  if(!fill)continue;
  if(o.kind==='limitBuy'){
   if(s.cash+o.reserve>LIMIT)continue;
   const value=round(o.qty*price*(1+tradeFee(o.i)));
   if(value>o.reserve)continue;
   if(p.qty+p.stake+o.qty<=Math.min(1e10,assets[o.i].supply)&&p.basis+value<=LIMIT){p.qty+=o.qty;p.basis=round(p.basis+value);transferIn(o.reserve-value);}
   else{transferIn(o.reserve);s.orders.splice(k,1);continue;}
  }else{
   if(p.qty+1e-10<o.qty){s.orders.splice(k,1);continue;}
   const before=p.qty+p.stake;
   p.qty=Math.max(0,p.qty-o.qty);p.basis*=Math.max(0,(p.qty+p.stake)/before);
   transferIn(round(o.qty*price*(1-tradeFee(o.i))));
  }
  s.orders.splice(k,1);s.stats.trades++;
  log('Ordre exécuté',assetName(o.i)+' · '+number.format(o.qty)+' unité(s) à '+money(price)+'.','good');
 }
}
function advanceV2(){
 if(s.training&&s.training.end<=s.t){
  const i=s.training.i;s.diplomas[i]=true;s.training=null;
  log('Diplôme obtenu',diplomas[i][0]+' · nouveaux contrats accessibles.','good');
 }
 for(let j=s.lab.length-1;j>=0;j--){
  const r=s.lab[j];
  if(r.end<=s.t){s.tech[r.i]=true;s.lab.splice(j,1);technologyBonuses();log('Recherche terminée',techs[r.i][0]+' · '+techs[r.i][3],'good');}
 }
 if(s.fixedSaving&&s.fixedSaving.end<=s.t){
  const interest=round(s.fixedSaving.amount*s.fixedSaving.yield);
  const payout=round(s.fixedSaving.amount+interest);
  if(s.cash+payout<=LIMIT){
   transferIn(payout);journal('Placement à terme',payout,'Échéance atteinte');
   s.stats.interest=Math.min(LIMIT,s.stats.interest+interest);s.fixedSaving=null;
  }
 }
}
function managementDay(){
 ensureV4();
 s.v4.esg=computeESG();
 const upkeep=round(luxMaintenance());
 if(upkeep){const paid=Math.min(s.cash,upkeep);spend(paid);s.taxDue=round(Math.min(LIMIT,s.taxDue+upkeep-paid));}
 periodProgress(0);periodProgress(1);

 /* V4.5: DCA Automatic Long-Term ETF Investing */
 if(s.v4.dca?.active){
  const idx=s.v4.dca.asset, price=s.market[idx].price, budget=s.v4.dca.amount;
  const qty=Math.floor(budget/(price*(1+tradeFee(idx))));
  if(qty>=1){
   const cost=marketOrderCost(idx,qty,price);
   if(spend(cost)){
    s.hold[idx].qty+=qty;s.hold[idx].basis=round(s.hold[idx].basis+cost);
    s.stats.trades++;journal('Investissement programmé (DCA)',-cost,assetName(idx)+' ×'+qty);
   }
  }
 }

 /* V4: ESG Regulatory Fine if ESG < 30 */
 if(s.v4.esg<30&&s.businesses.some(Boolean)&&s.t%90===0){
  const fine=round(Math.min(s.cash*.04,25000));
  if(fine>10){
   spend(fine);journal('Amende environnementale',-fine,'Score ESG critique ('+s.v4.esg+'/100)');
   log('Sanction réglementaire','Score ESG faible ('+s.v4.esg+'/100) : amende de '+compact(fine)+'.','bad');
  }
 }

 /* V4: Regional Supply Chain Disruption */
 if(s.t%360===0&&s.businesses.some(Boolean)){
  const regIdx=Math.floor(rng()*regions.length);
  const labels=['Fermeture portuaire majeure','Pénurie régionale de composants','Blocage douanier temporaire','Grève des transports régionaux'];
  s.v4.disruption={region:regIdx,until:s.t+150,label:labels[Math.floor(rng()*labels.length)]+' ('+regions[regIdx][0]+')'};
  log('Incident logistique',s.v4.disruption.label+' pendant 150 s.','bad');
 }

 for(const [i,b] of s.businesses.entries()){
  if(!b)continue;
  const o=b.office;
  if(o.loan>0){
   const pay=Math.min(o.loan,Math.max(.01,round(o.loan*.056))), interest=round(o.loan*s.macroData.rate);
   if(o.capital>=pay+interest){o.capital=round(o.capital-pay-interest);o.loan=round(o.loan-pay);recordFlow('repaid',pay);}
   else if(spend(pay+interest)){o.loan=round(o.loan-pay);recordFlow('repaid',pay);}
   else{o.loan=round(Math.min(LIMIT,o.loan+interest));b.stress=clip(b.stress+8,0,100);}
  }
  if(o.autoHR&&hasRole(b,4)){
   const lower=b.staff.filter(e=>e.happy<58&&!e.premium);
   lower.forEach(e=>e.premium=true);
  }
  hrTick(b,i);
 }
 if(s.publicShare&&s.cash>=100){
  const pay=Math.min(s.cash*.0012,s.publicShare*.0014);
  spend(pay);s.divReserve=Math.min(LIMIT,s.divReserve+pay);journal('Dividendes externes',-pay,'Actionnaires du groupe');
 }
 if(s.t%300===0){
  const ops=operating();
  log('Bulletin économique','Inflation '+percent(s.macroData.inflation)+', chômage '+percent(s.macroData.unemployment)+
   ', ESG '+s.v4.esg+'/100. Résultat net / s : '+compact(ops.net)+'.','info');
 }
}
