/* Puces, centres de données, contrats */
const AI_CHIPS=[['Alpha',1,30000,1.0,0],['Bêta',3.2,48000,1.3,.8],['Gamma',10,80000,1.7,1.8],['Delta',30,130000,2.2,3],['Epsilon',90,210000,3,4.5]]; /* nom, perf (UC/jour), prix, kW, année de sortie */
const AI_TIERS=[['Atelier',40,600000,20],['Salle serveurs',200,2400000,60],['Campus',1000,10000000,150],['Hyperscale',5000,40000000,360]]; /* nom, emplacements, coût, jours de construction */
const AI_COOL=[['Air',1.6,1],['Liquide',1.25,1.3],['Immersion',1.08,1.7]];
const AI_THR=[[1,1,1],[.9,1,1],[.65,1,1.03],[.4,.92,1.08],[.3,.85,1.1]]; /* débit selon la génération de puces et le refroidissement */
const AI_CONTRACT=[['Marché (prix spot)',1],['Prix fixe 3 ans',1.12],['Énergie renouvelable',1.22]];
const AI_CLASSES=[['Nano',4000,100000],['Standard',60000,1000000],['Grand',1500000,8000000],['Frontière',15000000,60000000]]; /* nom, calcul requis (UC), coût de lancement */
const AI_DATA=[['Web public',40,30,.9],['Sous licence',400,60,0],['Annotation humaine',2500,85,0],['Synthétique',120,45,0]]; /* nom, prix / unité, qualité, risque juridique */
const AI_NAMES=['Aurore','Borée','Cassini','Dorian','Éclat','Faraday','Galilée','Horizon','Icare','Jade','Kepler','Lumen'];
const AI_REG=[['Transparence des données',360],['Taxe carbone',360],['Contrôle des exportations de puces',180],['Certification de sécurité',720]];
const AI_PAY=[['Sous le marché',.85],['Au marché',1],['Au-dessus du marché',1.2],['Très attractif',1.5]];
const AI_SEC=['Aucune','Standard','Renforcée','Maximale'];
const AI_D0=21000, AI_P0=47, AI_FOUND=2000000, AI_MINWORTH=10000000, AI_MAXDC=6;
const aiDemand=()=>AI_D0*Math.pow(1.6,Math.min(10,s.t/AI_YEAR));
const aiPrice=()=>Math.max(8,AI_P0*Math.pow(.82,s.t/AI_YEAR));
const aiDuNeed=C=>Math.ceil(Math.pow(C,.75)/3);

function defaultX5(){
 return {id:{founded:0,since:0,name:'',shape:0,sym:0,bg:7,fg:0,ring:0},dcs:[],seq:1,supply:{b:-1,bought:[0,0,0,0,0]},alloc:70,
  cloud:{uc:0},hist:[],data:{vol:[0,0,0,0,0],qProp:55,collectAt:-1e9,spent:0},talent:{res:0,eng:0,pay:1,sec:0},models:[],mseq:1,run:0,rep:30,regs:[],regB:-1,
  fin:{rev:0,cost:0,arrears:0,lifeRev:0,lifeCost:0,ema:0,starved:0,resale:0},leakUntil:0,log:[],
  stats:{outages:0,breaches:0,poached:0,lawsuits:0,trained:0,diverged:0}};
}
function ensureX5(){
 if(!x5Checked)x5Checked=new WeakSet();
 const v=s.v4;
 if(v.x5&&x5Checked.has(v.x5))return;
 const src=v.x5&&typeof v.x5==='object'?v.x5:{}, d=defaultX5();
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const big=1e15, nc=countries.length-1, e={};
 const id=obj(src.id);
 e.id={founded:int(id.founded,0,1e9,0)?1:0,since:num(id.since,0,1e12,0),name:aiClean(id.name),shape:int(id.shape,0,5,0),sym:int(id.sym,0,12,0),bg:int(id.bg,0,15,7),fg:int(id.fg,0,15,0),ring:int(id.ring,0,15,0)};
 if(e.id.founded&&e.id.name.length<2)e.id.name='Mon IA';
 e.seq=int(src.seq,1,1e9,1);e.mseq=int(src.mseq,1,1e9,1);
 e.dcs=arr(src.dcs,AI_MAXDC).map(o=>{
  const tier=int(o.tier,0,3,0), slots=AI_TIERS[tier][1], chips=Array.from({length:5},(_,g)=>int(Array.isArray(o.chips)?o.chips[g]:0,0,slots,0));
  let tot=sum(chips,x=>x);for(let g=4;g>=0&&tot>slots;g--){const cut=Math.min(chips[g],tot-slots);chips[g]-=cut;tot-=cut;}
  return {id:int(o.id,1,1e9,1),country:int(o.country,0,nc,0),tier,cool:int(o.cool,0,2,0),contract:int(o.contract,0,2,0),chips,built:num(o.built,0,1e12,0),
   cost:num(o.cost,0,big,AI_TIERS[tier][2]),lock:num(o.lock,0,10,.15),lockUntil:num(o.lockUntil,0,1e12,0),down:num(o.down,0,1e12,0)};
 });
 const sp=obj(src.supply);
 e.supply={b:int(sp.b,-1,1e9,-1),bought:Array.from({length:5},(_,g)=>int(Array.isArray(sp.bought)?sp.bought[g]:0,0,1e7,0))};
 e.alloc=int(src.alloc,0,100,70);
 e.cloud={uc:int(obj(src.cloud).uc,0,1e6,0)};
 e.hist=Array.isArray(src.hist)?src.hist.slice(-150).filter(a=>Array.isArray(a)&&a.length===7&&a.every(x=>typeof x==='number'&&Number.isFinite(x))).map(a=>a.map(x=>clip(x,0,1e15))):[];
 const da=obj(src.data);
 e.data={vol:Array.from({length:5},(_,k)=>num(Array.isArray(da.vol)?da.vol[k]:0,0,1e12,0)),qProp:num(da.qProp,0,100,55),collectAt:num(da.collectAt,-1e9,1e12,-1e9),spent:num(da.spent,0,big,0)};
 const ta=obj(src.talent);
 e.talent={res:int(ta.res,0,60,0),eng:int(ta.eng,0,600,0),pay:int(ta.pay,0,3,1),sec:int(ta.sec,0,3,0)};
 e.models=arr(src.models,40).map(o=>({id:int(o.id,1,1e9,1),name:aiClean(o.name,40)||'Modèle',cls:int(o.cls,0,3,0),status:['train','eval','live','shelved','retired'].includes(o.status)?o.status:'retired',
  C:num(o.C,1,1e12,4000),prog:num(o.prog,0,1,0),startT:num(o.startT,0,1e12,0),endT:num(o.endT,0,1e12,0),q:num(o.q,0,100,0),est:num(o.est,0,100,0),
  dataV:num(o.dataV,0,1e12,0),dataQ:num(o.dataQ,0,100,0),synth:num(o.synth,0,1,0),web:num(o.web,0,1,0),launchT:num(o.launchT,0,1e12,0),revenue:num(o.revenue,0,big,0),
  regress:o.regress?1:0,setbacks:int(o.setbacks,0,1000,0),nextCp:int(o.nextCp,1,11,1),line:int(o.line,0,4,0),open:o.open?1:0,kind:['new','refine','distill'].includes(o.kind)?o.kind:'new',parent:int(o.parent,0,1e9,0),eff:num(o.eff,1,3,1),red:int(o.red,0,3,0)}));
 for(let L=0;L<5;L++){const lv=e.models.filter(m=>m.status==='live'&&m.line===L);lv.slice(0,-1).forEach(m=>m.status='retired');}
 const run=e.models.filter(m=>m.status==='train');run.slice(0,-1).forEach(m=>m.status='retired');
 e.run=run.length?run[run.length-1].id:0;
 e.rep=num(src.rep,0,100,30);
 e.regs=arr(src.regs,8).map(o=>({type:int(o.type,0,3,0),until:num(o.until,0,1e12,0),complied:o.complied?1:0,fee:num(o.fee,0,big,0),b:int(o.b,0,1e9,0)}));
 e.regB=int(src.regB,-1,1e9,-1);
 const fi=obj(src.fin);
 e.fin={rev:num(fi.rev,0,big,0),cost:num(fi.cost,0,big,0),arrears:num(fi.arrears,0,big,0),lifeRev:num(fi.lifeRev,0,big,0),lifeCost:num(fi.lifeCost,0,big,0),ema:num(fi.ema,0,big,0),starved:int(fi.starved,0,1e9,0),resale:num(fi.resale,0,big,0)};
 e.leakUntil=num(src.leakUntil,0,1e12,0);
 e.log=arr(src.log,30).map(o=>[num(o[0],0,1e12,0),aiClean(o[1],60),aiClean(o[2],200),['good','bad','info'].includes(o[3])?o[3]:'info']).filter(x=>x[1]);
 const st=obj(src.stats);
 e.stats={};for(const k of Object.keys(d.stats))e.stats[k]=int(st[k],0,1e9,0);
 e.x=aiSanX(src.x);
 v.x5=e;x5Checked.add(e);
 try{aiSynRefresh();}catch(err){aiSynS=0;}
}
onEnsure(ensureX5);
