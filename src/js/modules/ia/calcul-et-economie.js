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
 return p*(typeof nrgCut==='function'?nrgCut():1);   /* centrales du joueur (energie/etat-et-calcul.js) */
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

onWorth(x5Worth);
