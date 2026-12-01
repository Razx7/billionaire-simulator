function buyBusiness(i,c=s.profile.country){
 if(s.businesses[i])throw Error('Emplacement occupé.');
 if(companies[i].tech!==undefined&&!s.tech[companies[i].tech])throw Error('Recherche requise.');
 const cost=companyCost(i,c);
 allowExpansion(companies[i].price);requireCash(cost);s.businesses[i]={level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(c),cost,acquired:s.t}};
 sfx.play('cash');
}
function mortgage(i,c=s.profile.country){
 if(s.estates[i])throw Error('Emplacement occupé.');
 if(s.credit<555||s.debt.length>=12)throw Error('Crédit indisponible. Score requis 555, dans la limite de 12 prêts.');
 const base=propertyCost(i,c);
 if(totalDebt()+base*.65>Math.max(1,worth())*4)throw Error('Endettement trop élevé pour ce bien.');
 requireCash(base*.35);
 s.estates[i]={level:0,factor:1,lease:false,empty:0,...newProperty(c)};
 addLoan(round(base*.65),s.macroData.rate+.0014,48,i);
}
function addLoan(amount,rate,term,collateral){
 s.debt.push({original:amount,balance:amount,rate,term,collateral,variable:false,missed:0,due:(Math.floor(s.t/DAY)+1)*DAY});
}
function loanLimit(){return Math.floor(Math.min(1e10,Math.max(0,worth()*.55+s.stats.jobs*14-totalDebt())));}
function marketTrade(kind,i,raw){
 const crypto=i>=stocks.length, p=s.hold[i], m=s.market[i], fee=tradeFee(i);
 if(!projectAvailable(i))throw Error('Projet indisponible.');
 const rawQty=positive(raw,1e10);
 const quantity=crypto?Math.round(rawQty*1e6)/1e6:rawQty;
 if(quantity===0||(!crypto&&!Number.isInteger(quantity)))throw Error('Quantité invalide. Les actions se négocient en unités entières.');
 const gross=quantity*m.price;
 if(kind==='buy'){
  if(p.qty+p.stake+quantity>Math.min(1e10,assets[i].supply)||gross<.1)throw Error('Ordre trop petit ou position maximale atteinte.');
  const cost=marketOrderCost(i,raw,m.price);
  if(p.basis+cost>LIMIT)throw Error('Plafond de position.');
  requireCash(cost);p.qty+=quantity;p.basis=round(p.basis+cost);
 }else if(kind==='sell'){
  if(quantity>p.qty-reservedUnits(i)+1e-10||gross<.1)throw Error('Quantité disponible insuffisante ou ordre inférieur à 0,10 €.');
  const oldTotal=p.qty+p.stake;
  p.qty=Math.max(0,p.qty-quantity);p.basis*=Math.max(0,(p.qty+p.stake)/oldTotal);
  transferIn(round(gross*(1-fee)));
 }else{
  if(!crypto)throw Error('Staking réservé aux cryptomonnaies.');
  if(kind==='stake'){
   if(quantity>p.qty-reservedUnits(i)+1e-10||m.alert)throw Error('Quantité disponible insuffisante ou staking suspendu.');
   const moved=Math.min(p.qty,quantity);p.qty-=moved;p.stake+=moved;
  }else{
   if(quantity>p.stake+1e-10)throw Error('Quantité en staking insuffisante.');
   const moved=Math.min(p.stake,quantity);p.stake-=moved;p.qty+=moved;
  }
  return;
 }
 sfx.play('cash');
 s.stats.trades++;m.tradeVolume+=quantity;journal(kind==='buy'?'Achat de titres':'Vente de titres',round(gross)*(kind==='buy'?-1:1),assetName(i));m.pressure=clip(m.pressure+(kind==='buy'?1:-1)*gross/(assets[i].supply*m.price)*.3,-.018,.018);
}
