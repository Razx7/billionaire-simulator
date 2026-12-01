const goals = [
 ['Premier salaire','Terminer un contrat client',40,()=>s.stats.jobs>=1],
 ['Indépendant','Terminer 10 contrats clients',120,()=>s.stats.jobs>=10],
 ['Premier commerce','Posséder une entreprise',180,()=>s.businesses.some(Boolean)],
 ['Employeur','Avoir 5 employés simultanément',800,()=>employeeCount()>=5],
 ['Diversification','Détenir cinq actifs cotés différents',1800,()=>s.hold.filter(p=>p.qty+p.stake>0).length>=5],
 ['Propriétaire','Louer un bien immobilier',3500,()=>s.estates.some(p=>p?.lease)],
 ['Laboratoire','Débloquer quatre technologies',12000,()=>s.tech.filter(Boolean).length>=4],
 ['Le premier million','Posséder au moins 1 M €',35000,()=>worth()>=1e6],
 ['Le premier milliard','Posséder au moins 1 Md €',5e6,()=>worth()>=1e9],
 ['Au sommet','Être la première fortune mondiale',50e6,()=>{const value=worth();return s.rivals.every(r=>rivalValue(r)<=value);}],
 ['Billionnaire','Posséder au moins 1 000 Md €',1e9,()=>worth()>=1e12]
];
const goalTracks=[
 ['Missions',()=>s.stats.jobs,3,2.0,12],['Contrats et formations',()=>s.diplomas.filter(Boolean).length*2+s.skills.reduce((a,b)=>a+b,0),1,1.32,24],
 ['Entreprises',()=>s.businesses.filter(Boolean).length,2,1.48,110],['Salariés',employeeCount,2,1.7,45],
 ['Transactions',()=>s.stats.trades,4,1.84,15],['Actifs détenus',()=>s.hold.filter(p=>p.qty+p.stake>0).length,2,1.35,100],
 ['Propriétés',()=>s.estates.filter(Boolean).length,1,1.42,180],['Technologies',()=>s.tech.filter(Boolean).length,1,1.36,150],
 ['Collection de luxe',()=>s.lux.filter(Boolean).length,1,1.4,190],['Patrimoine',worth,150,6.7,25],
 ['Succursales',totalOffices,1,1.46,100],['Recettes',()=>s.stats.earned,200,5.1,20]
];
goalTracks.forEach(([name,check,start,growth,reward])=>{
 let threshold=start-1;
 for(let j=0;j<12;j++){
  threshold=Math.max(threshold+1,Math.round(start*growth**j));const target=threshold;
  goals.push([name+' '+(j+1),'Atteindre '+number.format(target)+' · '+name.toLowerCase(),Math.round(reward*1.8**j),()=>check()>=target]);
 }
});
const assets=[...stocks,...coins];
const tradeFee=i=>assets[i].crypto?.012:assets[i].kind==='bond'?.0015:.003;
function marketStep(){
 const ev=activeEvent(), oldIndex=sum(s.market.slice(0,stocks.length),m=>m.price);
 assets.forEach((d,i)=>{
  if(!projectAvailable(i))return;
  const m=s.market[i], open=m.price, eventReturn=ev&&(ev[2]===-1||d.sector===ev[2])?ev[4]:0;
  const sectorTrend=Math.sin(s.t/320+d.sector*.83)*.008;
  const fundamentalGrowth=.002+macro()[2]*.51+sectorTrend+eventReturn*.36;
  m.fund=clip(m.fund*(1+fundamentalGrowth),d.base*.015,d.base*240);
  const excitement=d.crypto?(s.cycle===2?.055:s.cycle===3?-.08:0):0;
  let move=macro()[2]*.6+eventReturn*.5+sectorTrend+excitement
   +Math.log(m.fund/m.price)*.13+(rng()-.5)*d.vol*2+m.pressure;
  m.pressure*=.24;
  if(m.alert>0)m.alert--;
  if(d.crypto&&m.alert===0&&rng()<d.vol*(s.cycle===3?.085:.019)){
   move-=.56+d.vol;
   m.fund=Math.max(d.base*.008,m.fund*.61);m.alert=i===customAsset?20:12;
   log('Effondrement de '+assetName(i),'Le cours chute et le staking est suspendu pendant plusieurs séances.','bad');
  }
  if(d.kind==='index'||d.kind==='etf'){
   const constituents=stocks.slice(0,listedCount).map((stock,k)=>({stock,m:s.market[k]})).filter(x=>d.sector<0||x.stock.sector===d.sector);
   const movement=sum(constituents,x=>x.m.price/(x.m.history.at(-2)||x.m.price)-1)/constituents.length;
   move=Math.log1p(clip(movement,-.3,.3));
  }else if(d.kind==='bond')move=(d.base/open-1)*.035-(s.macroData.rate-.004)*1.6+sectorTrend*.11;
  else move+=(s.macroData.confidence-1)*.008-(s.macroData.rate-.004)*1.4;
  m.price=clip(m.price*Math.exp(clip(move,-1.4,.48)),d.base*.008,d.base*500);
  const pool=d.supply*(.00018+d.vol*.004+Math.abs(move)*.01)*(.65+rng()*.7);
  const wiggle=d.vol*(.12+rng()*.2);
  const concise=n=>Number(n.toPrecision(8));
  keep(m.candles,[concise(open),concise(Math.max(open,m.price)*(1+wiggle)),concise(Math.min(open,m.price)*(1-wiggle)),concise(m.price),Math.round(pool+m.tradeVolume)],100);
  m.tradeVolume=0;
  keep(m.history,m.price,100);
 });
 const marketMove=sum(s.market.slice(0,stocks.length),m=>m.price)/oldIndex-1;
 processOrders();
 if(s.t%(MARKET*2)===0)rivalStep(marketMove);
}
