/* ===== Énergie propre : centrales du joueur (état, calcul, effets) — page : energie/page.js, modèles 3D : energie/modeles-3d.js =====
   Six types de centrales (NRG_T). Chaque jour de jeu, la production (MWh) est comparée à la consommation du groupe, estimée à partir
   des frais d'énergie réels : part énergie des frais fixes des sociétés (terme .24 × prix pays dans businessFinance), frais de minage,
   électricité des labos d'IA (aiEnergyCost). Prix de référence : 110 €/MWh × prix du pays × conjoncture de l'énergie.
   Couverture = production / consommation (≤ 1). Les frais d'énergie sont multipliés par nrgCut() = 1 − 60 % × couverture
   (le réseau, le transport et les pointes restent payés). Le surplus est revendu à 55 % du prix ; entretien annuel (% du prix d'achat)
   et combustible du gaz payés chaque jour. Solaire et éolien varient selon une météo du jour tirée par hash32 (aucun rng()).
   ESG : + jusqu'à 8 points selon la part propre couverte, − jusqu'à 6 pour le gaz. Revente d'une centrale : 60 % du prix.
   État : s.v4.nrg = {n:[6 entiers], saved, sold, cost, hist:[[prod,dem], … 30 jours]}, assaini sur place par ensureNrg.
   Tout est neutre en x6Legacy (nrgCut() = 1, aucun flux, valeur 0, ESG inchangé). */
const NRG_T=[
 {id:'sol',name:'Ferme solaire',short:'Solaire',price:1.5e6,mw:4,cf:.21,esg:1,maint:.012,max:60,req:-1,col:'#ffc94a',
  txt:'Peu chère et propre, mais dépend du soleil : la production varie chaque jour.'},
 {id:'eol',name:'Parc éolien',short:'Éolien',price:5e6,mw:12,cf:.34,esg:1,maint:.02,max:60,req:-1,col:'#7fd8ff',
  txt:'Bon rendement, irrégulier : certains jours sans vent, d’autres en tempête.'},
 {id:'hyd',name:'Barrage hydroélectrique',short:'Hydro',price:6e7,mw:90,cf:.48,esg:.8,maint:.015,max:8,req:-1,col:'#3f9bff',
  txt:'Production stable et propre. Peu de sites : 8 barrages au plus.'},
 {id:'gaz',name:'Centrale à gaz',short:'Gaz',price:2e7,mw:120,cf:.88,esg:-1.5,maint:.025,fuel:.42,max:20,req:-1,col:'#ff8a4c',
  txt:'Fiable et puissante, mais paie son combustible et abîme ton score ESG.'},
 {id:'nuc',name:'Réacteur nucléaire',short:'Nucléaire',price:6e8,mw:450,cf:.92,esg:.6,maint:.02,max:12,req:5,col:'#9cff6e',
  txt:'Très cher, très puissant, sans CO₂. Demande la recherche « Énergies renouvelables ».'},
 {id:'fus',name:'Réacteur à fusion',short:'Fusion',price:8e9,mw:3000,cf:.95,esg:1,maint:.03,max:5,req:6,col:'#d68bff',
  txt:'L’énergie des étoiles. Demande la recherche « Informatique quantique ».'}
];
const NRG_SAVE=.6, NRG_SELL=.55, NRG_RESALE=.6, NRG_HIST=30;
const NRG_Y=360;                        /* jours de jeu par an (entretien annuel → par jour) */
const nrgOn=()=>typeof x6Legacy==='undefined'||!x6Legacy;
function ensureNrg(){
 const e=s.v4.nrg&&typeof s.v4.nrg==='object'&&!Array.isArray(s.v4.nrg)?s.v4.nrg:(s.v4.nrg={});
 const n=Array.isArray(e.n)?e.n:[];
 e.n=NRG_T.map((t,k)=>SAN.int(n[k],0,t.max,0));
 e.saved=SAN.num(e.saved,0,1e18,0);e.sold=SAN.num(e.sold,0,1e18,0);e.cost=SAN.num(e.cost,0,1e18,0);
 e.hist=(Array.isArray(e.hist)?e.hist:[]).filter(h=>Array.isArray(h)&&h.length===2).slice(-NRG_HIST).map(h=>[SAN.num(h[0],0,1e15,0),SAN.num(h[1],0,1e15,0)]);
}
const nrg=()=>{if(!s.v4.nrg)ensureNrg();return s.v4.nrg;};
const nrgUnits=()=>nrg().n.reduce((a,b)=>a+b,0);
/* prix de référence de l'électricité (€/MWh) dans le pays du joueur */
const nrgPrice=()=>110*place(s.profile.country).energy*clip(s.macroData.energy||1,.5,3);
const nrgDay=()=>Math.floor(s.t/DAY);
/* météo du jour (facteur multiplicatif du facteur de charge) : solaire 0,45-1,55 ; éolien 0,25-1,75 */
function nrgWeather(k,d=nrgDay()){
 if(k===0)return .45+1.1*hash32(d,1,77);
 if(k===1)return .25+1.5*hash32(d,2,77);
 return 1;
}
const nrgUnitMWh=(k,d)=>NRG_T[k].mw*NRG_T[k].cf*nrgWeather(k,d)*24;
function nrgProd(d){const n=nrg().n;return NRG_T.map((t,k)=>n[k]*nrgUnitMWh(k,d));}

/* consommation brute (avant économie) en € par jour de jeu, par poste */
let nrgRaw=false,nrgDirty=true,nrgCutVal=1,nrgState=null;
function nrgDemandEur(){
 nrgRaw=true;
 try{
  let biz=0,mine=0,ai=0;
  s.businesses.forEach((b,i)=>{if(!b)return;const c=place(b.office.country),f=businessFinance(b,i),e=.24*c.energy;biz+=f.fixed*e/(.76+e)*DAY;});
  if(s.rig>0)mine=miningFee()*DAY;
  if(typeof aiEnergyCost==='function'&&s.v4.x5&&Array.isArray(s.v4.x5.dcs)&&s.v4.x5.dcs.length)ai=aiEnergyCost(s.v4.x5);
  return {biz,mine,ai,total:biz+mine+ai};
 }finally{nrgRaw=false;}
}
/* état complet du jour : consommation, production, couverture, flux en € (mis en cache, recalculé chaque jour et après un achat) */
function nrgCalc(){
 const P=nrgPrice(),dem=nrgDemandEur(),demMWh=dem.total/P,prod=nrgProd(),prodMWh=prod.reduce((a,b)=>a+b,0),n=nrg().n;
 const cover=demMWh>0?Math.min(1,prodMWh/demMWh):(prodMWh>0?1:0),surplus=Math.max(0,prodMWh-demMWh);
 const saved=dem.total*NRG_SAVE*cover,sold=surplus*P*NRG_SELL;
 const maint=NRG_T.reduce((a,t,k)=>a+n[k]*t.price*t.maint/NRG_Y,0),fuel=n[3]*nrgUnitMWh(3)*P*(NRG_T[3].fuel||0);
 const clean=prodMWh>0?(prodMWh-prod[3])/prodMWh:0;
 return nrgState={P,dem,demMWh,prod,prodMWh,cover,surplus,saved,sold,maint,fuel,net:saved+sold-maint-fuel,clean,day:nrgDay()};
}
function nrgRefresh(){
 if(!nrgOn()){nrgCutVal=1;nrgState=null;return;}
 const st=nrgCalc();nrgCutVal=nrgUnits()?1-NRG_SAVE*st.cover:1;nrgDirty=false;
}
/* facteur appliqué aux frais d'énergie (sociétés, minage, IA) — 1 sans centrale, en x6Legacy et pendant la mesure */
function nrgCut(){
 if(nrgRaw||!nrgOn()||!s.v4||!s.v4.nrg||!nrgUnits())return 1;
 if(nrgDirty||!nrgState||nrgState.day!==nrgDay())nrgRefresh();
 return nrgCutVal;
}
/* chaque jour : revente du surplus, entretien, combustible ; historique */
function nrgDaily(){
 if(!nrgOn()||!s.v4.nrg)return;
 const e=nrg();if(!nrgUnits()){e.hist=[];return;}
 nrgRefresh();const st=nrgState;
 if(st.sold>0)give(st.sold);
 const out=st.maint+st.fuel;if(out>0)s.cash=round(Math.max(0,s.cash-out));
 e.saved=Math.min(1e18,e.saved+st.saved);e.sold=Math.min(1e18,e.sold+st.sold);e.cost=Math.min(1e18,e.cost+out);
 e.hist.push([st.prodMWh,st.demMWh]);if(e.hist.length>NRG_HIST)e.hist.splice(0,e.hist.length-NRG_HIST);
}
/* valeur de revente des centrales, comptée dans la fortune */
function nrgWorth(){if(!nrgOn()||!s.v4||!s.v4.nrg)return 0;const n=s.v4.nrg.n;return NRG_T.reduce((a,t,k)=>a+(n[k]||0)*t.price*NRG_RESALE,0);}
/* ESG : part propre couverte (jusqu'à +8), gaz (jusqu'à −6) */
function nrgEsg(){
 if(!nrgOn()||!s.v4||!s.v4.nrg||!nrgUnits())return 0;
 const st=nrgState||nrgCalc(),gas=st.prodMWh>0?st.prod[3]/st.prodMWh:0;
 return 8*st.cover*st.clean-6*st.cover*gas;
}
{const _esg=computeESG;computeESG=function(){const v=_esg();const d=nrgEsg();return d?Math.round(clip(v+d,0,100)):v;};}
const nrgLocked=k=>NRG_T[k].req>=0&&!s.tech[NRG_T[k].req];
Object.assign(actions,{
 nrgBuy:(k,q)=>{
  if(!nrgOn())throw Error('Indisponible dans ce mode.');
  const t=NRG_T[k];if(!t)throw Error('Centrale inconnue.');
  if(nrgLocked(k))throw Error('Recherche requise : '+techs[t.req][0]+'.');
  const e=nrg(),c=Math.max(1,Math.min(q||1,t.max-e.n[k]));
  if(e.n[k]>=t.max)throw Error('Maximum atteint ('+t.max+').');
  requireCash(t.price*c);e.n[k]+=c;nrgDirty=true;nrgRefresh();
  notice((c>1?c+' × ':'')+t.name+' · en service','good');
 },
 nrgSell:k=>{
  const t=NRG_T[k],e=nrg();if(!t||!e.n[k])throw Error('Aucune centrale à revendre.');
  if(typeof confirmOp==='function'&&!confirmOp('Revendre une unité « '+t.name+' » pour '+compact(t.price*NRG_RESALE)+' ?'))return;
  e.n[k]--;give(t.price*NRG_RESALE);nrgDirty=true;nrgRefresh();
 }
});
onEnsure(ensureNrg);onDay(nrgDaily);onWorth(nrgWorth);
