const aiX=()=>aiLab().x;
const aiNews=(title,text,tone='bad')=>{const x=aiX();x.news.unshift([s.t,aiClean(text,180)]);if(x.news.length>8)x.news.length=8;aiLog(title,text,tone);};
const aiLineLive=(e,L)=>e.models.find(m=>m.status==='live'&&m.line===L);
const aiBoost=()=>{const e=s.v4&&s.v4.x5;return e&&e.x&&e.x.rivBoost.until>s.t?e.x.rivBoost.add:0;};
const aiTrainEff=e=>(e.x.bt.eff>s.t?1.4:1)*(1+.05*e.x.bt.perm);
const aiOwnChip=g=>{const c=aiLab().x.chip;return c.phase===2&&c.gen===g;};
const aiFabDown=()=>{const c=aiLab().x.chip;return c.phase===2&&aiH(925,Math.floor(s.t/AI_Q),c.partner)<AI_PARTNERS[c.partner][3];};
function aiStarSal(st){return aiSalary('res')*(1.6+.5*st.skill)*st.sal;}
const aiStarCost=e=>sum(e.x.stars,st=>aiStarSal(st));
const aiStarEq=e=>sum(e.x.stars,st=>st.skill*.6);
function aiInfraValue(e){return sum(e.dcs,d=>d.cost*Math.max(.4,1-.06*Math.max(0,(s.t-d.built)/AI_YEAR)))+sum(e.dcs,d=>sum(d.chips,(n,g)=>n*aiChipBase(g)*.4));}
function aiValuation(e){
 const x=e.x, rev=e.fin.ema*360, prof=Math.max(0,(e.fin.ema-x.costEma)*360), live=aiLive(e);
 const v=aiInfraValue(e)+rev*(live&&live.q>=aiFront()-8?1:.4)+3*prof;
 return Math.max(0,v*(x.fund.ipo?x.fund.px:1));
}
const aiMood=()=>.85+.3*aiH(910,Math.floor(s.t/AI_Q),1);

/* ---------- Marché : demande par gamme, prix, contrats ---------- */
function aiMarket(e,F,rem){
 const x=e.x, rep=.7+.007*e.rep, leak=e.leakUntil>s.t?.75:1, sc=x.scandalUntil>s.t?.7:1, war=x.war.until>s.t?x.war.mul:1, pm=x.pricing.mul, mode=x.pricing.mode;
 const slope=mode===1?10:7, el=mode===1?1:1.8, pf=mode===1?.88:1;
 const rows=[];let need=0;
 for(let L=0;L<5;L++){
  const m=aiLineLive(e,L);
  if(!m||m.open){rows.push({L,m,D:0,need:0,price:0});continue;}
  const exc=x.contracts.some(c=>c.line===L&&c.excl&&c.until>s.t)?.3:1;
  const D=aiDemand()*AI_LINES[L][1]*aiShare2(m.q,F+AI_LINES[L][3],slope)*rep*leak*sc*Math.pow(pm,-el)*exc;
  rows.push({L,m,D,need:D/m.eff,price:aiPrice()*AI_LINES[L][2]*pm*war*pf});need+=D/m.eff;
 }
 const ratio=need>0?Math.min(1,rem/need):0;
 return {rows,need,ratio,used:need*ratio,rev:sum(rows,r=>r.D*ratio*r.price)};
}
const aiShare2=(q,F,k)=>1/(1+Math.exp(-(q-F)/k));
function aiB2B(e,cmp){
 const x=e.x;let rem=cmp.infer,rev=0,pen=0;
 for(const c of x.contracts.slice()){
  if(c.until<=s.t){x.contracts.splice(x.contracts.indexOf(c),1);e.rep=clip(e.rep+2,0,100);x.stats.contracts++;aiLog('Contrat honoré',AI_CLIENTS[c.client][0]+' : contrat '+AI_LINES[c.line][0].toLowerCase()+' mené à son terme (+2 de réputation, '+compact(c.rev)+' encaissés).','good');continue;}
  const m=aiLineLive(e,c.line), ok=m&&m.q>=c.qmin&&(!c.excl||!m.open);
  const take=ok?Math.min(rem,c.uc):0;rem-=take;rev+=take*c.price;c.rev=round(c.rev+take*c.price);
  const miss=c.uc-take;
  if(miss>c.uc*.05){
   pen+=miss*c.price*1.5;c.fail++;e.rep=clip(e.rep-.15,0,100);
   if(c.fail>=15){pen+=c.uc*c.price*20;e.rep=clip(e.rep-4,0,100);x.stats.lost++;x.contracts.splice(x.contracts.indexOf(c),1);aiLog('Contrat résilié',AI_CLIENTS[c.client][0]+' rompt le contrat : disponibilité insuffisante pendant 15 jours (pénalité '+compact(c.uc*c.price*20)+').','bad');}
  }else c.fail=0;
 }
 return {rev,rem,pen};
}
function aiGenOffers(e,F,mb){
 const out=[], n=2+(e.rep>60?1:0);
 for(let k=0;k<n;k++){
  const L=Math.floor(aiH(960+k,mb,1)*5), h=aiH(965+k,mb,2), excl=aiH(970+k,mb,3)<.35?1:0;
  out.push({id:mb*10+k+1,line:L,client:Math.floor(aiH(975+k,mb,4)*AI_CLIENTS.length),qmin:Math.round(clip(F+AI_LINES[L][3]-6+10*h,10,95)),uc:Math.max(20,Math.round(aiDemand()*AI_LINES[L][1]*(.03+.08*aiH(980+k,mb,5)))),prem:+(1.35+.35*h+(excl?.25:0)).toFixed(2),dur:[180,360,720][Math.floor(aiH(985+k,mb,6)*3)],excl,exp:s.t+30*DAY});
 }
 return out;
}

