/* Mesure du rythme avec le démarrage réel (0 €, carrière) : un robot accepte des contrats, passe diplômes et promotions, active l'acceptation automatique,
   puis achète/améliore les sociétés au meilleur rendement (réserve : 15 jours de frais de vie). Affiche les heures de jeu (×1) pour 1, 10 et 100 M€.
   Usage : node tools/mesure-carriere.js MODE [heures max] [tous les N jours] [achats par visite] [none|immo|acq|bulk|rv]
     « rv » : chaque achat = un clic sur « Réinvestir » (jusqu'à 20 opérations) + grands rachats.
     ex. « relax 12 1 20 » = joueur optimal (chaque jour, 20 achats) ; « normal 12 10 5 acq » = joueur « humain » (5 achats toutes les 5 min) + grands rachats.
   Indique aussi les jours entre 10 et 100 M€ où plus de 30 % de la fortune dort en liquidités, et la taille des achats dans cette phase. */
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'..','index.html'));await p.waitForSelector('html[data-ready]');
const R=await p.evaluate(([MODE,TG,LIM,ACT])=>{
 offlineRunning=true;s=fresh();s.seed=123;s.cash=0;session=true;s.paused=true;s.profile.mode=MODE;ensureV4();
 const marks={},t0=performance.now(),log=[];let nb=0,nu=0,firstContract=null,autoAt=null,sampled={};
 const reserve=()=>x6LifeCost()*15;
 const bestBuy=(budget)=>{let bi=-1,bs=0;
  for(let i=0;i<companyCatalog.length;i++){const k=freeCompany(i);if(k===undefined)continue;if(companyCatalog[i][3]!==undefined&&!s.tech[companyCatalog[i][3]])continue;
   if(s.t<permitSeconds(companyCatalog[i][1]))continue;const cost=companyCost(i,0);if(cost>budget)continue;
   const f=businessFinance({level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(0),cost}},i);const sc=f.net/cost;if(sc>bs){bs=sc;bi=i;}}
  return [bi,bs];};
 const bestUp=(budget)=>{let bi=-1,bs=0;
  s.businesses.forEach((bz,i)=>{if(!bz||bz.level>=20)return;let c;try{c=upgradePrice(bz,i);}catch(e){return;}if(c>budget)return;
   const f0=businessFinance(bz,i).net,f1=businessFinance({...bz,level:bz.level+1},i).net;const sc=(f1-f0)/c;if(sc>bs){bs=sc;bi=i;}});
  return [bi,bs];};
 let blockedDays=0,daysIn=0,day=0,tx=[];const EVERY=+(ACT[0]),MAXN=+(ACT[1]),IMMO=ACT[2]==='immo',ACQ=ACT[2]==='acq'||ACT[2]==='bulk'||ACT[2]==='rv',RV=ACT[2]==='rv',BULK=ACT[2]==='bulk';let na=0;let ne=0;
 while(s.t<LIM*3600){
  for(let k=0;k<DAY;k++)step();
  const x=x6();
  // carrière
  if(!x.auto){try{actions.x6Auto();autoAt=autoAt??s.t;}catch(e){}}
  if(!x.auto){const ok=x.board.filter(o=>o.g<=x.lvl).sort((a,b)=>b.value/b.effort-a.value/a.effort);
   while(ok.length&&x.active.length<X6_SLOTS[x.lvl]){try{x6Accept(ok.shift().id,true);firstContract=firstContract??s.t;}catch(e){break;}}}
  try{actions.x6Promote();}catch(e){}
  if(!s.training&&x.lvl<5){const d=X6_DIP[x.lvl+1];if(d>=0&&!s.diplomas[d]&&s.cash>diplomas[d][1]+reserve()){try{actions.train(d);}catch(e){}}}
  day++;if(day%EVERY===0){
  let budget=s.cash-reserve();
  if(ACQ&&typeof acqState==='function'){const v=acqState();for(let q=0;q<2;q++){let bj=-1;v.offers.forEach((o,j)=>{if(o.p<=budget&&(bj<0||o.p>v.offers[bj].p))bj=j;});if(bj<0)break;try{actions.acqBuy(bj);na++;}catch(e){break;}budget=s.cash-reserve();}}
  if(IMMO&&worth()>=1e7){for(let q=0;q<3;q++){let bi=-1,bp=0;s.estates.forEach((e,i)=>{const pr=estatePrice(i);if(!e&&pr<=budget&&pr>bp){bp=pr;bi=i;}});if(bi<0)break;try{actions.buyEstate(bi);ensureV4();actions.lease(bi);ne++;}catch(e){break;}budget=s.cash-reserve();}}
  if(RV){for(let n=0;n<MAXN;n++){const c0=s.cash,w0=worth();try{actions.reinvest();nb++;}catch(e){break;}if(w0>=1e7&&w0<1e8)tx.push((c0-s.cash)/w0);}budget=0;}
  for(let n=0;n<MAXN&&budget>0;n++){const c0=s.cash;const [i,sc]=bestBuy(budget),[u,su]=bestUp(budget);
   try{ if(i>=0&&sc>=su){buyBusiness(freeCompany(i),0);nb++;} else if(u>=0){actions.upgrade(u);nu++;if(BULK)for(let z=0;z<19;z++){try{if(upgradePrice(s.businesses[u],u)>s.cash-reserve())break;actions.upgrade(u);nu++;}catch(e){break;}}} else break; }catch(e){break;}
   const w0=worth();if(w0>=1e7&&w0<1e8)tx.push((c0-s.cash)/w0);budget=s.cash-reserve();}}
  const w=worth();
  for(const tw of [1e6,1e7,3e7,1e8])if(w>=tw&&!('roi'+tw in sampled)){const [a,sa]=bestBuy(1e15),[u,su]=bestUp(1e15);let er=0;s.estates.forEach((e,i)=>{if(e&&e.lease){const f=estateFinance(e,i);er=Math.max(er,(f.rent-f.fee)/estateValue(e,i));}});sampled['roi'+tw]={achat:(sa*DAY*100).toFixed(3)+'%/j',amel:(su*DAY*100).toFixed(3)+'%/j',immo:(er*DAY*100).toFixed(3)+'%/j',cashFlowJ:compact(sum(s.businesses,(b,i)=>b?businessFinance(b,i).net:0)*DAY)};}
  for(const t of TG)if(!(t in marks)&&w>=t)marks[t]=Math.round(s.t/3600*100)/100;
  if(w>=1e7&&w<1e8){daysIn++;if(s.cash>.3*w)blockedDays++;}
  for(const h of [.25,.5,1,1.5,2,3,4,6,8,10])if(!(h in sampled)&&s.t>=h*3600)sampled[h]={w:compact(w),cash:compact(s.cash),dette:compact(x.arrears||0),lvl:x.lvl,soc:s.businesses.filter(Boolean).length};
  if(Object.keys(marks).length===TG.length)break;
  if(performance.now()-t0>LIM*40000)break;
 }
 return {mode:MODE,heures:marks,premierContrat:firstContract&&Math.round(firstContract/60)+' min',autoAt:autoAt&&Math.round(autoAt/60)+' min',
  achats:nb,rachats:na,immo:ne,tx10a100:tx.length,tailleMed:tx.length?(tx.sort((a,b)=>a-b)[tx.length>>1]*100).toFixed(3)+' %':'-',tailleMax:tx.length?(tx[tx.length-1]*100).toFixed(2)+' %':'-',ameliorations:nu,jours10a100:daysIn,joursCash30pc:blockedDays,points:sampled,t:Math.round(s.t/36)/100,ms:Math.round(performance.now()-t0)};
},[process.argv[2]||'normal',[1e6,1e7,1e8],+(process.argv[3]||12),[process.argv[4]||1,process.argv[5]||20,process.argv[6]]]);
console.log(JSON.stringify(R,null,0));await b.close();})();
