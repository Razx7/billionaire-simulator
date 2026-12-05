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
 if(typeof s.v4.esg!=='number'||!Number.isFinite(s.v4.esg))s.v4.esg=60;else if(s.v4.esg<0||s.v4.esg>100)s.v4.esg=Math.max(0,Math.min(100,s.v4.esg));
 if(!s.v4.lobby||typeof s.v4.lobby!=='object')s.v4.lobby={};
 {const d=s.v4.disruption,ok=d&&typeof d==='object'&&!Array.isArray(d);
  s.v4.disruption={region:ok&&Number.isInteger(d.region)&&d.region>=0&&d.region<regions.length?d.region:-1,until:ok&&Number.isFinite(d.until)?Math.max(0,Math.min(1e12,d.until)):0,label:ok&&typeof d.label==='string'?d.label.slice(0,120):''};
  if(s.v4.disruption.region<0)s.v4.disruption.until=0;}
 if(!s.v4.widgets)s.v4.widgets={chart:true,empire:true,market:true,logistics:true};
 if(!Array.isArray(s.v4.resaleStock))s.v4.resaleStock=[];
 else if(s.v4.resaleStock.some(x=>!x||typeof x!=='object'||!Number.isFinite(x.buyPrice)||x.buyPrice<0||x.buyPrice>1e15||!Number.isFinite(x.baseSell)||!resaleCatalog[x.i]))
  s.v4.resaleStock=s.v4.resaleStock.filter(x=>x&&typeof x==='object'&&Number.isFinite(x.buyPrice)&&x.buyPrice>=0&&x.buyPrice<=1e15&&Number.isFinite(x.baseSell)&&resaleCatalog[x.i]).slice(0,12)
   .map(x=>({i:x.i,name:resaleCatalog[x.i][0],buyPrice:x.buyPrice,baseSell:x.baseSell,boughtAt:Number.isFinite(x.boughtAt)?x.boughtAt:0}));
 if(!Array.isArray(s.v4.digitalAssets)||s.v4.digitalAssets.length!==digitalAssetCatalog.length)s.v4.digitalAssets=digitalAssetCatalog.map(()=>0);
 else if(s.v4.digitalAssets.some(v=>!Number.isInteger(v)||v<0||v>500))s.v4.digitalAssets=s.v4.digitalAssets.map(v=>Number.isFinite(v)?Math.max(0,Math.min(500,Math.floor(v))):0);
 if(!Array.isArray(s.v4.personalProjects)||s.v4.personalProjects.length!==personalProjectCatalog.length)s.v4.personalProjects=personalProjectCatalog.map(()=>0);
 else if(s.v4.personalProjects.some(v=>!Number.isInteger(v)||v<0||v>500))s.v4.personalProjects=s.v4.personalProjects.map(v=>Number.isFinite(v)?Math.max(0,Math.min(500,Math.floor(v))):0);
 if(!Array.isArray(s.v4.rentalAssets)||s.v4.rentalAssets.length!==rentalAssetCatalog.length)s.v4.rentalAssets=rentalAssetCatalog.map(()=>0);
 else if(s.v4.rentalAssets.some(v=>!Number.isInteger(v)||v<0||v>500))s.v4.rentalAssets=s.v4.rentalAssets.map(v=>Number.isFinite(v)?Math.max(0,Math.min(500,Math.floor(v))):0);
 if(typeof s.v4.livretA!=='number')s.v4.livretA=0;
 if(!s.v4.dca||typeof s.v4.dca!=='object')s.v4.dca={active:false,asset:listedCount,amount:50};
 ensureExt();
 runEnsure();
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
