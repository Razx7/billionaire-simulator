/* === V4 & V4.5 STATE HELPERS === */
function defaultV4(){
 return {
  esg:60,
  lobby:{},
  disruption:{region:-1,until:0,label:''},
  widgets:{chart:true,empire:true,market:true,logistics:true},
  resaleStock:[],
  digitalAssets:digitalAssetCatalog.map(()=>0),
  personalProjects:personalProjectCatalog.map(()=>0),
  rentalAssets:rentalAssetCatalog.map(()=>0),
  livretA:0,
  dca:{active:false,asset:listedCount,amount:50}
 };
}
function ensureV4(){
 if(!s.v4||typeof s.v4!=='object')s.v4=defaultV4();
 if(typeof s.v4.esg!=='number')s.v4.esg=60;
 if(!s.v4.lobby||typeof s.v4.lobby!=='object')s.v4.lobby={};
 if(!s.v4.disruption)s.v4.disruption={region:-1,until:0,label:''};
 if(!s.v4.widgets)s.v4.widgets={chart:true,empire:true,market:true,logistics:true};
 if(!Array.isArray(s.v4.resaleStock))s.v4.resaleStock=[];
 if(!Array.isArray(s.v4.digitalAssets)||s.v4.digitalAssets.length!==digitalAssetCatalog.length)s.v4.digitalAssets=digitalAssetCatalog.map(()=>0);
 if(!Array.isArray(s.v4.personalProjects)||s.v4.personalProjects.length!==personalProjectCatalog.length)s.v4.personalProjects=personalProjectCatalog.map(()=>0);
 if(!Array.isArray(s.v4.rentalAssets)||s.v4.rentalAssets.length!==rentalAssetCatalog.length)s.v4.rentalAssets=rentalAssetCatalog.map(()=>0);
 if(typeof s.v4.livretA!=='number')s.v4.livretA=0;
 if(!s.v4.dca||typeof s.v4.dca!=='object')s.v4.dca={active:false,asset:listedCount,amount:50};
 ensureExt();
 ensureX2();
 ensureX3();
 ensureX4();
 ensureX5();
 ensureX6();
 if(typeof s.sound!=='boolean')s.sound=true;
 if(!VALID_THEMES.includes(s.theme))s.theme='original';
}
const activeDisruption=()=>s.v4?.disruption?.until>s.t?s.v4.disruption:null;
function computeESG(){
 const owned=s.businesses.map((b,i)=>[b,i]).filter(([b])=>!!b);
 if(!owned.length)return 62;
 let score=55+(s.tech[5]?14:0);
 for(const [b,i] of owned){
  const sector=companies[i].sector;
  if(b.office.green)score+=6;
  if(sector===5&&!b.office.green)score-=4;
  if(sector===2&&!b.office.green)score-=2.5;
  if(b.staff.length&&sum(b.staff,e=>e.happy)/b.staff.length>75)score+=1.5;
 }
 return Math.round(clip(score,0,100));
}
function sideHustleIncome(){
 ensureV4();
 const da=sum(s.v4.digitalAssets,(lvl,i)=>lvl*digitalAssetCatalog[i][2]*(s.tech[3]?1.12:1));
 const pp=sum(s.v4.personalProjects,(lvl,i)=>lvl*personalProjectCatalog[i][2]*(s.tech[1]?1.15:1));
 const rentals=sum(s.v4.rentalAssets,(lvl,i)=>lvl*rentalAssetCatalog[i][2]);
 return (da+pp+rentals)*macro()[1]*(s.macroData?.confidence||1);
}

function newV2State(){
 return {profile:defaultProfile(),speed:1,motion:true,compactUI:false,notifications:true,sound:true,theme:'original',
  diplomas:diplomas.map(()=>false),training:null,skills:[0,0,0],contract:-1,queue:[],lab:[],orders:[],watch:[],candle:false,
  ledger:[],samples:[],holding:false,publicShare:0,divReserve:0,fixedSaving:null,luxSince:luxuries.map(()=>0),farms:0,
  coinName:'',prestige:0,legacyWorth:0,prestigeTech:false,tutorial:0,lifetimeJobs:0,periodClaims:{daily:-1,weekly:-1},
  periodBase:[[-1,0],[-1,0]],partner:-1,saveHistory:[],flows:{payroll:0,tax:0,production:0,repaid:0},
  macroData:{inflation:.018,rate:.004,unemployment:.065,energy:1,materials:1,confidence:1},
  v4:defaultV4()};
}
function migrate(data){
 if(data?.v!==1)return data;
 if(data.businesses?.length!==34||data.estates?.length!==9||data.market?.length!==37||data.hold?.length!==37
  ||data.tech?.length!==8||data.lux?.length!==9||data.rivals?.length!==99)throw Error('Sauvegarde V1 incomplète.');
 const base=fresh();
 const extend=(old,all)=>[...old,...all.slice(old.length)];
 const result={...base,...data,v:2};
 result.businesses=extend(data.businesses,base.businesses).map((b,i)=>b&&({...b,office:{...newOffice(0),cost:companies[i].price},staff:b.staff.map((e,j)=>makeEmployee(e.role,i,j,{...e,joined:Math.max(0,data.t-Math.floor(e.xp/2)*DAY)}))}));
 result.estates=extend(data.estates,base.estates).map(p=>p&&({...p,...newProperty(0)}));
 result.tech=extend(data.tech,base.tech);result.lux=extend(data.lux,base.lux);
 result.rivals=extend(data.rivals,base.rivals);result.lastRank=result.rivals.length+1;
 for(const key of ['market','hold']){
  result[key]=base[key].slice();
  data[key].forEach((item,i)=>{
   const index=i<32?i:stocks.length+i-32;
   result[key][index]={...base[key][index],...item};
  });
 }
 result.lifetimeJobs=data.stats.jobs;
 return result;
}
function makeEmployee(role,i,j,old={}){
 return {role,xp:0,happy:73,premium:false,name:firstNames[(i+j)%firstNames.length]+' '+lastNames[(i*3+j)%lastNames.length],
  skill:1,joined:old.joined??(typeof s!=='undefined'?s.t:0),raise:0,division:presets[role]||'Ressources humaines',...old};
}
const workerRate=e=>1+e.raise*.1+e.skill*.027;
const staffEfficiency=e=>(.55+e.happy/190+Math.min(e.xp,1000)/5000)*(1+(e.skill-1)*.08);
const place=country=>countries[country]??countries[0];
const luxValue=(i)=>luxuries[i].price*(luxuries[i].depreciates?Math.min(1.12,.58+Math.max(0,s.t-s.luxSince[i])/540000):.58);
const rivalProfile=i=>['Investisseur prudent','Spéculateur','Industriel','Entrepreneur technologique','Magnat immobilier','Financier offensif'][i%6];
const rivalRisk=i=>[.55,1.55,.9,1.18,.77,1.4][i%6];
const freeCompany=i=>[i,i+companyCatalog.length,i+2*companyCatalog.length,i+3*companyCatalog.length].find(k=>!s.businesses[k]);
const freeEstate=i=>[i,i+estateCatalog.length,i+2*estateCatalog.length,i+3*estateCatalog.length].find(k=>!s.estates[k]);
const companyCost=(i,c=s.profile.country)=>round(acquisitionPrice(i)*(place(c).wage*.45+.55)*(1-s.skills[2]*.02));
const propertyCost=(i,c=s.profile.country)=>round(estatePrice(i)*(place(c).demand*.65+.35));
const totalOffices=()=>s.businesses.reduce((k,b)=>k+(b?.office.branches||0),0);
const stakeValue=()=>sum(s.hold,positionValue);
const lockedFunds=()=>sum(s.orders,o=>o.reserve);
const professionalFunds=()=>sum(s.businesses,b=>b?.office.capital||0);
const industrial=(i)=>[2,5,6].includes(companies[i].sector);
function stage(i){
 const name=companies[i].name;
 if(name.includes('lithium')||name==='Raffinerie de métaux'||name.includes('Maraîchage')||name.includes('Ferme'))return 0;
 if(name.includes('batteries')||name.includes('semi-conducteurs')||name==='Électronique embarquée'||name==='Fonderie')return 1;
 if(companies[i].sector===2||companies[i].sector===5)return 2;
 return 3;
}
function supplyLink(b,i){
 const j=b.office.supplier, other=s.businesses[j];
 return !!other&&j!==i&&stage(j)<stage(i)&&other.office.inventory>=1;
}
const techOutput=Array(8).fill(1),techCosts=Array(8).fill(1);
let techCache=null,techCount=-1;
function technologyBonuses(){
 if(techCache===s.tech&&techCount===s.tech.filter(Boolean).length)return;
 techCache=s.tech;techCount=s.tech.filter(Boolean).length;
 techOutput.fill(1);techCosts.fill(1);
 for(let i=8;i<techs.length;i++){
  if(!s.tech[i])continue;
  const [, , , , ,sector,reduction]=techs[i];
  if(reduction)techCosts[sector]*=.988;else techOutput[sector]*=1.017;
 }
}
function journal(kind,amount,details){
 if(!amount)return;
 keep(s.ledger,[s.t,kind,amount,details],120);
}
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
function accountingSnapshot(){
 const f=operating();
 keep(s.samples,[s.t,worth(),f.revenue,f.expense,totalDebt(),s.businesses.filter(Boolean).length],360);
}
function walletSnapshot(){
 return {cash:s.cash,net:worth(),rent:s.stats.rent,interest:s.stats.interest,expenses:s.stats.spent,
  debt:totalDebt(),research:s.tech.filter(Boolean).length,jobs:s.stats.jobs,market:stakeValue(),...s.flows};
}
function offlineDelta(before,elapsed){
 const after=walletSnapshot(), signed=n=>(n>0?'+':'')+compact(n);
 return {elapsed,cash:signed(after.cash-before.cash),net:signed(after.net-before.net),rent:signed(after.rent-before.rent),
  interest:signed(after.interest-before.interest),expenses:signed(after.expenses-before.expenses),debt:signed(after.debt-before.debt),
  research:after.research-before.research,jobs:after.jobs-before.jobs,market:signed(after.market-before.market),
  payroll:signed(after.payroll-before.payroll),tax:signed(after.tax-before.tax),repaid:signed(after.repaid-before.repaid),production:after.production-before.production};
}
const luxMaintenance=()=>sum(s.lux,(has,i)=>has?luxuries[i].price*.000035:0);
function validateExtras(data,{ensure,numeric,integer,bool,obj,list}){
 const str=(x,max)=>ensure(typeof x==='string'&&x.length<=max);
 const country=i=>integer(i,0,countries.length-1);
 const arr=(a,n)=>ensure(Array.isArray(a)&&a.length<=n);
 const p=data.profile;obj(p);str(p.name,32);str(p.group,45);ensure(['◆','✦','△','◈','⬡','●'].includes(p.logo));
 country(p.country);ensure(Object.hasOwn(difficulty,p.mode));ensure([.5,1,2,4].includes(data.speed));
 for(const key of ['motion','compactUI','notifications','candle','holding','prestigeTech'])bool(data[key]);
 list(data.diplomas,diplomas.length);data.diplomas.forEach(bool);
 list(data.skills,3);data.skills.forEach(k=>integer(k,0,5));
 integer(data.contract,-1,jobs.length-1);integer(data.tutorial,0,5);integer(data.farms,0,12);integer(data.prestige,0,12);
 integer(data.partner,-1,199);str(data.coinName,26);
 for(const key of ['publicShare','divReserve','legacyWorth','lifetimeJobs'])numeric(data[key],0,1e18);
 if(data.training!==null){obj(data.training);integer(data.training.i,0,diplomas.length-1);integer(data.training.end,data.t+1,data.t+1000);}
 if(data.fixedSaving!==null){obj(data.fixedSaving);numeric(data.fixedSaving.amount,50,1e9);numeric(data.fixedSaving.yield,.001,.03);integer(data.fixedSaving.end,0,data.t+600);}
 arr(data.lab,4);const labs=new Set();data.lab.forEach(r=>{obj(r);integer(r.i,0,techs.length-1);ensure(!data.tech[r.i]&&!labs.has(r.i));labs.add(r.i);integer(r.end,data.t+1,data.t+1800);});
 arr(data.watch,assets.length);data.watch.forEach(i=>integer(i,0,assets.length-1));ensure(new Set(data.watch).size===data.watch.length);
 arr(data.orders,32);const units=new Map();
 data.orders.forEach(o=>{
  obj(o);integer(o.i,0,assets.length-1);ensure(['limitBuy','stop','take'].includes(o.kind));
  numeric(o.qty,.000001,Math.min(1e10,assets[o.i].supply));numeric(o.target,assets[o.i].base*.008,assets[o.i].base*500);
  if(!assets[o.i].crypto)integer(o.qty,1,assets[o.i].supply);numeric(o.reserve,0,LIMIT);
  if(o.kind==='limitBuy')ensure(o.reserve===round(o.qty*o.target*(1+tradeFee(o.i))));
  else{ensure(o.reserve===0);units.set(o.i,(units.get(o.i)||0)+o.qty);}
 });
 for(const [i,qty] of units)ensure(qty<=data.hold[i].qty+1e-9);
 arr(data.ledger,120);data.ledger.forEach(r=>{list(r,4);integer(r[0],0,data.t);str(r[1],70);numeric(r[2],-1e18,1e18);str(r[3],160);});
 arr(data.samples,360);data.samples.forEach(r=>{list(r,6);integer(r[0],0,data.t);numeric(r[1],-1e18,1e18);r.slice(2).forEach(x=>numeric(x,0,1e18));});
 list(data.luxSince,luxuries.length);data.luxSince.forEach(n=>integer(n,0,data.t));
 obj(data.periodClaims);integer(data.periodClaims.daily,-1,1e9);integer(data.periodClaims.weekly,-1,1e9);
 list(data.periodBase,2);data.periodBase.forEach(a=>{list(a,2);integer(a[0],-1,1e9);numeric(a[1]);});
 obj(data.flows);for(const k of ['payroll','tax','production','repaid'])numeric(data.flows[k]);
 arr(data.saveHistory,12);data.saveHistory.forEach(row=>{list(row,2);integer(row[0],0,1e12);integer(row[1],0,Date.now()+60000);});
 obj(data.macroData);for(const key of ['rate','unemployment','energy','materials','confidence'])numeric(data.macroData[key],0,3);
 numeric(data.macroData.inflation,-.02,.1);
 data.businesses.forEach((b,i)=>{
  if(!b)return;
  const o=b.office;obj(o);country(o.country);str(o.name,45);numeric(o.price,.65,1.55);
  for(const k of ['capital','cost','loan'])numeric(o[k]);
  integer(o.supplier,-1,companies.length-1);integer(o.exportTo,-1,countries.length-1);integer(o.inventory,0,6000);
  integer(o.production,0,8);integer(o.marketing,0,6);integer(o.product,0,8);integer(o.branches,0,12);
  ensure(presets.includes(o.division));bool(o.efficient);bool(o.autoHR);
  if(o.hrTarget!==undefined){integer(o.hrTarget,0,25);integer(o.hrRole,0,6);integer(o.hrAuto,0,1);integer(o.hrTrain,0,1);numeric(o.hrNext,0,1e12);integer(o.hrHired,0,1e7);integer(o.hrTrained,0,1e7);}
  if(o.green!==undefined)bool(o.green);
  b.staff.forEach(e=>{str(e.name,80);integer(e.skill,1,5);integer(e.joined,0,data.t);integer(e.raise,0,5);ensure(presets.includes(e.division));});
 });
 data.estates.forEach(p=>{if(p){country(p.country);bool(p.insured);bool(p.manager);integer(p.ready,0,data.t+1500);numeric(p.tenant,0,100);}});
 data.debt.forEach(d=>{if(d.variable!==undefined)bool(d.variable);});
 data.market.forEach(m=>{
  numeric(m.tradeVolume,0,1e13);arr(m.candles,100);
  m.candles.forEach(c=>{list(c,5);c.forEach(n=>numeric(n,0,1e15));ensure(c[1]>=Math.max(c[0],c[3])&&c[2]<=Math.min(c[0],c[3]));});
 });
}
const permitTiers=[
 [2500,0],[12000,3600],[85000,10800],[790000,21600],[6700000,50400],[65000000,104400],[510000000,183600],[Infinity,266400]
];
function permitSeconds(price){
 const tier=permitTiers.find(([limit])=>price<=limit);
 const scale={normal:1,relax:.48,expert:1.12,hardcore:1.22,sandbox:0}[s.profile.mode];
 return Math.round(tier[1]*scale/(1+s.prestige*.065));
}
function permitLabel(price){
 const remaining=Math.max(0,permitSeconds(price)-s.t);
 const units=remaining>=3600?Math.ceil(remaining/3600)+' h':Math.ceil(remaining/60)+' min';
 return remaining?'Licence commerciale dans '+units:'Licence accessible';
}
function allowExpansion(price){
 if(s.t<permitSeconds(price))throw Error(permitLabel(price)+'.');
}
const investmentYield=price=>1/(1+Math.max(0,Math.log10(price/4500))**2*.37);

const recordFlow=(type,amount)=>{s.flows[type]=Math.min(LIMIT,s.flows[type]+amount);};
function encodeSave(data){
 const text=JSON.stringify(data);
 if(text.length<65000)return text;
 const bytes=new TextEncoder().encode(text), nextByPair=new Map(), parts=[];
 let prefix=bytes[0], next=256, codes=[];
 function push(code){
  codes.push(code+32);
  if(codes.length===4096){parts.push(String.fromCharCode(...codes));codes=[];}
 }
 for(let i=1;i<bytes.length;i++){
  const current=bytes[i], key=prefix*256+current, found=nextByPair.get(key);
  if(found!==undefined)prefix=found;
  else{
   push(prefix);
   if(next<30000)nextByPair.set(key,next++);
   prefix=current;
  }
 }
 push(prefix);if(codes.length)parts.push(String.fromCharCode(...codes));
 const encoded='BS2Z:'+parts.join('');
 return encoded.length<text.length?encoded:text;
}
function decodeSave(raw){
 if(!raw.startsWith('BS2Z:'))return JSON.parse(raw);
 if(raw.length<6||raw.length>4200000)throw Error('Taille de sauvegarde invalide.');
 const prefix=new Uint16Array(30000), suffix=new Uint8Array(30000), stack=new Uint8Array(30000);
 const result=new Uint8Array(6200000);
 let next=256, count=0, old=-1;
 for(let i=5;i<raw.length;i++){
  const code=raw.charCodeAt(i)-32;
  if(code<0||code>next||code>=30000||(code===next&&old<0))throw Error('Sauvegarde compressée illisible.');
  let cursor=code===next?old:code, depth=0;
  while(cursor>=256){stack[depth++]=suffix[cursor];cursor=prefix[cursor];}
  const first=cursor, size=depth+1+(code===next?1:0);
  if(count+size>result.length)throw Error('Sauvegarde décompressée trop volumineuse.');
  result[count++]=first;
  while(depth)result[count++]=stack[--depth];
  if(code===next)result[count++]=first;
  if(old>=0&&next<30000){prefix[next]=old;suffix[next++]=first;}
  old=code;
 }
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result.subarray(0,count)));
}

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
  *capacity*exportBoost*supply*techOutput[sector]*aiSectorBoost(sector)*modes().margin*(s.prestigeTech?1.05:1)*esgBoost;
 const payroll=sum(b.staff,e=>unit*roles[e.role].pay*(1+(e.premium?.22:0)+Math.min(e.xp,1000)/8500)*workerRate(e))*c.wage;
 const fixed=unit*1.15*b.level**1.1*(ev?ev[5]:1)*(s.tech[0]?.88:1)*(.76+.24*c.energy)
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
 const raw=occupied?value/5700*(1+p.level*.21)*c.demand*(.85+p.tenant*.0015)*(p.manager?1.045:1):0;
 const tax=Math.max(0,raw)*effectiveTax(c)*.51;
 return {rent:raw-tax,fee:value/25200*(activeEvent()?.[5]||1)*(1+p.level*.04+(p.manager?.21:0)+(p.insured?.14:0)),tax};
}
const positionValue=(p,i)=>(p.qty+p.stake)*s.market[i].price;
const totalDebt=()=>sum(s.debt,d=>d.balance)+s.taxDue+sum(s.businesses,b=>b?.office.loan||0);
function worth(){
 ensureV4();
 const resaleVal=sum(s.v4.resaleStock,item=>item.buyPrice);
 const rentalVal=sum(s.v4.rentalAssets,(lvl,i)=>lvl*rentalAssetCatalog[i][1]*.72);
 return round(s.cash+s.saving+(s.v4.livretA||0)+resaleVal+rentalVal+professionalFunds()+lockedFunds()+(s.fixedSaving?.amount||0)-s.publicShare+sum(s.businesses,businessValue)+sum(s.estates,(p,i)=>p?estateValue(p,i):0)
  +sum(s.hold,positionValue)+sum(s.lux,(owned,i)=>owned?luxValue(i):0)+rigCostValue()+extWorth()+x2Worth()+x3Worth()+x5Worth()-totalDebt());
}
const rigCost=()=>round(3500*1.64**s.rig);
const rigCostValue=()=>s.rig?round(3500*(1.64**s.rig-1)/.64*.42):0;
const miningFee=()=>s.rig*.56*minePower()*s.macroData.energy*place(s.profile.country).energy*(s.tech[5]?.63:1);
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
function rivalStep(marketMove){
 const leader=s.rivals.reduce((best,r)=>rivalValue(r)>rivalValue(best)?r:best,s.rivals[0]);
 s.rivals.forEach((r,i)=>{
  if(r.failed){
   if(rng()<.035){Object.assign(r,{cash:600+i*110,biz:0,estate:0,equity:0,debt:0,owned:0,failed:false});}
   return;
  }
  r.equity=clip(r.equity*(1+marketMove*(.8+(i%6)*.11)),0,LIMIT);
  r.estate=clip(r.estate*(1+macro()[2]*.15),0,LIMIT);
  r.biz=clip(r.biz*(1+(macro()[1]-1)*.013),0,LIMIT);
  const cashFlow=(r.biz*.0013+r.estate*.0005)*macro()[1]-r.debt*.0035-(i%7===0&&s.cycle===3?r.biz*.017:0);
  r.cash=clip(r.cash+cashFlow,0,LIMIT);
  if(cashFlow<0&&r.cash===0)r.debt=Math.min(LIMIT,r.debt-cashFlow);
  if(r.debt>0&&r.cash>r.debt*.11){const pay=r.debt*.017;r.debt-=pay;r.cash-=pay;}
  const decision=rng(), risk=rivalRisk(i), budget=r.cash*(.022+i%5*.014)*risk;
  if(budget>=100&&decision<.4){
   r.cash-=budget;
   if(decision<([.11,.055,.25,.21,.09,.11][i%6])){r.biz+=budget*.94;r.owned++;}
   else if(decision<([.29,.35,.31,.33,.15,.34][i%6])){r.equity+=budget*.997;}
   else{r.estate+=budget*.95;}
  }
  if(s.cycle===3&&i%7===0&&rng()<.024)r.debt=Math.min(LIMIT,r.debt+r.biz*.9);
  if(r.debt>r.cash+r.biz+r.estate+r.equity||(!r.cash&&r.debt>r.biz*.8)){
   if(rivalValue(r)>1e6||i>=84)log('Liquidation de '+rivalName(i),'Des actifs sont remis en vente sur le marché.','info');
   Object.assign(r,{cash:0,biz:0,equity:0,estate:0,debt:0,owned:0,failed:true});
  }
 });
 if(s.t%900===0){const k=Math.floor(rng()*s.rivals.length),r=s.rivals[k];if(!r.failed&&r.cash>1000){r.biz+=r.cash*.008;r.cash*=.992;log('Innovation concurrente',rivalName(k)+' a financé un projet d’innovation.','info');}}
 if(!leader.failed&&leader.cash>1000&&rng()<.3){
  const target=s.rivals.find(r=>r!==leader&&!r.failed&&r.biz>0&&rivalValue(r)>leader.cash*.002&&rivalValue(r)<leader.cash*.045);
  if(target){
   const cost=rivalValue(target)*1.18+target.debt;
   if(cost<leader.cash){
    leader.cash-=cost;leader.biz+=target.biz;leader.estate+=target.estate;leader.equity+=target.equity;leader.cash+=target.cash;leader.owned+=target.owned;
    Object.assign(target,{cash:0,biz:0,estate:0,equity:0,debt:0,owned:0,failed:true});
    log('Rachat d’un groupe concurrent','Le leader du marché a absorbé '+rivalName(s.rivals.indexOf(target))+'.','info');
   }
  }
 }
}
function applyOperating(){
 let balance=sideHustleIncome(), rentIncome=0, grossRevenue=balance, grossCost=0;
 s.businesses.forEach((b,i)=>{
  if(!b)return;
  const f=businessFinance(b,i);
  balance+=f.net;recordFlow('payroll',f.payroll);recordFlow('tax',f.tax);grossRevenue+=f.revenue;grossCost+=f.payroll+f.fixed+f.tax;
  const extra=franchiseRoyalty(b,i,f)+saasIncome(b,i,f);balance+=extra;grossRevenue+=extra;
  b.stress=clip(b.stress+(f.net<0?1.1:-.28)+(b.staff.some(e=>e.happy<24)?.3:0)+frCount(i)*.12,0,100);
  if(b.saas)updateSubs(b);
  if(b.stress>=90){
   const net=round(b.office.capital-b.office.loan);if(net>=0)transferIn(net);else s.taxDue=round(Math.min(LIMIT,s.taxDue-net));
   log('Faillite d’une entreprise',businessName(b,i)+' est liquidée après des pertes prolongées.','bad');s.businesses[i]=null;s.defaults++;return;
  }
  if(s.t%DAY===0){
   const o=b.office;
   if(industrial(i)||stage(i)<=1){const produced=Math.min(5000-o.inventory,Math.max(1,Math.round(f.capacity*b.level/s.macroData.materials)));o.inventory+=produced;recordFlow('production',produced);}
   if(supplyLink(b,i))s.businesses[o.supplier].office.inventory-=1;
   b.rep=clip(b.rep+(f.net>0?.38:-2),-25,75);
   b.staff.forEach(e=>{
    if(activeEvent()===events[6])e.happy=Math.max(0,e.happy-4);
    e.xp=Math.min(1000,e.xp+2);
    e.happy=clip(e.happy+(e.premium?2.6:-.9)+(hasRole(b,4)?.62:0)+(f.net<0?-2:0),0,100);
   });
   const leavers=b.staff.filter(e=>e.happy<10&&rng()<.35);
   if(leavers.length){const destination=s.rivals.findIndex(r=>!r.failed&&r.cash>1000);if(destination>=0)s.rivals[destination].biz+=companies[i].price*.018*leavers.length;b.staff=b.staff.filter(e=>!leavers.includes(e));log('Départs de salariés',companies[i].name+' a perdu '+leavers.length+' salarié(s)'+(destination>=0?', dont le départ profite à '+rivalName(destination)+'.':'.'),'bad');}
   if(b.automation&&hasRole(b,6)&&b.level<20&&b.stress<16){
    const price=upgradePrice(b,i);
    if(s.t>=permitSeconds(price)&&s.cash>=price*4&&f.net>0&&spend(price))b.level++;
   }
  }
 });
 s.estates.forEach((p,i)=>{
  if(!p)return;
  const f=estateFinance(p,i);balance+=f.rent-f.fee;recordFlow('tax',f.tax);rentIncome+=f.rent;grossRevenue+=f.rent;grossCost+=f.fee;
  if(p.empty>0)p.empty--;
  if(s.t%DAY===0){
   p.factor=clip(p.factor*(1+.00024+macro()[2]*.08+place(p.country).growth*.018),.48,4);
   if(p.empty>0&&p.manager)p.empty=Math.max(0,p.empty-10);
   p.tenant=p.empty>0?0:clip(p.tenant+(p.manager?3:1)-(activeEvent()===events[1]?5:0),0,100);
   if(p.lease&&p.insured&&p.empty>0){
    const compensation=properties[i][1]/63000;
    balance+=compensation;grossRevenue+=compensation;
   }
   if(p.lease&&p.ready<=s.t&&p.empty===0&&rng()<clip(.105-p.level*.022+(1-macro()[1])*.28-(p.manager?.035:0),.015,.25)){
    p.empty=30+Math.floor(rng()*60);
    log('Vacance locative',properties[i][0]+' est vacant pour '+p.empty+' secondes.','info');
   }
  }
 });
 s.stats.rent=Math.min(LIMIT,s.stats.rent+rentIncome);
 const fee=miningFee();
 const mt=mineTarget();
 if(s.rig&&s.market[mt].alert===0&&s.cash+balance>=fee){
  balance-=fee;grossCost+=fee;
  const mined=s.rig*.014*minePower()/(miningDifficulty()*coinHash(mt))*(s.tech[5]?1.2:1);
  s.hold[mt].qty=Math.min(1e10,s.hold[mt].qty+mined);
  s.mined=Math.min(LIMIT,s.mined+mined);
 }
 const internal=round(Math.min(grossRevenue,grossCost));
 s.stats.earned=Math.min(LIMIT,s.stats.earned+internal);
 s.stats.spent=Math.min(LIMIT,s.stats.spent+internal);
 if(balance>=0)give(balance);
 else{
  const due=round(-balance), paid=Math.min(s.cash,due);
  spend(paid);s.taxDue=round(Math.min(LIMIT,s.taxDue+due-paid));
  if(paid<due)s.businesses.forEach(b=>{if(b)b.stress=Math.min(100,b.stress+.52);});
 }
}
const loanPayment=d=>round(Math.min(d.balance,d.original/d.term)+d.balance*d.rate);
function bankStep(){
 ensureV4();
 const interest=round(Math.min(LIMIT-s.saving,s.saving*.00024/(1+s.saving/2e8)));
 s.saving=round(s.saving+interest);s.stats.interest=Math.min(LIMIT,s.stats.interest+interest);

 /* V4.5: Livret Réglementé guaranteed interest (0.045% per bank day, capped at 22 950 €) */
 if(s.v4.livretA>0){
  const livretInt=round(Math.min(22950-s.v4.livretA,s.v4.livretA*.00045));
  if(livretInt>0){
   s.v4.livretA=round(s.v4.livretA+livretInt);
   s.stats.interest=Math.min(LIMIT,s.stats.interest+livretInt);
  }
 }

 for(const d of s.debt){
  if(d.balance<=0||s.t<d.due)continue;
  if(d.variable)d.rate=s.macroData.rate+.0019;
  const payment=loanPayment(d), interest=round(d.balance*d.rate);
  if(spend(payment)){
   d.balance=round(Math.max(0,d.balance-(payment-interest)));recordFlow('repaid',Math.max(0,payment-interest));d.missed=0;
   journal('Échéance bancaire',-payment,d.collateral>=0?properties[d.collateral][0]:'Crédit personnel');
   s.credit=Math.min(900,s.credit+8);
  }else{
   d.balance=round(Math.min(LIMIT,d.balance+interest+payment*.065));d.missed++;
   s.credit=Math.max(300,s.credit-32);
   if(d.missed===3)log('Échéances impayées','La banque prépare une saisie après trois retards consécutifs.','bad');
  }
  d.due+=DAY;
  if(d.missed>=4){
   s.defaults++;const collateral=d.collateral;
   if(collateral>=0&&s.estates[collateral]){
    d.balance=round(Math.max(0,d.balance-estateValue(s.estates[collateral],collateral)*.68));s.estates[collateral]=null;
    log('Saisie immobilière',properties[collateral][0]+' est liquidé pour réduire le crédit.','bad');
   }else{
    const i=s.businesses.findIndex(Boolean);
    if(i>=0){const b=s.businesses[i], equity=round(businessValue(b,i)*.6+b.office.capital-b.office.loan);
     if(equity<0)s.taxDue=round(Math.min(LIMIT,s.taxDue-equity));
     d.balance=round(Math.max(0,d.balance-Math.max(0,equity)));s.businesses[i]=null;log('Saisie d’entreprise',businessName(b,i)+' est liquidée par la banque.','bad');}
    else if(s.saving){const taken=Math.min(d.balance,s.saving);s.saving=round(s.saving-taken);d.balance=round(d.balance-taken);}
   }
   d.missed=0;d.collateral=-1;
  }
 }
 s.debt=s.debt.filter(d=>d.balance>0);
}
const duration=j=>Math.max(3,Math.round(jobs[j].duration*(1-s.skills[0]*.07)));
function startJob(i){
 if(!Number.isInteger(i)||i<0||i>=jobs.length)throw Error('Cette mission n’existe pas.');
 const j=jobs[i];
 if(s.paused)throw Error('La simulation est en pause. Clique sur « Reprendre » avant de commencer une mission.');
 if(s.job)throw Error('Une mission est déjà en cours : termine-la avant d’en commencer une autre.');
 if(s.xp<j.xp)throw Error('Expérience insuffisante : il te faut '+j.xp+' missions terminées. Progression : '+s.xp+'/'+j.xp+'.');
 if(!licensed(i)){
  const diplomaIndex=j.diploma, diplomaName=diplomas[diplomaIndex]?.[0]||'le diplôme requis';
  throw Error('Diplôme requis : « '+diplomaName+' ». Termine la formation correspondante dans « Formations & diplômes ».');
 }
 if(s.cash<j.cost)throw Error('Fonds insuffisants : cette mission demande '+compact(j.cost)+' de mise de départ. Il te manque '+compact(j.cost-s.cash)+'.');
 requireCash(j.cost);s.autoJob=i;s.job={i,end:s.t+duration(i),duration:duration(i)};
 notice('Mission commencée · '+j.name+' · '+duration(i)+' s. Cette activité devient aussi la mission choisie pour l’automatisation.','good');
}
function step(offline=false){
 s.t++;
 advanceV2();
 if(s.t%420===0){
  s.cycle=(s.cycle+1)%cycles.length;
  log('Cycle économique · '+macro()[0],'La demande, les cours des marchés et les estimations immobilières évoluent.','info');
 }
 if(s.t%270===0){
  const next=Math.floor(rng()*events.length);
  s.event=(next===s.event?(next+1)%events.length:next);s.eventUntil=s.t+105;
  log(events[s.event][0],events[s.event][1]+' Effet pendant 105 secondes simulées.','info');
 }
 if(s.t%MARKET===0)riskPressure();
 if(s.job&&s.t>=s.job.end){
  const j=jobs[s.job.i];const payout=salary(s.job.i)+j.cost;give(payout);journal('Rémunération',payout,j.name);s.job=null;s.xp++;s.stats.jobs++;s.lifetimeJobs++;
  s.credit=Math.min(900,s.credit+(s.stats.jobs%4===0?3:0));
  if(!offline)sfx.play('cash');
 }
 if(s.auto&&!s.job&&(hasManager()||s.xp>=3)&&s.cash>=jobs[s.autoJob].cost&&s.xp>=jobs[s.autoJob].xp&&licensed(s.autoJob)){
  if(!offline||s.t%5===0)startJob(s.autoJob);
 }
 applyOperating();
 if(s.t%MARKET===0)marketStep();
 if(s.t%DAY===0){
  assets.forEach((d,i)=>{
   if(!projectAvailable(i))return;
   const p=s.hold[i], m=s.market[i];
   if(d.crypto){
    if(!m.alert)p.stake=Math.min(1e10,p.stake*(1+d.div*.56));
   }else{
    const dividend=round(p.qty*m.price*d.div*.44*macro()[1]);give(dividend);
    s.stats.dividends=Math.min(LIMIT,s.stats.dividends+dividend);
   }
  });
  bankStep();
  managementDay();
  extrasDay();
  extrasDay2();
  extrasDay3();
  extrasDay5();
  extrasDay6();
  accountingSnapshot();
  keep(s.history,[s.t,worth()],240);
  const net=worth();
  const rank=1+s.rivals.filter(r=>rivalValue(r)>net).length;
  if(rank===1&&s.lastRank!==1)log('Première fortune mondiale','Vous prenez la tête du classement.','good');
  s.lastRank=rank;
 }
 const goalLimit=s.t%DAY===0?goals.length:11;
 for(let i=0;i<goalLimit;i++){if(!s.marks.includes(i)&&goals[i][3]())s.marks.push(i);}
}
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
function validate(data){
 data=migrate(data);
 const ensure=(ok)=>{if(!ok)throw Error('Sauvegarde invalide ou incompatible.');};
 const numeric=(n,min=0,max=LIMIT)=>ensure(typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max);
 const integer=(n,min,max)=>{numeric(n,min,max);ensure(Number.isInteger(n));};
 const bool=b=>ensure(typeof b==='boolean');
 const obj=x=>ensure(x!==null&&typeof x==='object'&&!Array.isArray(x));
 const list=(x,length)=>ensure(Array.isArray(x)&&x.length===length);
 obj(data);ensure(data.v===2);
 for(const key of ['cash','saving','taxDue','mined'])numeric(data[key]);
 integer(data.t,0,1e10);integer(data.stamp,0,Date.now()+60000);integer(data.seed,1,4294967295);integer(data.revision,0,1e12);bool(data.paused);
 integer(data.xp,0,1e9);bool(data.auto);integer(data.autoJob,0,jobs.length-1);
 integer(data.rig,0,28);integer(data.credit,300,900);integer(data.cycle,0,cycles.length-1);
 integer(data.event,-1,events.length-1);integer(data.eventUntil,0,1e10+105);integer(data.defaults,0,1e9);integer(data.lastRank,1,201);
 list(data.businesses,companies.length);
 data.businesses.forEach(b=>{
  if(b===null)return;obj(b);integer(b.level,1,20);numeric(b.rep,-25,75);numeric(b.stress,0,100);bool(b.automation);
  ensure(Array.isArray(b.staff)&&b.staff.length<=maxTeam(b));b.staff.forEach(e=>{
   obj(e);integer(e.role,0,roles.length-1);numeric(e.xp,0,1000);numeric(e.happy,0,100);bool(e.premium);
  });
 });
 list(data.estates,properties.length);
 data.estates.forEach(p=>{if(p===null)return;obj(p);integer(p.level,0,5);numeric(p.factor,.48,4);bool(p.lease);integer(p.empty,0,90);});
 list(data.tech,techs.length);data.tech.forEach(bool);list(data.lux,luxuries.length);data.lux.forEach(bool);
 list(data.market,assets.length);data.market.forEach((m,i)=>{
  obj(m);numeric(m.price,assets[i].base*.008,assets[i].base*500);numeric(m.fund,assets[i].base*.008,assets[i].base*240);
  numeric(m.pressure,-.018,.018);integer(m.alert,0,20);ensure(Array.isArray(m.history)&&m.history.length>0&&m.history.length<=100);
  m.history.forEach(n=>numeric(n,assets[i].base*.008,assets[i].base*500));
 });
 list(data.hold,assets.length);data.hold.forEach((p,i)=>{
  obj(p);numeric(p.qty,0,1e10);numeric(p.stake,0,i<stocks.length?0:1e10);numeric(p.basis);
  if(i<stocks.length)integer(p.qty,0,1e10);
 });
 list(data.rivals,200);data.rivals.forEach(r=>{
  obj(r);for(const key of ['cash','biz','estate','equity','debt'])numeric(r[key],0,1e17);
  integer(r.owned,0,1e9);bool(r.failed);
 });
 ensure(Array.isArray(data.debt)&&data.debt.length<=12);
 const collateral=new Set();
 data.debt.forEach(d=>{
  obj(d);numeric(d.original,.01);numeric(d.balance,.01);numeric(d.rate,0,.02);integer(d.term,1,60);integer(d.missed,0,3);
  integer(d.due,data.t+1,data.t+DAY);integer(d.collateral,-1,properties.length-1);
  if(d.collateral>=0){ensure(data.estates[d.collateral]&&!collateral.has(d.collateral));collateral.add(d.collateral);}
 });
 obj(data.stats);Object.keys(freshStats).forEach(k=>numeric(data.stats[k]));
 for(const set of [data.marks,data.claimed]){
  ensure(Array.isArray(set)&&set.length<=goals.length&&new Set(set).size===set.length);set.forEach(i=>integer(i,0,goals.length-1));
 }
 data.claimed.forEach(i=>ensure(data.marks.includes(i)));
 if(data.job!==null){obj(data.job);integer(data.job.i,0,jobs.length-1);integer(data.job.end,data.t+1,data.t+jobs[data.job.i].duration);}
 ensure(Array.isArray(data.history)&&data.history.length>0&&data.history.length<=240);
 data.history.forEach(point=>{list(point,2);integer(point[0],0,data.t);numeric(point[1],-1e18,1e18);});
 ensure(Array.isArray(data.log)&&data.log.length<=90);data.log.forEach(row=>{
  list(row,3);integer(row[0],0,data.t);ensure(typeof row[1]==='string'&&row[1].length<=200&&typeof row[2]==='string'&&row[2].length<=500);
 });
 validateExtras(data,{ensure,numeric,integer,bool,obj,list});
 return data;
}
const freshStats=s.stats;
let storageOK=true, offlineMessage='';
