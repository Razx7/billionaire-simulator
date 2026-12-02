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
 const p=data.profile;obj(p);str(p.name,32);str(p.group,45);ensure(LOGOS.includes(p.logo));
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
 return Math.round(tier[1]*scale*permitEarly(tier[0])/(1+s.prestige*.065));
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

