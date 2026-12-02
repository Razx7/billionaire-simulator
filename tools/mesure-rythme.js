/* Mesure du rythme : un « robot » réinvestit tout dans la société au meilleur retour (sans salariés, sans bourse ni immobilier : borne basse).
   Affiche les heures de jeu (vitesse ×1) pour atteindre chaque fortune. Usage : node tools/mesure-rythme.js [index.html] [paliers, ex. 1e7,1e9,1e10] [rang de dynastie] [sans] ; ≈ 2,5 min.
   Avec un rang : la partie démarre à ce rang (thème de dynastie tiré de la graine) ; « sans » neutralise le thème pour comparer. */
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+(require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','index.html'))));await p.waitForSelector('html[data-ready]');
const R=await p.evaluate(([TG,RANK,OFF])=>{
 offlineRunning=true;s=fresh();s.seed=123;s.cash=1000;session=true;s.paused=true;s.profile.mode='normal';ensureV4();
 if(RANK>0){s.prestige=RANK;ensureV4();if(OFF)dynThemeBoost=()=>1;}
 const marks={},targets=TG,t0=performance.now();let nb=0;
 const best=()=>{let bi=-1,bs=0;
  for(let i=0;i<companyCatalog.length;i++){const k=freeCompany(i);if(k===undefined)continue;if(companyCatalog[i][3]!==undefined&&!s.tech[companyCatalog[i][3]])continue;
   if(s.t<permitSeconds(companyCatalog[i][1]))continue;
   const cost=companyCost(i,0);if(cost>s.cash)continue;
   const f=businessFinance({level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(0),cost}},i);const sc=f.net/cost;if(sc>bs){bs=sc;bi=i;}}
  return bi;};
 while(s.t<2e7&&Object.keys(marks).length<targets.length){
  for(let k=0;k<30;k++)step();
  for(let n=0;n<8;n++){const i=best();if(i<0)break;try{buyBusiness(freeCompany(i),0);nb++;}catch(e){break;}}
  const w=worth();for(const t of targets)if(!(t in marks)&&w>=t)marks[t]=Math.round(s.t/3600*10)/10;
  if(performance.now()-t0>150000)break;
 }
 return {rang:s.prestige,theme:RANK>0?(OFF?'aucun':DYN_THEMES[dynThemeOf()][0]):'-',marksHeures:marks,t:s.t,nb,worth:worth(),ms:Math.round(performance.now()-t0)};
},[(process.argv[3]||'1e7,1e9,1e10,1e11,1e12').split(',').map(Number),+(process.argv[4]||0),process.argv[5]==='sans']);
console.log(JSON.stringify(R));await b.close();})();
