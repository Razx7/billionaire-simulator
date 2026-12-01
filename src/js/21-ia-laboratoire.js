/* === V5.9 : LABORATOIRE D'IA ===
   Identité (nom + logo SVG, exportable en code), data centers par pays (puces de 5 générations, refroidissement, contrat d'énergie),
   données (qualité, droits), talents (chercheurs, ingénieurs, salaires, débauchages), entraînement de modèles longs et incertains,
   revenus face à 5 laboratoires concurrents, régulation, pannes, fuites. État dans s.v4.x5 (assaini par ensureX5()).
   Tout est une fonction pure de (graine, jour, rang) : rng() n'est jamais appelé, la simulation existante ne change pas. */
var x5Checked;
const AI_YEAR=DAY*360, AI_Q=DAY*90;
const aiSalt=()=>s.v4.ext.salt;
const aiH=(k,a,b)=>hash32(aiSalt()+k,a,b);
const AI_COLORS=['#e9c47d','#6ee5ae','#7fc9e6','#ff9c9c','#b79cff','#ff9f43','#f4f3ee','#1f2a44','#0b100f','#2d6a4f','#c4203d','#3b5bdb','#f06595','#20c997','#868e96','#ffd43b'];
const AI_SHAPES=['Cercle','Hexagone','Carré arrondi','Bouclier','Losange','Pointe'];
const AI_SHAPE_SVG=[
 '<circle cx="50" cy="50" r="45"/>','<polygon points="50,4 90,27 90,73 50,96 10,73 10,27"/>','<rect x="6" y="6" width="88" height="88" rx="22"/>',
 '<path d="M50 4 88 18v34c0 24-18 38-38 44C30 90 12 76 12 52V18z"/>','<polygon points="50,3 97,50 50,97 3,50"/>','<path d="M50 6 94 88H6z" stroke-linejoin="round"/>'];
const AI_SYMBOLS=['Neurone','Étincelle','Œil','Cube','Vague','Orbite','Éclair','Atome','Feuille','Infini','Montagne','Soleil','Initiales'];
const AI_SYM_SVG=[
 '<g stroke-width="4"><path d="M50 50 28 30M50 50 74 32M50 50 30 72M50 50 72 70" fill="none"/></g><circle cx="50" cy="50" r="8" fill="currentColor" stroke="none"/><circle cx="28" cy="30" r="6" fill="currentColor" stroke="none"/><circle cx="74" cy="32" r="6" fill="currentColor" stroke="none"/><circle cx="30" cy="72" r="6" fill="currentColor" stroke="none"/><circle cx="72" cy="70" r="6" fill="currentColor" stroke="none"/>',
 '<path d="M50 18 57 43 82 50 57 57 50 82 43 57 18 50 43 43Z" fill="currentColor"/>',
 '<path d="M14 50Q50 18 86 50Q50 82 14 50Z" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="10" fill="currentColor" stroke="none"/>',
 '<polygon points="50,20 76,35 76,65 50,80 24,65 24,35" fill="none" stroke-width="5"/><path d="M50 50V80M50 50 24 35M50 50 76 35" fill="none" stroke-width="4"/>',
 '<path d="M16 56Q27 34 38 56T60 56T84 56" fill="none" stroke-width="6"/>',
 '<ellipse cx="50" cy="50" rx="34" ry="14" transform="rotate(-28 50 50)" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="9" fill="currentColor" stroke="none"/>',
 '<polygon points="57,14 29,54 48,54 41,86 71,44 52,44" fill="currentColor" stroke="none"/>',
 '<g fill="none" stroke-width="4"><ellipse cx="50" cy="50" rx="32" ry="12"/><ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(120 50 50)"/></g><circle cx="50" cy="50" r="5" fill="currentColor" stroke="none"/>',
 '<path d="M24 74C24 40 44 24 78 24 78 58 58 76 24 74Z" fill="currentColor" stroke="none"/>',
 '<path d="M50 50C38 30 18 30 18 50 18 70 38 70 50 50 62 30 82 30 82 50 82 70 62 70 50 50Z" fill="none" stroke-width="6"/>',
 '<polygon points="14,78 40,34 56,58 66,44 86,78" fill="currentColor" stroke="none"/>',
 '<circle cx="50" cy="50" r="12" fill="currentColor" stroke="none"/><path d="M50 18V30M50 70V82M18 50H30M70 50H82M27 27 35 35M65 65 73 73M73 27 65 35M35 65 27 73" fill="none" stroke-width="5"/>'];
const aiClean=(x,n=24)=>String(x??'').replace(/[\u0000-\u001f<>&"'\\]/g,'').trim().slice(0,n);
function aiLogoSVG(l,name,size=48){
 const bg=AI_COLORS[l.bg%16], fg=AI_COLORS[l.fg%16], ring=AI_COLORS[l.ring%16];
 const ini=aiClean(name,24).split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase()||'IA';
 const sym=l.sym===12?'<text x="50" y="64" text-anchor="middle" font-size="40" font-weight="800" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">'+esc(ini)+'</text>':AI_SYM_SVG[l.sym%12];
 return '<svg class="ailogo" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" role="img" aria-label="Logo '+esc(name)+'"><g fill="'+bg+'" stroke="'+ring+'" stroke-width="4">'+AI_SHAPE_SVG[l.shape%6]+'</g><g style="color:'+fg+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+sym+'</g></svg>';
}
const aiCode=(id)=>'BSL1:'+[id.shape,id.sym,id.bg,id.fg,id.ring].map(n=>n.toString(36)).join('')+':'+encodeURIComponent(aiClean(id.name));
function aiParseCode(text){
 const m=/^BSL1:([0-9a-z])([0-9a-z])([0-9a-z])([0-9a-z])([0-9a-z]):([\w%.~*()!-]{1,120})$/.exec(String(text).trim());
 if(!m)return null;
 const v=[1,2,3,4,5].map(i=>parseInt(m[i],36));
 let name;try{name=aiClean(decodeURIComponent(m[6]));}catch{return null;}
 if(name.length<2||v[0]>5||v[1]>12||v[2]>15||v[3]>15||v[4]>15)return null;
 return {name,shape:v[0],sym:v[1],bg:v[2],fg:v[3],ring:v[4]};
}
/* Laboratoires concurrents : courbes déterministes */
const AI_RIV=['Nébula AI','Quantis','Vertex Mind','Orion Labs','Helix Systems'];
let aiRivCache={d:-1,q:[]};
function aiRivalQ(i,t){
 let q=22+i*2, steps=Math.floor(t/(DAY*140));
 for(let k=1;k<=steps;k++)q=Math.min(97,q+(1.2+3.6*aiH(500+i,k,3))*Math.pow(1-q/100,.55)*(i%2?1:1.1));
 return Math.min(97,q);
}
function aiRivals(){
 const d=Math.floor(s.t/DAY);
 if(aiRivCache.d!==d||aiRivCache.salt!==aiSalt()){aiRivCache={d,salt:aiSalt(),q:AI_RIV.map((_,i)=>aiRivalQ(i,s.t))};}
 return aiRivCache.q;
}
const aiFront=()=>Math.max(...aiRivals())+aiBoost();
function aiRivalLogo(i){return {shape:Math.floor(aiH(800+i,1,1)*6),sym:Math.floor(aiH(800+i,2,1)*12),bg:[7,8,9,11,10,14][i%6],fg:[0,1,2,6,15][i%5],ring:[1,0,2,3,4][i%5]};}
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
const aiLab=()=>{ensureX5();return s.v4.x5;};
const aiLog=(title,detail,tone='info')=>{const e=aiLab();e.log.unshift([s.t,aiClean(title,60),aiClean(detail,200),tone]);if(e.log.length>30)e.log.length=30;log(title,detail,tone);};

/* ---------- Marché des puces, énergie, régulation ---------- */
const aiYears=()=>s.t/AI_YEAR;
/* ---------- Calcul loué (cloud) : disponible sans construire, plus cher à l'usage, plafonné ---------- */
const aiCloudCap=()=>Math.round(600*Math.pow(1+aiYears(),1.6));
const aiCloudUC=e=>Math.min(e.cloud.uc,aiCloudCap());
const aiCloudPrice=e=>.7*aiPrice()*(1+.5*aiCloudUC(e)/aiCloudCap());
const aiCloudBill=e=>aiCloudUC(e)*aiCloudPrice(e);
/* ---------- Synergies : le meilleur modèle en ligne profite au reste du jeu (bonus plafonnés) ---------- */
let aiSynS=0;
const AI_SYN_SECTOR=[.05,.05,.05,.22,.10,.05,.05,.10]; /* Distribution, Habitat, Manufactures, Calcul, Gestion, Renouvelables, Mobilité, Biotechnologie */
function aiSynRefresh(){
 const e=typeof s!=='undefined'&&s&&s.v4&&s.v4.x5, live=e&&e.id.founded?aiLive(e):null;
 if(!live){aiSynS=0;return;}
 const F=aiFront();
 aiSynS=clip((live.q-25)/60,0,1)*(.6+.4*clip((live.q-F+20)/40,0,1));
}
function aiSectorBoost(sector){return aiSynS>0?1+(AI_SYN_SECTOR[sector]||.05)*aiSynS:1;}
function aiMediaBonus(){return 4*aiSynS;}
function aiCareerBoost(){return .12*aiSynS;}
const aiRegActive=type=>aiLab().regs.find(r=>r.type===type&&r.until>s.t);
function aiShortage(){const b=Math.floor(s.t/AI_Q);return aiH(610,b,1)<.28?1.3+aiH(611,b,2):1;}
function aiChipBase(g){const y=aiYears(),c=AI_CHIPS[g];return c[2]*(1+.25*Math.max(0,1-(y-c[4])))*Math.pow(.88,Math.max(0,y-c[4]));}
function aiChipPrice(g){if(aiOwnChip(g))return round(aiChipBase(g)*AI_PARTNERS[aiLab().x.chip.partner][1]);return round(aiChipBase(g)*aiShortage()*(aiRegActive(2)?1.4:1));}
function aiChipCap(g){if(aiOwnChip(g))return Math.round(600*Math.pow(1+aiYears(),1.3)*AI_PARTNERS[aiLab().x.chip.partner][4]*(aiFabDown()?.4:1));return Math.round(600*Math.pow(1+aiYears(),1.3)*(aiShortage()>1?.35:1)*(aiRegActive(2)?.5:1));}
const aiChipAvail=g=>aiYears()>=AI_CHIPS[g][4];
function aiSupplyTick(e){const b=Math.floor(s.t/AI_Q);if(e.supply.b!==b){e.supply.b=b;e.supply.bought=[0,0,0,0,0];}}
const aiHeat=()=>aiH(720,Math.floor(s.t/(DAY*20)),1)<.05;
function aiKwh(d){
 const c=countries[d.country], macro=clip(s.macroData.energy||1,.5,3), base=.11*c.energy*macro;
 let p=d.contract===1&&d.lockUntil>s.t?d.lock:base*AI_CONTRACT[d.contract][1];
 if(d.contract!==2&&aiRegActive(1))p*=1.25;
 return p;
}
const aiSlots=d=>AI_TIERS[d.tier][1], aiUsed=d=>sum(d.chips,x=>x), aiReady=d=>d.built<=s.t;
function aiKw(d){return sum(d.chips,(n,g)=>n*AI_CHIPS[g][3]*(aiOwnChip(g)?.85:1))*AI_COOL[d.cool][1]*(d.cool===0&&aiHeat()?1.1:1);}
function aiEng(e){const chips=sum(e.dcs,d=>aiReady(d)?aiUsed(d):0);return Math.min(1,e.talent.eng/Math.max(1,chips/60));}
function aiCompute(){
 const e=aiLab(), eng=aiEng(e), util=.55+.45*eng, starve=e.fin.arrears>0&&e.fin.starved>0?.5:1;
 let uc=0,kw=0,chips=0,up=0,dirty=0;
 for(const d of e.dcs){
  if(!aiReady(d))continue;
  const n=aiUsed(d);chips+=n;
  const k=aiKw(d);kw+=k;if(d.contract!==2)dirty+=k;
  if(d.down>s.t)continue;
  up++;
  uc+=sum(d.chips,(c,g)=>c*AI_CHIPS[g][1]*AI_THR[g][d.cool]*(aiOwnChip(g)?1.12:1))*util*starve;
 }
 const own=uc, cloud=aiCloudUC(e);
 uc+=cloud;
 const train=uc*e.alloc/100;
 return {uc,own,cloud,train,infer:uc-train,kw,chips,up,dirty,eng,util};
}
const aiSalary=kind=>{const e=aiLab(),w=countries[s.profile.country]?.wage||1;return (kind==='res'?280000:160000)*(.7+.3*w)*AI_PAY[e.talent.pay][1]*Math.pow(1.08,aiYears())/360;};
const aiMarketPay=kind=>(kind==='res'?280000:160000)*Math.pow(1.08,aiYears())/360;
const aiSecCost=()=>{const e=aiLab();return e.talent.sec*(2000+5*sum(e.dcs,d=>aiReady(d)?aiUsed(d):0));};
function aiFacilityUpkeep(e){return sum(e.dcs,d=>d.cost*.06/360);}
function aiEnergyCost(e){return sum(e.dcs,d=>aiReady(d)?aiKw(d)*24*aiKwh(d)*(d.down>s.t?.3:1):0);}
function aiDailyCost(){const e=aiLab();return aiEnergyCost(e)+aiFacilityUpkeep(e)+e.talent.res*aiSalary('res')+e.talent.eng*aiSalary('eng')+aiSecCost()+aiCloudBill(e)+aiStarCost(e);}
function aiESGPenalty(){const e=s.v4&&s.v4.x5;if(!e||!e.id.founded)return 0;const mw=aiCompute().dirty/1000;return mw>0?Math.min(30,6*Math.log10(1+mw)):0;}
const aiWorthNow=()=>{const e=s.v4&&s.v4.x5;if(!e||!e.id.founded)return 0;return round(sum(e.dcs,d=>d.cost*Math.max(.4,1-.06*Math.max(0,(s.t-d.built)/AI_YEAR)))+sum(e.dcs,d=>sum(d.chips,(n,g)=>n*aiChipBase(g)*.4))-e.fin.arrears);};
const x5Worth=()=>{const e=s.v4&&s.v4.x5;if(!e||!e.id.founded)return 0;if(!e.x)return aiWorthNow();return round((1-e.x.fund.stake/100)*aiValuation(e)-e.fin.arrears);};

/* ---------- Qualité des modèles ---------- */
function aiTalentMult(e,line=-1){
 const r=e.talent.res+aiStarEq(e);
 let m=1+.9*(1-Math.exp(-r/10));
 if(line>=0)for(const st of e.x.stars)if(st.spec===line)m*=1+.03*st.skill;
 return m*(1+Math.min(.06,.03*e.models.filter(k=>k.status==='live'&&k.open).length));
}
const aiExpMult=e=>1+Math.min(.2,e.stats.trained*.02);
function aiDataStats(e,line=0){
 const v=e.data.vol, q=[AI_DATA[0][2],AI_DATA[1][2],AI_DATA[2][2],AI_DATA[3][2],e.data.qProp].map((x,k)=>x*AI_LINE_DQ[line][k]), tot=sum(v,x=>x);
 if(tot<=0)return {V:0,Q:0,synth:0,web:0};
 let Q=sum(v,(x,k)=>x*q[k])/tot;
 const synth=v[3]/tot;
 if(synth>AI_LINE_SYN[line])Q*=Math.max(.5,1-(synth-AI_LINE_SYN[line])*1.5);
 return {V:tot,Q,synth,web:v[0]/tot};
}
function aiBaseQ(C,V,Q,e,line=-1){
 const need=aiDuNeed(C), dm=Math.pow(Math.max(.1,Q)/60,.8)*Math.min(1,Math.pow(V/need,.5));
 const B=C*aiTalentMult(e,line)*aiExpMult(e)*dm;
 return 100/(1+Math.pow(2e5/Math.max(1,B),.28));
}
const aiLive=e=>e.models.filter(m=>m.status==='live').sort((a,b)=>b.q-a.q)[0];
const aiShare=(q,F)=>1/(1+Math.exp(-(q-F)/7));

/* ---------- Boucle quotidienne ---------- */
function aiDaily(){
 ensureX5();
 const e=s.v4.x5;
 if(!e.id.founded)return;
 const day=Math.floor(s.t/DAY), F=aiFront();
 aiSupplyTick(e);
 /* régulation : un tirage par trimestre à partir de la 2e année */
 const qb=Math.floor(s.t/AI_Q);
 if(e.regB!==qb){
  e.regB=qb;
  if(qb>=4&&aiH(700,qb,1)<Math.min(.4,.08+.05*aiYears())*(e.x.lobby.until>s.t?1-.3*e.x.lobby.lvl:1)){
   const type=Math.floor(aiH(701,qb,2)*4);
   if(!e.regs.some(r=>r.type===type&&r.until>s.t)){
    e.regs.unshift({type,until:s.t+AI_REG[type][1]*DAY,complied:0,fee:0,b:qb});if(e.regs.length>8)e.regs.length=8;
    aiLog('Nouvelle régulation',AI_REG[type][0]+' : en vigueur pendant '+aiDays(AI_REG[type][1]*DAY)+'.','bad');
   }
  }
 }
 /* pannes */
 const heat=aiHeat(), eng=aiEng(e);
 for(const d of e.dcs){
  if(!aiReady(d)||d.down>s.t)continue;
  const c=countries[d.country];
  const p=.0006*(1+(1-c.stable)*4)*(d.cool===0?(heat?8:1.3):d.cool===1?1:.9)*(1.8-.8*eng)*(d.contract===2?1.2:1);
  if(aiH(730+d.id,day,1)<p){
   const days=5+Math.floor(aiH(731+d.id,day,2)*20), repair=round(d.cost*(.01+.02*aiH(732+d.id,day,3)));
   d.down=s.t+days*DAY;e.stats.outages++;e.fin.arrears=round(e.fin.arrears+repair);
   aiLog('Panne de data center',AI_TIERS[d.tier][0]+' · '+place(d.country).name+(heat&&d.cool===0?' (canicule)':'')+' : hors service '+days+' j, réparation '+compact(repair)+'.','bad');
  }
 }
 /* calcul */
 const cmp=aiCompute();
 /* coûts */
 const cost=aiDailyCost();
 const paid=Math.min(s.cash,cost);
 if(paid>0)spend(paid);
 if(cost>paid){e.fin.arrears=round(e.fin.arrears+cost-paid);e.fin.starved++;if(e.fin.starved===1)aiLog('Trésorerie insuffisante','Les coûts du laboratoire ne sont plus couverts : la puissance de calcul est réduite de moitié.','bad');}
 else e.fin.starved=0;
 e.fin.cost=cost;e.fin.lifeCost=round(e.fin.lifeCost+cost);
 /* entraînement */
 const run=e.models.find(m=>m.id===e.run&&m.status==='train');
 if(run&&cmp.train>0){
  run.prog=Math.min(1,run.prog+cmp.train*aiTrainEff(e)/run.C);
  while(run.prog>=run.nextCp*.1&&run.nextCp<=10){
   const k=run.nextCp;run.nextCp++;
   if(k<10&&aiH(750+run.id,k,1)<.12*(1.6-.8*eng)){run.prog=Math.max(0,run.prog-.08);run.setbacks++;e.stats.diverged++;aiLog('Instabilité d’entraînement',run.name+' : divergence détectée, retour au point de contrôle (−8 %).','bad');}
  }
  if(run.prog>=1){
   run.prog=1;run.endT=s.t;e.run=0;e.stats.trained++;
   let q=aiRunQ(run,e);
   if(aiH(761+run.id,2,1)<.12*(1-Math.min(1,e.talent.res/20))){q*=.85;run.regress=1;}
   run.q=Math.min(99,q);run.est=clip(run.q+(aiH(762+run.id,3,1)-.5)*8,0,100);run.status='eval';
   aiLog('Entraînement terminé',run.name+' : qualité estimée '+Math.round(run.est)+(run.regress?' (régression détectée)':'')+'. À toi de décider : publier ou garder en recherche.','good');
  }
 }
 /* revenus : les dettes fournisseurs se remboursent d'abord sur la trésorerie si elle est confortable */
 if(e.fin.arrears>0&&s.cash>e.fin.arrears*1.5){const pay=e.fin.arrears;spend(pay);e.fin.arrears=0;}
 const live=aiLive(e);
 const B=aiB2B(e,cmp);if(B.pen>0)e.fin.arrears=round(e.fin.arrears+B.pen);
 const M=aiMarket(e,F,B.rem);
 let rev=B.rev+M.rev, label=live?live.name:'Revente de calcul';
 for(const r of M.rows)if(r.m)r.m.revenue=round(r.m.revenue+r.D*M.ratio*r.price);
 if(live)e.rep=clip(e.rep+(live.q>F+3?.04:live.q<F-8?-.05:0),0,100);
 /* le calcul qui reste inutilisé (clients non servis, entraînement à l'arrêt) est revendu à 30 % du prix, pour la part que tu possèdes */
 const idle=Math.max(0,B.rem-M.used)+(run&&run.status==='train'?0:cmp.train);
 const resale=idle*(cmp.own/Math.max(1,cmp.uc))*aiPrice()*.3;
 e.fin.resale=resale;rev+=resale;
 if(e.fin.arrears>0){const pay=Math.min(rev,e.fin.arrears);e.fin.arrears=round(e.fin.arrears-pay);rev-=pay;}
 if(rev>0){give(rev);journal('Revenus IA',round(rev),label);}
 if(!live&&rev<=0&&e.fin.arrears>0&&s.cash>e.fin.arrears*2){const pay=Math.min(s.cash,e.fin.arrears);spend(pay);e.fin.arrears=round(e.fin.arrears-pay);}
 e.fin.rev=rev;e.fin.lifeRev=round(e.fin.lifeRev+rev);e.fin.ema=e.fin.ema?e.fin.ema*.95+rev*.05:rev;
 /* risques : débauchage, fuite, procès */
 if(e.talent.res>0){
  const pp=.0025*Math.pow(Math.max(.4,1/AI_PAY[e.talent.pay][1]),2.5)*(e.models.some(m=>m.status==='live'&&m.open)?.5:1);
  if(aiH(770,day,1)<pp){const n=e.talent.res>20?2:1;e.talent.res-=n;e.stats.poached+=n;aiLog('Chercheurs débauchés',n+' chercheur'+(n>1?'s':'')+' rejoint'+(n>1?'nt':'')+' '+AI_RIV[Math.floor(aiH(771,day,2)*5)]+'. Relève ton niveau de rémunération pour limiter les départs.','bad');}
 }
 const bp=.00035*(1.9-.55*e.talent.sec);
 if(e.dcs.length&&aiH(780,day,1)<bp){
  const fine=round(Math.max(100000,rev*20));
  e.stats.breaches++;e.rep=Math.max(0,e.rep-8);e.leakUntil=s.t+90*DAY;e.fin.arrears=round(e.fin.arrears+fine);
  aiLog('Fuite de données',live?'Poids du modèle copiés : revenus −25 % pendant 90 jours, amende '+compact(fine)+'.':'Amende '+compact(fine)+'.','bad');
 }
 for(const lm of e.models.filter(m=>m.status==='live')){
  const reg=aiRegActive(0)&&!aiRegActive(0).complied, lp=(reg?.004:.0006)*lm.web*AI_LINE_LAW[lm.line];
  if(lm.web>0&&aiH(790+(lm.line?lm.id*3:0),day,1)<lp){
   const fine=round(150000+rev*(25+35*aiH(791,day,2)));
   e.stats.lawsuits++;e.rep=Math.max(0,e.rep-3);e.fin.arrears=round(e.fin.arrears+fine);
   aiLog('Procès sur les données',lm.name+' : données web contestées, amende '+compact(fine)+'.','bad');
   break;
  }
 }
 e.fin.dirty=cmp.dirty;
 aiXDaily(e,cmp,F);
 if(day%15===0){e.hist.push([s.t,live?live.q:0,F,e.fin.rev,cost,cmp.uc,cmp.chips].map(x=>Number.isFinite(x)?Math.max(0,x):0));if(e.hist.length>150)e.hist.shift();}
 aiSynRefresh();
}
function extrasDay5(){aiDaily();}

/* ---------- Actions ---------- */
const aiQty=()=>clip(Math.floor(Number(byId('aiQty')?.value)||1),1,100000);
const aiFind=id=>{const d=aiLab().dcs.find(x=>x.id===Number(id));if(!d)throw Error('Data center introuvable.');return d;};
let aiBuild={country:0,tier:0,cool:0,contract:0}, aiDraft={name:'',shape:1,sym:0,bg:7,fg:0,ring:0}, aiShowCode=false;
const aiIdent=()=>{const e=aiLab();return e.id.founded?e.id:aiDraft;};
Object.assign(actions,{
 aiFound:()=>{
  const e=aiLab(), n=aiClean(aiDraft.name);
  if(e.id.founded)throw Error('Ton laboratoire existe déjà.');
  if(n.length<2)throw Error('Donne un nom d’au moins 2 caractères à ton IA.');
  if(worth()<AI_MINWORTH)throw Error('Il faut une fortune d’au moins '+compact(AI_MINWORTH)+' pour fonder un laboratoire.');
  requireCash(AI_FOUND);
  Object.assign(e.id,{founded:1,since:s.t,name:n,shape:aiDraft.shape,sym:aiDraft.sym,bg:aiDraft.bg,fg:aiDraft.fg,ring:aiDraft.ring});
  aiLog('Laboratoire fondé',n+' ouvre ses portes. Il manque encore des data centers, des chercheurs et des données.','good');
 },
 aiImport:()=>{
  const el=byId('aiCodeIn'), id=aiParseCode(el?el.value:'');
  if(!id)throw Error('Code d’identité invalide.');
  Object.assign(aiIdent(),id);
 },
 aiCodeToggle:()=>{aiShowCode=!aiShowCode;render(true);},
 aiBuildDC:()=>{
  const e=aiLab(), b=aiBuild;
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.dcs.length>=AI_MAXDC)throw Error('Nombre maximal de data centers atteint ('+AI_MAXDC+').');
  const cost=aiBuildCost(b);
  requireCash(cost);
  const base=.11*countries[b.country].energy*clip(s.macroData.energy||1,.5,3);
  e.dcs.push({id:e.seq++,country:b.country,tier:b.tier,cool:b.cool,contract:b.contract,chips:[0,0,0,0,0],built:s.t+AI_TIERS[b.tier][3]*DAY,cost,lock:base*1.12,lockUntil:s.t+AI_TIERS[b.tier][3]*DAY+3*AI_YEAR,down:0});
  aiLog('Construction lancée',AI_TIERS[b.tier][0]+' à '+place(b.country).name+' : livraison dans '+AI_TIERS[b.tier][3]+' jours.','info');
 },
 aiCool:id=>{
  const d=aiFind(id);
  if(d.cool>=2)throw Error('Refroidissement déjà maximal.');
  const cost=round(AI_TIERS[d.tier][2]*(AI_COOL[d.cool+1][2]-AI_COOL[d.cool][2])*1.2);
  requireCash(cost);d.cool++;aiLog('Refroidissement amélioré',AI_TIERS[d.tier][0]+' passe en '+AI_COOL[d.cool][0].toLowerCase()+' ('+compact(cost)+').','good');
 },
 aiSellDC:id=>{
  const e=aiLab(), d=aiFind(id);
  if(aiUsed(d)>0)throw Error('Retire d’abord les puces.');
  e.dcs.splice(e.dcs.indexOf(d),1);transferIn(round(d.cost*.5));
 },
 aiBuyChips:(id,g)=>{
  const e=aiLab(), d=aiFind(id), n=aiQty();
  if(!aiReady(d))throw Error('Le data center est encore en construction.');
  if(!aiChipAvail(g))throw Error('Cette génération de puces n’est pas encore sortie.');
  aiSupplyTick(e);
  if(aiSlots(d)-aiUsed(d)<n)throw Error('Pas assez d’emplacements libres ('+(aiSlots(d)-aiUsed(d))+').');
  const room=aiChipCap(g)-e.supply.bought[g];
  if(n>room)throw Error('Pénurie : seulement '+Math.max(0,room)+' puces '+AI_CHIPS[g][0]+' disponibles ce trimestre.');
  requireCash(aiChipPrice(g)*n);
  d.chips[g]+=n;e.supply.bought[g]+=n;
 },
 aiSellChips:(id,g)=>{
  const d=aiFind(id), n=Math.min(aiQty(),d.chips[g]);
  if(n<=0)throw Error('Aucune puce de cette génération à vendre.');
  d.chips[g]-=n;transferIn(round(aiChipBase(g)*.45*n));
 },
 aiDataBuy:k=>aiBuyData(k,Number(byId('aiDataQty')?.value)||0),
 aiStarter:()=>{
  const e=aiLab();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  const rep=[], step=(label,fn)=>{try{fn();rep.push('✓ '+label);return true;}catch(err){rep.push('✗ '+label+' ('+err.message+')');return false;}};
  if(e.alloc<30)e.alloc=70;
  if(aiCompute().uc<=0)step('calcul loué',()=>{e.cloud.uc=Math.min(100,aiCloudCap());});
  if(e.talent.res<2)step('chercheurs recrutés',()=>actions.aiHire(0,2-e.talent.res));
  const need=aiDuNeed(AI_CLASSES[0][1]), have=aiDataStats(e).V;
  if(have<need)step('données achetées',()=>aiBuyData(1,Math.ceil(need-have)));
  if(!e.run)step('entraînement lancé',()=>{aiSel.line=0;actions.aiTrain(0);});
  notice('Démarrage assisté : '+rep.join(' · '),rep.some(x=>x[0]==='✗')?'bad':'good');
 },
 aiCollect:()=>{
  const e=aiLab(), biz=s.businesses.map((b,i)=>b?[b,i]:null).filter(Boolean);
  if(s.t-e.data.collectAt<AI_Q)throw Error('Collecte déjà faite ce trimestre.');
  if(!biz.length)throw Error('Il faut au moins une société pour générer des données propres.');
  const vol=Math.round(sum(biz,([b])=>b.level)*40);
  const old=e.data.vol[4];
  e.data.qProp=clip((e.data.qProp*old+(52+Math.min(28,biz.length*2))*vol)/(old+vol),0,100);
  e.data.vol[4]+=vol;e.data.collectAt=s.t;
  aiLog('Données collectées',vol+' unités issues de tes sociétés (qualité '+Math.round(e.data.qProp)+').','good');
 },
 aiHire:(kind,n)=>{
  const e=aiLab(), k=kind===0?'res':'eng', cap=k==='res'?60:600;
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.talent[k]+n>cap)throw Error('Effectif maximal atteint.');
  requireCash(round(aiSalary(k)*360*.3*n));e.talent[k]+=n;
 },
 aiFire:(kind,n)=>{const e=aiLab(),k=kind===0?'res':'eng';e.talent[k]=Math.max(0,e.talent[k]-n);},
 aiSecUp:()=>{const e=aiLab();if(e.talent.sec>=3)throw Error('Sécurité déjà maximale.');e.talent.sec++;},
 aiSecDown:()=>{const e=aiLab();if(e.talent.sec<=0)throw Error('Aucune sécurité à retirer.');e.talent.sec--;},
 aiTrain:c=>{
  const e=aiLab(), cl=AI_CLASSES[c], st=aiDataStats(e), cmp=aiCompute();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  if(st.V<aiDuNeed(cl[1])*.25)throw Error('Il manque des données : au moins '+aiDuNeed(cl[1])*.25+' unités pour ce modèle.');
  const n=e.models.filter(m=>m.cls===c).length+1;
  const m={id:e.mseq++,name:aiClean(e.id.name,16)+' '+AI_NAMES[(e.mseq*5+c)%12]+'-'+n,cls:c,status:'train',C:cl[1],prog:0,startT:s.t,endT:0,q:0,est:0,dataV:st.V,dataQ:st.Q,synth:st.synth,web:st.web,launchT:0,revenue:0,regress:0,setbacks:0,nextCp:1};
  e.models.unshift(m);if(e.models.length>40)e.models.length=40;e.run=m.id;
  aiLog('Entraînement lancé',m.name+' : '+AI_CLASSES[c][0]+', environ '+Math.ceil(cl[1]/cmp.train)+' jours.','info');
 },
 aiTrainStop:()=>{const e=aiLab(),m=e.models.find(x=>x.id===e.run);if(m){m.status='retired';e.run=0;aiLog('Entraînement abandonné',m.name+' : le calcul déjà consommé est perdu.','bad');}},
 aiPublish:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||(m.status!=='eval'&&m.status!=='shelved'))throw Error('Ce modèle ne peut pas être publié.');
  const cert=aiRegActive(3);
  if(cert&&!cert.complied&&m.q>70)throw Error('Certification de sécurité requise pour publier un modèle de qualité supérieure à 70.');
  requireCash(AI_CLASSES[m.cls][2]);
  const old=aiLive(e);if(old)old.status='retired';
  m.status='live';m.launchT=s.t;aiSynRefresh();
  aiLog('Modèle publié',m.name+' est en ligne (qualité réelle '+Math.round(m.q)+').','good');
 },
 aiShelve:id=>{const m=aiLab().models.find(x=>x.id===Number(id));if(m&&m.status==='eval')m.status='shelved';},
 aiRetire:id=>{const m=aiLab().models.find(x=>x.id===Number(id));if(m&&(m.status==='live'||m.status==='shelved'||m.status==='eval'))m.status='retired';aiSynRefresh();},
 aiComply:i=>{
  const e=aiLab(), r=e.regs[i];
  if(!r||r.until<=s.t||r.complied)throw Error('Rien à régulariser.');
  if(r.type===1||r.type===2)throw Error('Cette mesure ne se négocie pas : elle s’applique à tous.');
  const fee=r.type===0?round(250000+e.fin.ema*90*.03):round(1500000+AI_CLASSES[2][2]*.3);
  requireCash(fee);r.complied=1;r.fee=fee;
  aiLog('Mise en conformité','« '+AI_REG[r.type][0]+' » : régularisé pour '+compact(fee)+'.','good');
 },
 aiRenew:()=>{ /* renouvelle les contrats d'énergie à prix fixe expirés */
  const e=aiLab();let n=0;
  for(const d of e.dcs)if(d.contract===1&&d.lockUntil<=s.t){const base=.11*countries[d.country].energy*clip(s.macroData.energy||1,.5,3);d.lock=base*1.12;d.lockUntil=s.t+3*AI_YEAR;n++;}
  if(!n)throw Error('Aucun contrat à renouveler.');
 }
});
