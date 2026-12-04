function fresh(){
 return {
  ...newV2State(),v:2,cash:0,saving:0,t:0,stamp:Date.now(),paused:false,revision:0,seed:Math.floor(Math.random()*4294967295)||1,
  businesses:companies.map(()=>null),estates:properties.map(()=>null),tech:techs.map(()=>false),lux:luxuries.map(()=>false),
  market:initMarket([...stocks,...coins]),hold:[...stocks,...coins].map(()=>({qty:0,stake:0,basis:0})),
  rivals:Array.from({length:200},(_,i)=>{
   const base=round(i<99?850*1.27**i:4200*1.13**(i-99));
   return {cash:base*.31,biz:base*.34,estate:base*.19,equity:base*.16,debt:base*.12,owned:1,failed:false};
  }),
  debt:[],log:[[0,'Ouverture des marchés','Croissance modérée. Ton premier contrat client t’attend dans Revenus › Carrière.']],history:[[0,0]],
  job:null,xp:0,auto:false,autoJob:0,rig:0,mined:0,credit:540,taxDue:0,cycle:0,event:-1,eventUntil:0,defaults:0,
  stats:{jobs:0,earned:0,spent:0,trades:0,dividends:0,rent:0,interest:0,offline:0},claimed:[],marks:[],
  lastRank:201
 };
}
let s=fresh(), tab='dashboard', marketIndex=0, staffIndex=0, editToken=null, blocked=false;
const day=()=>Math.floor(s.t/DAY)+1;
const macro=()=>cycles[s.cycle];
const activeEvent=()=>s.event>=0&&s.t<s.eventUntil?events[s.event]:null;
function rng(){
 let x=s.seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296;
}
function log(title,detail,tone='info'){
 keep(s.log,[s.t,title,detail],90);
 if(session&&s.notifications&&!offlineRunning&&['Faillite','Première fortune','Diplôme','Recherche terminée','Rachat finalisé','Sanction','Incident logistique'].some(k=>title.startsWith(k))){
  notice(title+' · '+detail,tone);
 }
}
function give(amount){
 amount=Math.max(0,round(Math.min(amount,LIMIT-s.cash)));
 s.cash=round(s.cash+amount);s.stats.earned=Math.min(LIMIT,s.stats.earned+amount);
}
function spend(amount){
 amount=round(amount);
 if(!Number.isFinite(amount)||amount<0||amount>s.cash) return false;
 s.cash=round(s.cash-amount);s.stats.spent=Math.min(LIMIT,s.stats.spent+amount);return true;
}
function requireCash(amount){
 if(!spend(amount)) throw Error('Fonds insuffisants. Coût de l’opération '+compact(amount)+'.');
 journal('Débit',-round(amount),tab);
}
function transferIn(amount){s.cash=round(Math.min(LIMIT,s.cash+amount));}
function positive(value,max=LIMIT){
 if(!Number.isFinite(value)||value<=0||value>max)throw Error('Saisis une quantité valide.');
 return value;
}
const maxTeam=b=>Math.min(25,b.level+2);
let reputationLux=0;
const reputation=b=>clip(25+b.rep+(s.tech[3]?12:0)+reputationLux+b.office.marketing*3+(b.office.green?6:0)+((s.v4?.esg??60)-60)*.15+groupRepBonus(),0,100);
function refreshLuxury(){reputationLux=Math.min(30,sum(s.lux,(x,i)=>x?luxuries[i].reputation:0));}
const employeeCount=()=>sum(s.businesses,b=>b?b.staff.length:0);
const hasRole=(b,r)=>b.staff.some(e=>e.role===r);
const hasManager=()=>s.businesses.some(b=>b&&(hasRole(b,4)||hasRole(b,6)));
function businessFinance(b,i){
 const [name,base,sector]=companies[i], ev=activeEvent(), o=b.office, c=place(o.country);
 const unit=base/2300*investmentYield(base), efficiency=1+sum(b.staff,e=>roles[e.role].efficiency*staffEfficiency(e));
 let tech=1+(s.tech[3]?.08:0)+(sector===3?(s.tech[1]?.16:0)+(s.tech[6]?.25:0):0)
  +(sector===2&&s.tech[2]?.20:0)+(sector===6&&s.tech[7]?.25:0);
 const shock=ev&&(ev[2]===-1||ev[2]===sector)?ev[3]:1;
 const linked=supplyLink(b,i);
 const disrupt=activeDisruption();
 const blockedSupply=disrupt&&(regionOfCountry(o.country)===disrupt.region||(o.exportTo>=0&&regionOfCountry(o.exportTo)===disrupt.region));
 const demand=clip(rivalDemandFactor(sector)*(1+(shock-1)*modes().shock)*c.demand*(1+c.growth)*Math.pow(o.price,-(1.04+(i%5)*.14)),.35,2);
 const exportBoost=o.exportTo>=0?(.94+place(o.exportTo).demand*.24+(s.partner>=0&&!s.rivals[s.partner].failed?.055:0))*(blockedSupply?.78:1):1;
 const capacity=(1+o.production*.08+o.branches*.11+o.product*.035)*(blockedSupply?.86:1);
 const supply=industrial(i)?linked?1.08:1-(s.macroData.materials-1)*.31:1;
 const esgBoost=1+((s.v4?.esg??60)-60)*.0015;
 const revenue=unit*2.8*b.level**1.15*efficiency*tech*macro()[1]*demand*o.price*(.85+reputation(b)/155)
  *capacity*exportBoost*supply*techOutput[sector]*aiSectorBoost(sector)*modes().margin*(s.prestigeTech?1.05:1)*(1+.04*s.prestige)*dynJalonBoost()*dynThemeBoost(sector,b)*evtBoost()*qdBoost()*(typeof bxBoost==='function'?bxBoost():1)*(typeof synBoost==='function'?synBoost(sector):1)*elanBoost()*esgBoost;
 const payroll=sum(b.staff,e=>unit*roles[e.role].pay*(1+(e.premium?.22:0)+Math.min(e.xp,1000)/8500)*workerRate(e))*c.wage;
 const fixed=unit*1.15*b.level**1.1*(ev?ev[5]:1)*(s.tech[0]?.88:1)*(.76+.24*c.energy*(typeof nrgCut==='function'?nrgCut():1))
  *(s.tech[4]?(sector===6?.75:.95):1)*(s.tech[5]&&sector===5?.78:1)*(hasRole(b,5)?.84:1)
  *(1+branchFee(b)+o.production*.019+o.marketing*.009+(o.exportTo>=0?.045:0))*(o.efficient?.94:1)*(o.green?.95:1)
  *(industrial(i)?(linked?.86:1+(s.macroData.materials-1)*.62):1)*techCosts[sector];
 const tax=Math.max(0,revenue-fixed-payroll)*effectiveTax(c);
 return {revenue,payroll,fixed,tax,net:revenue-payroll-fixed-tax,efficiency,risk:clip((b.stress/90)+(revenue<fixed+payroll?.19:.015)+(1-macro()[1])*.22,0,1),
  capacity,clients:Math.max(1,Math.round(revenue/(o.price*(2+base**.22)))),share:Math.min(.78,revenue/(revenue+base/90+200)),blockedSupply};
}

const upgradePrice=(b,i)=>round(companies[i].price*(.55+.42*b.level)*1.24**(b.level-1));
const acquisitionPrice=i=>round(companies[i].price*(s.event===8&&activeEvent()?.82:1));
const businessValue=(b,i)=>b?round(companies[i].price*(.77+(b.level-1)*.69)*(.85+reputation(b)/330)*macro()[3]*Math.max(.35,1-b.stress/140)):0;
const businessProceeds=(b,i)=>round(Math.min(businessValue(b,i)*.89,b.level===1?b.office.cost*.95:LIMIT));
const estateValue=(p,i)=>round(properties[i][1]*(1+p.level*.19)*macro()[3]*(activeEvent()?.[6]||1)*p.factor*(place(p.country).demand*.65+.35)*(p.ready>s.t?.76:1));
function estateFinance(p,i){
 const value=properties[i][1], c=place(p.country), occupied=p.lease&&p.empty<=0&&p.ready<=s.t;
 const raw=occupied?value/5700*(1+p.level*.21)*c.demand*(.85+p.tenant*.0015)*(p.manager?1.045:1)*(typeof synRent==='function'?synRent():1):0;
 const tax=Math.max(0,raw)*effectiveTax(c)*.51;
 return {rent:raw-tax,fee:value/25200*(activeEvent()?.[5]||1)*(1+p.level*.04+(p.manager?.21:0)+(p.insured?.14:0)),tax};
}
const positionValue=(p,i)=>(p.qty+p.stake)*s.market[i].price;
const totalDebt=()=>sum(s.debt,d=>d.balance)+s.taxDue+sum(s.businesses,b=>b?.office.loan||0);
function worth(){
 ensureV4();
 const resaleVal=sum(s.v4.resaleStock,item=>item.buyPrice);
 const rentalVal=sum(s.v4.rentalAssets,(lvl,i)=>lvl*rentalAssetCatalog[i][1]*.72);
 return round(addWorth(s.cash+s.saving+(s.v4.livretA||0)+resaleVal+rentalVal+professionalFunds()+lockedFunds()+(s.fixedSaving?.amount||0)-s.publicShare+sum(s.businesses,businessValue)+sum(s.estates,(p,i)=>p?estateValue(p,i):0)
  +sum(s.hold,positionValue)+sum(s.lux,(owned,i)=>owned?luxValue(i):0)+rigCostValue())-totalDebt());
}
const rigCost=()=>round(3500*1.64**s.rig);
const rigCostValue=()=>s.rig?round(3500*(1.64**s.rig-1)/.64*.42):0;
const miningFee=()=>s.rig*.56*minePower()*s.macroData.energy*place(s.profile.country).energy*(s.tech[5]?.63:1)*(typeof nrgCut==='function'?nrgCut():1);
function operating(){
 let revenue=sideHustleIncome(),expense=0,tax=0;
 s.businesses.forEach((b,i)=>{if(b){const f=businessFinance(b,i);revenue+=f.revenue;expense+=f.payroll+f.fixed+f.tax;tax+=f.tax;}});
 s.estates.forEach((p,i)=>{if(p){const f=estateFinance(p,i);revenue+=f.rent;expense+=f.fee;tax+=f.tax;}});
 return {revenue,tax,expense:expense+miningFee(),net:revenue-expense-miningFee()};
}
const wealthLevels=[
 ['Maître de l’économie mondiale',1e12],['Billionnaire',1e12],['Multimilliardaire',1e10],['Milliardaire',1e9],
 ['Multimillionnaire',1e7],['Millionnaire',1e6],['Investisseur',10000],['Entrepreneur',240],['Travailleur',1],['Sans emploi',0]
];
const rivalValue=r=>Math.max(0,r.cash+r.biz+r.estate+r.equity-r.debt);
const ranking=()=>[...s.rivals.map((r,i)=>({name:rivalName(i),value:rivalValue(r),i})),{name:s.profile.name||'Vous',value:worth(),i:-1}].sort((a,b)=>b.value-a.value||a.i-b.i);
function level(){
 const w=worth();return wealthLevels.find(([name,limit],i)=>i===9||
  (i===0?w>=limit&&ranking()[0].i===-1:i===6?w>=limit||s.hold.some(p=>p.qty+p.stake>0)||s.estates.some(Boolean):
   i===7?s.businesses.some(Boolean):i===8?s.stats.jobs>0:w>=limit))[0];
}
const firstNames='Ariane|Malik|Sofia|Noé|Leïla|Raphaël|Yuna|Élias|Maya|Nils|Clara'.split('|');
const lastNames='Delcourt|Varenne|Nakamori|Valois|Santos|Merlier|Darzi|Iverson|Costa'.split('|');
const rivalName=i=>firstNames[i%11]+' '+lastNames[Math.floor(i/11)%lastNames.length]+(i>=99?' '+['II','III'][Math.floor(i/99)-1]:'');
