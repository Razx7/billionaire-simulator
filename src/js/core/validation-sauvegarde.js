function validate(data){
 data=migrate(data);
 if(data&&typeof data==='object')for(const k of ['cash','saving','taxDue','mined'])if(typeof data[k]==='number'&&data[k]>LIMIT)data[k]=LIMIT; /* plafond du jeu : on ramène au lieu de rejeter la partie */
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
