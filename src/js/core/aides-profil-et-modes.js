const initMarket = definitions => definitions.map(d=>({
 price:d.base,fund:d.base,pressure:0,history:[d.base],alert:0,candles:[],tradeVolume:0
}));
const defaultProfile=()=>({name:'',group:'Groupe Horizon',logo:'◆',country:0,mode:'normal'});
const newOffice=country=>({name:'',country,capital:0,cost:0,price:1,production:0,marketing:0,product:0,branches:0,
 inventory:0,supplier:-1,exportTo:-1,efficient:false,green:false,division:'Production',autoHR:false,loan:0});
const newProperty=country=>({country,insured:false,manager:false,ready:0,tenant:100});
const presets=['Ressources humaines','Marketing','Finance','Production','Recherche','Logistique','Direction générale'];
const modes=()=>difficulty[s.profile.mode];
const licensed=i=>jobs[i].diploma===undefined||jobs[i].diploma<0||s.diplomas[jobs[i].diploma];
const salary=i=>round(jobs[i].pay*modes().pay*(1+s.skills[1]*.08+s.prestige*.025)*(s.contract===i?.11+1:1));
const branchFee=b=>b.office.branches*.045;
const businessName=(b,i)=>b?.office?.name||companies[i].name;
const regionOfCountry=c=>regions.findIndex(([,idx])=>idx.includes(c));
const lobbyBonus=c=>s.v4?.lobby?.[c]>s.t?.06:0;
const effectiveTax=c=>{
 const idx=countries.indexOf(c);
 return clip(c.tax+(activeEvent()?.[7]??.18)-.18+(s.profile.mode==='hardcore'?.06:0)-lobbyBonus(idx),.05,.46);
};
const minePower=()=>1+s.farms*.45;
const miningDifficulty=()=>1+s.t/72000+s.rig*.025;
const mineableCoins=()=>assets.map((d,i)=>i).filter(i=>assets[i].crypto&&assets[i].ticker!=='IPOCO');
const frCount=i=>s.v4?.franchise?.[i]||0;
const franchiseCost=(b,n)=>round(20000*b.level*(1+n));
const franchiseRoyalty=(b,i,f)=>{const n=frCount(i);return n?f.revenue*.06*n*(1-clip(b.stress/100,0,.5)):0;};
const saasCap=b=>30+12*b.level;
const saasIncome=(b,i,f)=>b.saas&&b.subs?f.revenue*.25*clip(b.subs/saasCap(b),0,1):0;
const updateSubs=b=>{const cap=saasCap(b),subs=b.subs||0;b.subs=clip(subs+(cap-subs)*.004*(1+clip(b.rep,0,75)/100)-subs*.0008,0,cap);};
const coinHash=i=>.7+((i*37)%100)/100*.9;
const bestMineCoin=()=>{let best=stocks.length,score=-1;mineableCoins().forEach(i=>{if(s.market[i].alert!==0)return;const v=s.market[i].price/coinHash(i);if(v>score){score=v;best=i;}});return best;};
const mineTarget=()=>{const i=s.mineCoin;if(i==='auto')return bestMineCoin();return Number.isInteger(i)&&mineableCoins().includes(i)?i:stocks.length;};
const projectAvailable=i=>i!==customAsset||!!s.coinName;
const assetName=i=>i===customAsset?s.coinName:assets[i].name;

