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
