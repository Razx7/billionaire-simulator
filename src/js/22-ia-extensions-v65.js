/* ================= IA v6.5 : gammes, open source, clients pro, finance, vedettes, rivaux actifs, puces maison, sécurité, percées ================= */
const AI_LINES=[['Texte',1,1,0,'assistants, rédaction, service client'],['Image',.45,.9,-4,'création visuelle et vidéo'],['Code',.55,1.1,-2,'développement logiciel'],['Santé',.35,1.35,-6,'diagnostic et recherche médicale'],['Finance',.3,1.5,-5,'analyse, risque, conformité']]; /* nom, poids du marché, prix ×, écart de niveau du marché (points), description */
const AI_LINE_DQ=[[1,1,1,1,1],[1.1,.9,.95,1,1],[1,1,1,1.4,1],[.6,1.1,1.25,1,1],[.7,1.25,1,1,1.05]]; /* multiplicateur de qualité des données par source : web, licence, annotation, synthétique, groupe */
const AI_LINE_SYN=[.4,.4,.6,.35,.3];
const AI_LINE_LAW=[1,1.3,1,3,1.5]; /* sensibilité aux procès sur les données web */
const AI_LINE_RISK=[1,1,1,1.4,1.4]; /* sensibilité aux incidents d’usage détourné */
const AI_CLIENTS=[['Banque Meridian',0],['Groupe Aveline',0],['Ministère du Numérique',1],['Hôpitaux Unis du Nord',1],['Logistik Europe',0],['Agence de Défense Civile',1],['Studio Lumière',0],['Fonds Atlas',0],['Réseau Sud-Cités',1],['Kraftwerk Industries',0]];
const AI_FIRST=['Léa','Amir','Chen','Sofia','Ivan','Nadia','Kenji','Clara','Omar','Elena','Tariq','Mei'], AI_LAST=['Martin','Okafor','Tanaka','Silva','Novak','Haddad','Larsen','Rossi','Kim','Dubois','Ivanova','Chaudhry'];
const AI_SPEC=['Texte','Image','Code','Santé','Finance','Sécurité'];
const AI_PARTNERS=[['Fonderie Asie-Pacifique',.62,1,.22,1.5],['Fonderie Europe',.72,1.1,.1,1],['Fonderie alliée (premium)',.85,1.25,.04,.8]]; /* nom, prix des puces maison (part du prix du marché), durée ×, risque de pénurie par trimestre, capacité × */
const AI_CHIPDEV={2:[14e6,540],3:[45e6,640],4:[140e6,760]}; /* génération : coût total, jours */
const AI_BUDGET=[['Économe',.7,.85],['Normal',1,1],['Intensif',1.5,1.35]]; /* nom, vitesse, coût */
const AI_RED=[.08,.18,.35];
let aiSel={line:0}, aiChipSel={gen:2,partner:1,budget:1};

/* ---------- Données de l’état (tout est assaini ici) ---------- */
function aiSanX(src){
 const num=(v,a,b,d)=>typeof v==='number'&&Number.isFinite(v)?clip(v,a,b):d, int=(v,a,b,d)=>Math.round(num(v,a,b,d));
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}, arr=(v,n)=>Array.isArray(v)?v.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const z=obj(src), big=1e15, x={};
 const pr=obj(z.pricing);x.pricing={mode:int(pr.mode,0,1,0),mul:Math.round(num(pr.mul,.6,1.6,1)*10)/10};
 const w=obj(z.war);x.war={until:num(w.until,0,1e12,0),mul:num(w.mul,.5,1,1)};
 const rb=obj(z.rivBoost);x.rivBoost={until:num(rb.until,0,1e12,0),add:num(rb.add,0,6,0)};
 x.rivB=int(z.rivB,-1,1e9,-1);x.offB=int(z.offB,-1,1e9,-1);x.candB=int(z.candB,-1,1e9,-1);x.buyB=int(z.buyB,-1,1e9,-1);x.lobB=int(z.lobB,-1,1e9,-1);
 x.news=arr(z.news,8).filter(o=>Array.isArray(o)).map(o=>[num(o[0],0,1e12,0),aiClean(o[1],180)]).filter(o=>o[1]);
 const offer=o=>({id:int(o.id,0,1e9,0),line:int(o.line,0,4,0),client:int(o.client,0,AI_CLIENTS.length-1,0),qmin:num(o.qmin,0,100,40),uc:num(o.uc,1,1e12,20),prem:num(o.prem,1,3,1.4),dur:int(o.dur,30,1440,360),excl:o.excl?1:0,exp:num(o.exp,0,1e12,0)});
 x.offers=arr(z.offers,4).map(offer);
 x.contracts=arr(z.contracts,4).map(o=>({...offer(o),price:num(o.price,0,1e12,1),until:num(o.until,0,1e12,0),fail:int(o.fail,0,1000,0),rev:num(o.rev,0,big,0)}));
 x.cseq=int(z.cseq,1,1e9,1);
 const f=obj(z.fund), bo=obj(f.buyout);
 x.fund={stake:int(f.stake,0,60,0),ipo:f.ipo?1:0,px:num(f.px,.2,8,1),rounds:int(f.rounds,0,1e6,0),lastRound:num(f.lastRound,-1e9,1e12,-1e9),buyout:{amt:num(bo.amt,0,big,0),until:num(bo.until,0,1e12,0),from:int(bo.from,0,4,0),cool:num(bo.cool,0,1e12,0)}};
 x.stars=arr(z.stars,6).map(o=>{const of=obj(o.offer);return {id:int(o.id,0,1e9,0),name:aiClean(o.name,30)||'Chercheur',spec:int(o.spec,0,5,0),skill:int(o.skill,1,5,2),sal:num(o.sal,.8,3,1),loy:num(o.loy,0,100,50),since:num(o.since,0,1e12,0),offer:o.offer&&typeof o.offer==='object'?{rival:int(of.rival,0,4,0),until:num(of.until,0,1e12,0)}:null};});
 x.cand=arr(z.cand,4).map(o=>({id:int(o.id,0,1e9,0),name:aiClean(o.name,30)||'Candidat',spec:int(o.spec,0,5,0),skill:int(o.skill,1,5,2)}));
 x.sseq=int(z.sseq,1,1e9,1);
 const c=obj(z.chip);x.chip={phase:int(c.phase,0,2,0),gen:int(c.gen,2,4,2),partner:int(c.partner,0,2,1),budget:int(c.budget,0,2,1),prog:num(c.prog,0,1,0),spent:num(c.spent,0,big,0),days:num(c.days,1,1e5,540),burn:num(c.burn,0,big,0),cp:int(c.cp,0,3,0),stall:int(c.stall,0,1e6,0)};
 const l=obj(z.lobby);x.lobby={lvl:int(l.lvl,0,2,0),until:num(l.until,0,1e12,0)};
 x.scandalUntil=num(z.scandalUntil,0,1e12,0);
 const b=obj(z.bt), ld=b.lead&&typeof b.lead==='object'?b.lead:null;
 x.bt={b:int(b.b,-1,1e9,-1),eff:num(b.eff,0,1e12,0),perm:int(b.perm,0,3,0),lead:ld?{cost:num(ld.cost,0,big,1e6),eta:num(ld.eta,0,1e12,0),until:num(ld.until,0,1e12,0),funded:ld.funded?1:0}:null};
 const r=z.ransom&&typeof z.ransom==='object'?z.ransom:null;
 x.ransom=r?{dc:int(r.dc,1,1e9,1),amt:num(r.amt,0,big,0),until:num(r.until,0,1e12,0)}:null;
 x.costEma=num(z.costEma,0,big,0);
 const st=obj(z.stats);x.stats={};for(const k of ['contracts','incidents','stars','rounds','breakthroughs','ransoms','lost'])x.stats[k]=int(st[k],0,1e9,0);
 return x;
}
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

/* ---------- Boucle quotidienne des nouvelles mécaniques ---------- */
function aiXDaily(e,cmp,F){
 const x=e.x, day=Math.floor(s.t/DAY), qb=Math.floor(s.t/AI_Q), mb=Math.floor(s.t/(DAY*30)), yrs=aiYears();
 const lives=e.models.filter(m=>m.status==='live'), best=aiLive(e);
 x.costEma=x.costEma?x.costEma*.95+e.fin.cost*.05:e.fin.cost;
 /* rivaux actifs */
 if(x.rivB!==mb){
  x.rivB=mb;
  if(mb>=6){
   const h=aiH(900,mb,1), i=Math.floor(aiH(901,mb,2)*5);
   if(h<.06){x.war={until:s.t+60*DAY,mul:+(.76+.12*aiH(902,mb,3)).toFixed(2)};aiNews('Guerre des prix',AI_RIV[i]+' casse ses prix : le marché baisse de '+Math.round((1-x.war.mul)*100)+' % pendant 60 jours.');}
   else if(h<.12){
    const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;
    if(best&&best.q>F+4){x.rivBoost={until:s.t+120*DAY,add:Math.min(4,cur+2.5)};aiNews('Rival : copie',AI_RIV[i]+' reproduit tes méthodes : la référence du marché gagne '+x.rivBoost.add.toFixed(1).replace('.',',')+' points pendant 120 jours.');}
    else{x.rivBoost={until:s.t+120*DAY,add:Math.min(4,cur+1.5)};aiNews('Rival : annonce',AI_RIV[i]+' dévoile un nouveau modèle : la référence du marché gagne '+x.rivBoost.add.toFixed(1).replace('.',',')+' points pendant 120 jours.');}
   }
  }
  if(mb>=4)x.offers=aiGenOffers(e,F,mb);
 }
 if(x.buyB!==qb){
  x.buyB=qb;
  const V=aiValuation(e);
  if(yrs>=2&&V>=40e6&&x.fund.buyout.amt<=0&&x.fund.buyout.cool<=s.t&&aiH(905,qb,1)<.12){
   const i=Math.floor(aiH(906,qb,2)*5);x.fund.buyout={amt:round(V*(1.25+.5*aiH(907,qb,3))),until:s.t+30*DAY,from:i,cool:0};
   aiNews('Offre de rachat',AI_RIV[i]+' propose de racheter ton laboratoire pour '+compact(x.fund.buyout.amt)+' (valable 30 jours).','info');
  }
 }
 if(x.fund.buyout.amt>0&&x.fund.buyout.until<=s.t){x.fund.buyout.amt=0;x.fund.buyout.cool=s.t+180*DAY;}
 x.offers=x.offers.filter(o=>o.exp>s.t);
 /* chercheurs vedettes */
 if(x.candB!==qb){x.candB=qb;x.cand=[0,1,2].map(k=>({id:qb*10+k+1,name:AI_FIRST[Math.floor(aiH(990+k,qb,1)*12)]+' '+AI_LAST[Math.floor(aiH(995+k,qb,2)*12)],spec:Math.floor(aiH(1000+k,qb,3)*6),skill:clip(2+Math.floor(aiH(1005+k,qb,4)*3.6),2,5)}));}
 for(const st of x.stars.slice()){
  if(st.offer){
   if(st.offer.until<=s.t){x.stars.splice(x.stars.indexOf(st),1);e.stats.poached++;
    const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;x.rivBoost={until:s.t+90*DAY,add:Math.min(4,cur+1)};
    aiNews('Vedette perdue',st.name+' rejoint '+AI_RIV[st.offer.rival]+'. Le rival progresse (+1 point de référence pendant 90 jours).');}
  }else{
   const p=.0010*(1.5-.012*st.loy)*(e.talent.pay>=2?.5:1)*(lives.some(m=>m.open)?.6:1);
   if(aiH(1010+st.id,day,1)<p){st.offer={rival:Math.floor(aiH(1011+st.id,day,2)*5),until:s.t+10*DAY};aiLog('Offre concurrente','« '+st.name+' » reçoit une offre de '+AI_RIV[st.offer.rival]+'. Tu as 10 jours pour réagir.','bad');}
  }
 }
 /* ouverture : réputation et communauté */
 for(const m of lives)if(m.open&&m.q>=F-6)e.rep=clip(e.rep+.06,0,100);
 /* investisseurs : cours de bourse, dividendes */
 if(x.fund.ipo){
  const z=(aiH(1020,day,1)+aiH(1021,day,2)+aiH(1022,day,3)-1.5)*2;
  const drift=(best?clip((best.q-F)/10,-1,1)*.0004:-.0004)+.00005;
  x.fund.px=clip(x.fund.px*Math.exp(drift+.012*z),.2,8);
 }
 if(x.fund.stake>0){
  const div=x.fund.stake/100*Math.max(0,e.fin.rev-e.fin.cost), pay=Math.min(s.cash,div);
  if(pay>0&&spend(pay)){journal('Dividendes IA',-round(pay),'Investisseurs');}
 }
 /* puces maison */
 const ch=x.chip;
 if(ch.phase===1){
  if(s.cash>=ch.burn&&spend(ch.burn)){
   ch.spent=round(ch.spent+ch.burn);ch.prog=Math.min(1,ch.prog+1/ch.days);ch.stall=0;
   const k=ch.cp+1;
   if(k<=2&&ch.prog>=k/3){ch.cp=k;if(aiH(920+ch.partner,qb*10+k,1)<AI_PARTNERS[ch.partner][3]*2){ch.prog=Math.max(0,ch.prog-.06);aiLog('Puce maison : échec d’un lot de test','Le prototype doit être repris : −6 % d’avancement.','bad');}}
   if(ch.prog>=1){ch.phase=2;aiNews('Puce maison prête','Ta puce '+AI_CHIPS[ch.gen][0]+' est validée : prix '+Math.round(AI_PARTNERS[ch.partner][1]*100)+' % du marché, sans pénurie ni contrôle des exportations, +12 % de puissance, −15 % de consommation.','good');}
  }else{ch.stall++;if(ch.stall===1)aiLog('Puce maison à l’arrêt','Trésorerie insuffisante pour financer la recherche : le projet est suspendu.','bad');}
 }
 /* sécurité : incidents d’usage détourné et lobbying */
 for(const m of lives){
  const starSec=Math.max(0,...x.stars.filter(st=>st.spec===5).map(st=>st.skill));
  const p=.00022*(1+m.q/60)*(m.open?2.2:1)*(1-.28*m.red)*(1-.12*e.talent.sec)*(1-.07*starSec)*AI_LINE_RISK[m.line]*(aiRegActive(3)&&aiRegActive(3).complied?.8:1);
  if(aiH(930+m.id,day,1)<p){
   const fine=round(Math.max(200000,e.fin.ema*(8+12*aiH(931+m.id,day,2))));
   x.scandalUntil=s.t+45*DAY;x.stats.incidents++;e.rep=clip(e.rep-(6+6*aiH(932+m.id,day,3)),0,100);e.fin.arrears=round(e.fin.arrears+fine);
   aiLog('Scandale : usage détourné',m.name+' a été utilisé à mauvais escient : −30 % de demande pendant 45 jours, amende '+compact(fine)+'.','bad');
   if(aiH(933+m.id,day,4)<.3&&!aiRegActive(3)){e.regs.unshift({type:3,until:s.t+AI_REG[3][1]*DAY,complied:0,fee:0,b:qb});if(e.regs.length>8)e.regs.length=8;aiLog('Nouvelle régulation',AI_REG[3][0]+' : le scandale accélère la réponse des autorités.','bad');}
   break;
  }
 }
 if(x.lobB!==qb){x.lobB=qb;if(x.lobby.until>s.t&&aiH(940,qb,1)<.06*x.lobby.lvl){x.lobby={lvl:0,until:0};e.rep=clip(e.rep-8,0,100);aiLog('Lobbying révélé','Ton activité d’influence est révélée par la presse : −8 de réputation, campagne terminée.','bad');}}
 /* percées de recherche */
 const hb=Math.floor(s.t/(DAY*180));
 if(x.bt.b!==hb){x.bt.b=hb;if(hb>=2&&!x.bt.lead&&aiH(950,hb,1)<.5){const eta=s.t+(90+Math.floor(150*aiH(951,hb,2)))*DAY;x.bt.lead={cost:round(1500000+e.fin.ema*40),eta,until:s.t+30*DAY,funded:0};aiLog('Piste de recherche','Une piste prometteuse sur l’efficacité d’entraînement apparaît. Financer : '+compact(x.bt.lead.cost)+' (offre valable 30 jours).','info');}}
 const ld=x.bt.lead;
 if(ld){
  if(!ld.funded&&ld.until<=s.t&&ld.eta>s.t){x.bt.lead=null;}
  else if(ld.eta<=s.t){
   if(ld.funded){
    if(aiH(952,hb,3)<Math.min(.85,.55+.01*e.talent.res)){x.bt.eff=s.t+360*DAY;x.bt.perm=Math.min(3,x.bt.perm+1);x.stats.breakthroughs++;aiLog('Percée de recherche','Ton équipe réussit : entraînement ×1,4 plus rapide pendant un an, et +5 % durable.','good');}
    else aiLog('Piste abandonnée','La recherche financée n’aboutit pas. L’argent est perdu.','bad');
   }else{const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;x.rivBoost={until:s.t+240*DAY,add:Math.min(4,cur+2)};aiNews('Percée chez un rival','Un concurrent a financé la piste que tu as laissée passer : la référence du marché gagne 2 points pendant 240 jours.');}
   x.bt.lead=null;
  }
 }
 /* cyberattaque */
 if(!x.ransom&&e.dcs.length&&aiH(960,day,9)<.0003*(1.8-.55*e.talent.sec)){
  const ready=e.dcs.filter(d=>aiReady(d)&&d.down<=s.t);
  if(ready.length){
   const d=ready[Math.floor(aiH(961,day,1)*ready.length)], days=7+Math.floor(18*aiH(962,day,2));
   d.down=s.t+days*DAY;e.stats.outages++;x.ransom={dc:d.id,amt:round(d.cost*.04+e.fin.ema*30),until:s.t+7*DAY};
   aiLog('Cyberattaque','Rançongiciel sur ton '+AI_TIERS[d.tier][0].toLowerCase()+' ('+place(d.country).name+') : hors service '+days+' j. Les pirates demandent '+compact(x.ransom.amt)+' pour une remise en service immédiate.','bad');
  }
 }
 if(x.ransom&&x.ransom.until<=s.t){x.ransom=null;}
}

/* ---------- Actions ---------- */
function aiMkModel(e,name,cls,line,kind,parent,C,eff,st){
 return {id:e.mseq++,name:aiClean(name,40),cls,status:'train',C,prog:0,startT:s.t,endT:0,q:0,est:0,dataV:st.V,dataQ:st.Q,synth:st.synth,web:st.web,launchT:0,revenue:0,regress:0,setbacks:0,nextCp:1,line,open:0,kind,parent,eff,red:0};
}
function aiRunQ(run,e){
 const noise=.93+.14*aiH(760+run.id,1,1);
 if(run.kind==='new'||!run.kind)return aiBaseQ(run.C,run.dataV,run.dataQ,e,run.line)*noise;
 const par=e.models.find(m=>m.id===run.parent), pq=par?par.q:30;
 if(run.kind==='refine'){
  const g=Math.max(1,(100-pq)*.11*aiTalentMult(e,run.line)/1.7)*(.7+.6*aiH(763+run.id,1,1));
  return pq+g-(par&&par.line!==run.line?6:0);
 }
 return pq-4-4*aiH(764+run.id,1,1);
}
Object.assign(actions,{
 aiTrain:c=>{
  const e=aiLab(), cl=AI_CLASSES[c], L=aiSel.line, st=aiDataStats(e,L), cmp=aiCompute();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  if(st.V<aiDuNeed(cl[1])*.25)throw Error('Il manque des données : au moins '+aiDuNeed(cl[1])*.25+' unités pour ce modèle.');
  const n=e.models.filter(m=>m.cls===c&&m.line===L).length+1;
  const m=aiMkModel(e,aiClean(e.id.name,16)+' '+AI_NAMES[(e.mseq*5+c)%12]+'-'+n+(L?' '+AI_LINES[L][0]:''),c,L,'new',0,cl[1],1,st);
  e.models.unshift(m);if(e.models.length>40)e.models.length=40;e.run=m.id;
  aiLog('Entraînement lancé',m.name+' : '+AI_CLASSES[c][0]+' · '+AI_LINES[L][0]+', environ '+Math.ceil(cl[1]/(cmp.train*aiTrainEff(e)))+' jours.','info');
 },
 aiRefine:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id)), cmp=aiCompute(), L=aiSel.line;
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être affiné.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  const C=Math.round(AI_CLASSES[m.cls][1]*.25), st={V:m.dataV,Q:m.dataQ,synth:m.synth,web:m.web};
  const r=aiMkModel(e,m.name.replace(/ [✦→].*$/,'')+(L!==m.line?' → '+AI_LINES[L][0]:' ✦'),m.cls,L,'refine',m.id,C,m.eff,st);
  e.models.unshift(r);if(e.models.length>40)e.models.length=40;e.run=r.id;
  aiLog('Affinage lancé',r.name+' : environ '+Math.ceil(C/(cmp.train*aiTrainEff(e)))+' jours, bien moins qu’un nouvel entraînement.','info');
 },
 aiDistill:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id)), cmp=aiCompute();
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être distillé.');
  if(m.cls<1)throw Error('Un modèle Nano ne peut pas être réduit davantage.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  const cls=m.cls-1, C=Math.round(AI_CLASSES[cls][1]*.3), st={V:m.dataV,Q:m.dataQ,synth:m.synth,web:m.web};
  const r=aiMkModel(e,m.name.replace(/ [✦→].*$/,'').slice(0,34)+' Lite',cls,m.line,'distill',m.id,C,1.8,st);
  e.models.unshift(r);if(e.models.length>40)e.models.length=40;e.run=r.id;
  aiLog('Distillation lancée',r.name+' : une version '+AI_CLASSES[cls][0].toLowerCase()+' moins chère à servir (×1,8), environ '+Math.ceil(C/(cmp.train*aiTrainEff(e)))+' jours.','info');
 },
 aiPublish:(id,open)=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||(m.status!=='eval'&&m.status!=='shelved'))throw Error('Ce modèle ne peut pas être publié.');
  const cert=aiRegActive(3);
  if(cert&&!cert.complied&&m.q>70)throw Error('Certification de sécurité requise pour publier un modèle de qualité supérieure à 70.');
  if(open&&e.x.contracts.some(c=>c.line===m.line&&c.excl&&c.until>s.t))throw Error('Un contrat exclusif est en cours sur cette gamme : un modèle ouvert ne peut pas le servir.');
  requireCash(round(AI_CLASSES[m.cls][2]*(open?.5:1)));
  const old=aiLineLive(e,m.line);if(old)old.status='retired';
  m.status='live';m.launchT=s.t;m.open=open?1:0;aiSynRefresh();
  aiLog(open?'Modèle ouvert au public':'Modèle publié',m.name+' est en ligne'+(open?' en open source (aucun revenu, mais réputation et talents)':'')+' (qualité réelle '+Math.round(m.q)+').','good');
 },
 aiOpenToggle:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||m.status!=='live')throw Error('Seul un modèle en ligne peut changer de licence.');
  if(!m.open&&e.x.contracts.some(c=>c.line===m.line&&c.excl&&c.until>s.t))throw Error('Un contrat exclusif est en cours sur cette gamme.');
  if(m.open){m.open=0;e.rep=clip(e.rep-3,0,100);aiLog('Modèle refermé',m.name+' repasse en licence commerciale : la communauté s’en souvient (−3 de réputation).','info');}
  else{m.open=1;aiLog('Modèle ouvert',m.name+' est désormais en open source.','good');}
 },
 aiRed:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être testé.');
  if(m.red>=3)throw Error('Tests de sécurité déjà au maximum.');
  requireCash(round(AI_CLASSES[m.cls][2]*AI_RED[m.red]));m.red++;
  aiLog('Tests de sécurité',m.name+' : niveau '+m.red+' sur 3 (incidents −'+Math.round(28*m.red)+' %).','good');
 },
 aiPriceSet:v=>{},
 aiOfferAccept:id=>{
  const e=aiLab(), x=e.x, o=x.offers.find(k=>k.id===Number(id));
  if(!o)throw Error('Offre expirée.');
  if(x.contracts.length>=4)throw Error('Quatre contrats maximum en même temps.');
  const m=aiLineLive(e,o.line);
  if(!m||m.q<o.qmin)throw Error('Il te faut un modèle en ligne de qualité '+o.qmin+' au moins dans la gamme '+AI_LINES[o.line][0]+'.');
  if(o.excl&&m.open)throw Error('Un contrat exclusif exige un modèle non ouvert.');
  x.offers.splice(x.offers.indexOf(o),1);
  x.contracts.push({id:x.cseq++,line:o.line,client:o.client,qmin:o.qmin,uc:o.uc,prem:o.prem,dur:o.dur,excl:o.excl,exp:0,price:aiPrice()*AI_LINES[o.line][2]*o.prem,until:s.t+o.dur*DAY,fail:0,rev:0});
  aiLog('Contrat signé',AI_CLIENTS[o.client][0]+' : '+aiN(o.uc)+' UC / jour de réserve pour '+aiDays(o.dur*DAY)+(o.excl?' (exclusif)':'')+'.','good');
 },
 aiContractEnd:id=>{
  const e=aiLab(), x=e.x, c=x.contracts.find(k=>k.id===Number(id));
  if(!c)throw Error('Contrat introuvable.');
  const pen=round(c.uc*c.price*30);requireCash(pen);
  x.contracts.splice(x.contracts.indexOf(c),1);e.rep=clip(e.rep-2,0,100);
  aiLog('Contrat rompu',AI_CLIENTS[c.client][0]+' : pénalité de rupture '+compact(pen)+'.','bad');
 },
 aiRaise:p=>{
  const e=aiLab(), f=e.x.fund, V=aiValuation(e);
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(s.t-f.lastRound<180*DAY)throw Error('Les investisseurs veulent du recul : une levée tous les 6 mois au plus.');
  if(f.stake+p>(f.ipo?60:45))throw Error('Tu ne peux pas céder plus de '+(f.ipo?60:45)+' % du laboratoire.');
  if(V<3e6)throw Error('Le laboratoire est trop petit pour intéresser des investisseurs.');
  const cash=round(V*aiMood()*p/100*.92);
  transferIn(cash);f.stake+=p;f.rounds++;f.lastRound=s.t;e.x.stats.rounds++;
  aiLog('Levée de fonds',p+' % du laboratoire cédés pour '+compact(cash)+' (valorisation '+compact(round(V*aiMood()))+'). Ils toucheront '+f.stake+' % des bénéfices.','good');
 },
 aiIPO:()=>{
  const e=aiLab(), f=e.x.fund, V=aiValuation(e);
  if(f.ipo)throw Error('Ton laboratoire est déjà coté.');
  if(aiYears()-e.id.since/AI_YEAR<3)throw Error('Il faut au moins 3 ans d’existence pour entrer en bourse.');
  if(V<60e6)throw Error('Valorisation minimale pour une introduction en bourse : '+compact(60e6)+'.');
  if(f.stake+20>60)throw Error('Trop de parts déjà cédées.');
  const cash=round(V*.2*.93);transferIn(cash);f.ipo=1;f.px=1;f.stake+=20;f.rounds++;e.x.stats.rounds++;f.lastRound=s.t;
  aiLog('Introduction en bourse','20 % du capital mis sur le marché : '+compact(cash)+' levés. Le cours du titre varie désormais chaque jour.','good');
 },
 aiBuyback:p=>{
  const e=aiLab(), f=e.x.fund;
  if(f.stake<p)throw Error('Les investisseurs ne détiennent que '+f.stake+' %.');
  const cost=round(aiValuation(e)*p/100*1.05);requireCash(cost);f.stake-=p;
  aiLog('Rachat de parts',p+' % rachetés pour '+compact(cost)+'.','info');
 },
 aiBuyoutOk:()=>{
  const e=aiLab(), f=e.x.fund;
  if(f.buyout.amt<=0)throw Error('Aucune offre en cours.');
  const cash=round(f.buyout.amt*(1-f.stake/100)), id=e.id, nm=id.name;
  transferIn(cash);
  s.v4.x5=defaultX5();Object.assign(aiDraft,{name:nm,shape:id.shape,sym:id.sym,bg:id.bg,fg:id.fg,ring:id.ring});
  ensureX5();notice(nm+' est racheté : '+compact(cash)+' encaissés. Tu peux fonder un nouveau laboratoire quand tu veux.','good');
 },
 aiBuyoutNo:()=>{const f=aiLab().x.fund;f.buyout.amt=0;f.buyout.cool=s.t+180*DAY;},
 aiStarHire:id=>{
  const e=aiLab(), x=e.x, c=x.cand.find(k=>k.id===Number(id));
  if(!c)throw Error('Candidat introuvable.');
  if(x.stars.length>=6)throw Error('Six vedettes au maximum.');
  const st={id:x.sseq++,name:c.name,spec:c.spec,skill:c.skill,sal:1,loy:40+Math.round(20*aiH(1030,x.sseq,1)),since:s.t,offer:null};
  requireCash(round(aiStarSal(st)*360*.5));
  x.cand.splice(x.cand.indexOf(c),1);x.stars.push(st);x.stats.stars++;
  aiLog('Vedette recrutée',st.name+' (spécialité '+AI_SPEC[st.spec].toLowerCase()+', niveau '+st.skill+') rejoint le laboratoire.','good');
 },
 aiStarCounter:id=>{
  const e=aiLab(), st=e.x.stars.find(k=>k.id===Number(id));
  if(!st||!st.offer)throw Error('Aucune offre à contrer.');
  requireCash(round(aiStarSal(st)*360*.5));st.sal=Math.min(3,st.sal*1.2);st.loy=Math.min(100,st.loy+25);st.offer=null;
  aiLog('Contre-offre acceptée',st.name+' reste dans ton laboratoire (salaire relevé).','good');
 },
 aiStarRelease:id=>{const e=aiLab(), i=e.x.stars.findIndex(k=>k.id===Number(id));if(i>=0){const st=e.x.stars[i];e.x.stars.splice(i,1);aiLog('Départ',st.name+' quitte le laboratoire.','info');}},
 aiChipStart:()=>{
  const e=aiLab(), c=e.x.chip, cs=aiChipSel, d=AI_CHIPDEV[cs.gen];
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(c.phase!==0)throw Error(c.phase===1?'Un projet de puce est déjà en cours.':'Tu as déjà conçu ta puce.');
  if(!d||!aiChipAvail(cs.gen))throw Error('Cette génération de puces n’est pas encore sortie.');
  if(e.talent.res<4)throw Error('Il faut au moins 4 chercheurs pour concevoir une puce.');
  const pt=AI_PARTNERS[cs.partner], bg=AI_BUDGET[cs.budget];
  const cost=d[0]*bg[2], days=Math.round(d[1]*pt[2]/bg[1]/(1+e.talent.res/60));
  Object.assign(c,{phase:1,gen:cs.gen,partner:cs.partner,budget:cs.budget,prog:0,spent:0,days,burn:round(cost/days),cp:0,stall:0});
  aiLog('Puce maison lancée','Conception d’une puce '+AI_CHIPS[cs.gen][0]+' avec '+pt[0]+' : environ '+aiDays(days*DAY)+' et '+compact(cost)+'.','info');
 },
 aiChipCancel:()=>{const c=aiLab().x.chip;if(c.phase!==1)throw Error('Aucun projet en cours.');c.phase=0;c.prog=0;aiLog('Projet de puce abandonné','Les '+compact(c.spent)+' déjà dépensés sont perdus.','bad');c.spent=0;},
 aiLeadFund:()=>{
  const e=aiLab(), l=e.x.bt.lead;
  if(!l||l.funded)throw Error('Aucune piste à financer.');
  requireCash(l.cost);l.funded=1;aiLog('Recherche financée','Résultat attendu dans environ '+aiDays(Math.max(0,l.eta-s.t))+'.','info');
 },
 aiRansomPay:()=>{
  const e=aiLab(), r=e.x.ransom;
  if(!r)throw Error('Aucune demande de rançon.');
  const d=e.dcs.find(k=>k.id===r.dc);requireCash(r.amt);if(d)d.down=0;e.x.ransom=null;e.x.stats.ransoms++;
  aiLog('Rançon payée','Remise en service immédiate de ton data center, mais les pirates savent désormais que tu paies.','info');
 },
 aiLobby:lvl=>{
  const e=aiLab(), x=e.x;
  if(x.lobby.until>s.t)throw Error('Une campagne d’influence est déjà en cours.');
  requireCash(round(lvl*(1500000+e.fin.ema*30)));x.lobby={lvl,until:s.t+360*DAY};
  aiLog('Campagne d’influence','Niveau '+lvl+' pendant un an : les nouvelles régulations sont '+(lvl*30)+' % moins probables.','info');
 }
});

function aiBuyData(k,qty){
 const e=aiLab();
 if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
 if(!(k>=0&&k<4))throw Error('Type de données inconnu.');
 qty=clip(Math.floor(qty),1,1e9);
 const cost=round(AI_DATA[k][1]*Math.pow(1.06,aiYears())*qty);
 requireCash(cost);e.data.vol[k]+=qty;e.data.spent=round(e.data.spent+cost);
}
function aiStarterCost(){
 const e=aiLab(), uc=Math.min(100,aiCloudCap()), cp=.7*aiPrice()*(1+.5*uc/aiCloudCap()), need=aiDuNeed(AI_CLASSES[0][1]);
 return round(60*(uc*cp+2*aiSalary('res'))+2*aiSalary('res')*360*.3+need*AI_DATA[1][1]*Math.pow(1.06,aiYears()));
}
function aiBuildCost(b){const w=countries[b.country].wage;return round(AI_TIERS[b.tier][2]*AI_COOL[b.cool][2]*Math.pow(w,.8));}

/* ---------- Pages ---------- */
const aiN=n=>compact(n).replace(/\s*€/,'').replace(/,00$/,'');
const aiDays=t=>{const d=Math.max(0,Math.ceil(t/DAY));return d>=360?(d/360).toFixed(1).replace('.',',')+' an'+(d>=720?'s':''):d+' j';};
const aiDraftSelects=(l,pre)=>{
 const sw=(id,label,cur)=>'<label>'+label+'<select id="'+id+'">'+AI_COLORS.map((c,i)=>'<option value="'+i+'"'+(i===cur?' selected':'')+'>'+['Or','Menthe','Ciel','Corail','Lilas','Orange','Crème','Nuit','Noir','Forêt','Rubis','Cobalt','Rose','Turquoise','Gris','Soleil'][i]+'</option>').join('')+'</select></label>';
 return '<div class="form-row">'+select('Forme','aiShape',AI_SHAPES.map((x,i)=>[i,x]),l.shape)+select('Symbole','aiSym',AI_SYMBOLS.map((x,i)=>[i,x]),l.sym)+sw('aiBg','Fond',l.bg)+sw('aiFg','Symbole (couleur)',l.fg)+sw('aiRing','Contour',l.ring)+'</div>';
};
function aiIdentityCard(){
 const e=aiLab(), l=aiIdent(), name=e.id.founded?e.id.name:(aiDraft.name||'Mon IA');
 return '<section class="card section"><h2>Identité'+(e.id.founded?'':' · à créer')+'</h2><div class="ai-ident">'+aiLogoSVG(l,name,112)
  +'<div>'+(e.id.founded?'<h3>'+esc(e.id.name)+'</h3>':entry('Nom de ton IA','aiName',aiDraft.name,'text','maxlength="24" placeholder="Ex. Prométhée Labs"'))
  +(e.id.founded?entry('Renommer','aiName',e.id.name,'text','maxlength="24"'):'')+'</div></div>'
  +aiDraftSelects(l)
  +'<div class="actions">'+button(aiShowCode?'Masquer le code':'Code de partage','aiCodeToggle')+'</div>'
  +(aiShowCode?'<p class="muted">Ce code décrit ton nom et ton logo. Tu pourras le donner à tes amis pour que ton IA apparaisse chez eux.</p><label>Ton code<input readonly id="aiCodeOut" value="'+esc(aiCode(l.name?l:{...l,name}))+'"></label>'
   +'<label>Importer un code<input id="aiCodeIn" placeholder="BSL1:…"></label><div class="actions">'+button('Importer','aiImport')+'</div>':'')
  +'</section>';
}
function aiLeague(){
 const e=aiLab(), live=aiLive(e), qs=aiRivals();
 const rows=AI_RIV.map((n,i)=>({name:n,q:qs[i],logo:aiRivalLogo(i),you:false}));
 if(e.id.founded)rows.push({name:e.id.name,q:live?live.q:0,logo:e.id,you:true,none:!live});
 for(const p of mpOthers())if(p.aiName&&p.aiQ>0)rows.push({name:p.aiName,q:p.aiQ,logo:mpLogo(p),you:false,friend:p.name});
 rows.sort((a,b)=>b.q-a.q);
 return '<section class="card section"><h2>Classement des laboratoires</h2><div class="table"><table><thead><tr><th>#</th><th>Laboratoire</th><th>Meilleur modèle (qualité)</th></tr></thead><tbody>'
  +rows.map((r,i)=>'<tr'+(r.you?' class="you"':'')+'><td>'+(i+1)+'</td><td><span class="ai-row">'+aiLogoSVG(r.logo,r.name,26)+'<strong>'+esc(r.name)+'</strong>'+(r.you?' <span class="pill">toi</span>':'')+(r.friend?' <span class="pill">'+esc(r.friend)+'</span>':'')+'</span></td><td>'+(r.none?'aucun modèle en ligne':r.q.toFixed(1).replace('.',','))+'</td></tr>').join('')+'</tbody></table></div>'
  +'<p class="muted">La qualité de référence du marché progresse avec le temps (aujourd’hui '+aiFront().toFixed(1).replace('.',',')+'). Un modèle qui n’est pas renouvelé perd des clients à mesure que les rivaux avancent.</p></section>';
}
function aiLogHtml(){
 const e=aiLab();
 return '<section class="card section"><h2>Journal du laboratoire</h2>'+(e.log.length?e.log.slice(0,10).map(([t,title,body,tone])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+'</small><h3 class="'+(tone==='bad'?'bad':tone==='good'?'good':'')+'">'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join(''):'<p class="muted">Rien à signaler.</p>')+'</section>';
}
/* ---------- Graphiques, alertes, parcours de démarrage ---------- */
function aiFutureFront(days){const e=s.v4.x5, b=e&&e.x.rivBoost.until>s.t+days*DAY?e.x.rivBoost.add:0;return Math.max(...AI_RIV.map((_,i)=>aiRivalQ(i,s.t+days*DAY)))+b;}
function aiMarketAt(cl,c,st,e){
 if(c.train<=0)return '—';
 const days=cl[1]/c.train, F=aiFutureFront(days), diff=aiBaseQ(cl[1],st.V,st.Q,e,aiSel.line)-F-AI_LINES[aiSel.line][3];
 return '≈ '+Math.round(F)+' <small class="'+(diff>=0?'good':'bad')+'">('+(diff>=0?'+':'−')+Math.abs(Math.round(diff))+' pour toi)</small>';
}
function aiChart(title,series,fmt){
 const e=aiLab(), n=e.hist.length;
 if(n<2)return '';
 const W=640,H=170,L=48,B=22,T=10,R=10;
 const vals=series.flatMap(sr=>sr.v.filter(x=>x!==null));
 let lo=Math.min(...vals), hi=Math.max(...vals);
 if(hi===lo)hi=lo+1;
 const pad=(hi-lo)*.08;lo=Math.max(0,lo-pad);hi+=pad;
 const X=i=>L+(W-L-R)*(i/(n-1)), Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 let g='';
 for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="var(--line)" stroke-width="1"/><text x="'+(L-6)+'" y="'+(y+4).toFixed(1)+'" text-anchor="end" font-size="10" fill="var(--muted)">'+fmt(v)+'</text>';}
 for(const k of [0,Math.floor((n-1)/2),n-1])g+='<text x="'+X(k).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="10" fill="var(--muted)">an '+(e.hist[k][0]/AI_YEAR).toFixed(1).replace('.',',')+'</text>';
 for(const sr of series){
  let d='',pen=false;
  sr.v.forEach((v,i)=>{if(v===null){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true;});
  if(d)g+='<path d="'+d+'" fill="none" stroke="'+sr.color+'" stroke-width="2.2" stroke-linejoin="round"/>';
 }
 return '<section class="card"><h3>'+esc(title)+'</h3><svg class="aichart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(title)+'">'+g+'</svg><p class="muted">'+series.map(sr=>'<span class="x6key" style="background:'+sr.color+'"></span>'+esc(sr.name)).join(' ')+'</p></section>';
}
function aiChartsCard(){
 const e=aiLab();
 if(e.hist.length<2)return '<section class="card section"><h2>Graphiques</h2><p class="muted">Les courbes apparaissent après quelques semaines de jeu (un point tous les 15 jours).</p></section>';
 const q=e.hist.map(h=>h[1]>0?h[1]:null), F=e.hist.map(h=>h[2]), fm=v=>aiN(v);
 return '<div class="x6grid section">'+aiChart('Qualité de ton modèle face au marché',[{name:'Ton modèle en ligne',color:'var(--accent)',v:q},{name:'Meilleur laboratoire du marché',color:'var(--red)',v:F}],v=>Math.round(v))
  +aiChart('Recettes et coûts par jour',[{name:'Recettes',color:'var(--green)',v:e.hist.map(h=>h[3])},{name:'Coûts',color:'var(--red)',v:e.hist.map(h=>h[4])}],fm)+'</div>'
  +'<div class="x6grid">'+aiChart('Calcul disponible (UC / jour)',[{name:'Calcul total',color:'var(--cyan)',v:e.hist.map(h=>h[5])}],fm)
  +aiChart('Puces en service',[{name:'Puces',color:'var(--accent)',v:e.hist.map(h=>h[6])}],fm)+'</div>';
}
function aiAlerts(){
 const e=aiLab(), c=aiCompute(), live=aiLive(e), F=aiFront(), out=[], cost=aiDailyCost();
 const add=(sev,text)=>out.push([sev,text]);
 if(e.fin.arrears>0)add(0,'Dettes fournisseurs : '+compact(e.fin.arrears)+'. La puissance de calcul est réduite de moitié tant que tu ne rembourses pas.');
 const aut=cost>0?s.cash/cost:999;
 if(cost>0&&aut<45)add(aut<15?0:1,'Autonomie du laboratoire : '+Math.floor(aut)+' jours de coûts couverts par ta trésorerie.');
 const mEval=e.models.find(m=>m.status==='eval');
 if(mEval)add(1,'« '+mEval.name+' » est prêt (qualité estimée '+Math.round(mEval.est)+') : publie-le ou garde-le en recherche.');
 if(live){
  if(live.q<F-3)add(0,'Ton modèle a '+(F-live.q).toFixed(0)+' points de retard sur le marché : tes revenus fondent. Entraîne un successeur.');
  else{let k=0;for(let d=30;d<=720;d+=30){if(aiFutureFront(d)>live.q-3){k=d;break;}}
   if(k)add(k<=150?1:2,'Ton modèle sera rattrapé par le marché dans environ '+k+' jours : prévois un nouvel entraînement.');
   else add(3,'Ton modèle reste en tête du marché pendant plus de 2 ans.');}
 }else if(!mEval&&!e.run)add(1,'Aucun modèle en ligne ni en entraînement : tu ne gagnes rien. Lance un entraînement dans « Modèles & données ».');
 if(e.run){const m=e.models.find(x=>x.id===e.run);
  if(m&&c.train>0)add(2,'Entraînement de « '+m.name+' » : '+Math.round(m.prog*100)+' %, encore environ '+aiDays((1-m.prog)*m.C/c.train*DAY)+'.');
  else if(m)add(0,'L’entraînement de « '+m.name+' » est à l’arrêt : aucune puissance dédiée à l’entraînement.');}
 const down=e.dcs.filter(d=>aiReady(d)&&d.down>s.t).length;
 if(down)add(0,down+' data center'+(down>1?'s':'')+' en panne.');
 if(aiShortage()>1)add(2,'Pénurie de puces : prix ×'+aiShortage().toFixed(1).replace('.',',')+'. Attends si tu peux.');
 for(const r of e.regs.filter(r=>r.until>s.t))if((r.type===0||r.type===3)&&!r.complied)add(1,'Régulation « '+AI_REG[r.type][0]+' » : mise en conformité possible dans « Talents & conformité ».');
 if(e.talent.res>0&&e.talent.pay<1)add(1,'Tes salaires sont sous le marché : des chercheurs risquent de partir.');
 if(e.talent.res===0&&c.uc>0)add(1,'Aucun chercheur : la qualité de tes modèles restera faible.');
 if(c.chips>0&&c.eng<.6)add(1,'Il manque des ingénieurs : ton utilisation tombe à '+pct1(c.util)+' et les pannes augmentent.');
 const bill=aiCloudBill(e);
 if(bill>0&&e.fin.rev<bill&&!e.run)add(1,'Ta location de calcul coûte '+compact(bill)+' par jour pour '+compact(e.fin.rev)+' de recettes : réduis-la ou lance un entraînement.');
 const pen=aiESGPenalty();
 if(pen>=5)add(2,'Ton laboratoire retire '+pen.toFixed(1).replace('.',',')+' points à ton score ESG : passe à un contrat d’énergie renouvelable.');
 aiXAlerts(add);
 out.sort((a,b)=>a[0]-b[0]);return out;
}
function aiAlertsCard(){
 const a=aiAlerts();
 return '<section class="card section"><h2>Alertes et prévisions</h2>'+(a.length?'<ul class="x6alerts">'+a.slice(0,8).map(([sev,t])=>'<li class="'+(sev===0?'bad':sev===3?'good':'')+'">'+esc(t)+'</li>').join('')+'</ul>':'<p class="muted">Rien à signaler.</p>')+'</section>';
}
function aiGuideSteps(){
 const e=aiLab(), c=aiCompute(), live=aiLive(e), F=aiFront(), need=aiDuNeed(AI_CLASSES[0][1]);
 return [
  ['Fonder le laboratoire',e.id.founded?1:0,'ailab'],
  ['Disposer de puissance de calcul : loue-en ou construis un data center',c.uc>0?1:0,'aiinfra'],
  ['Recruter au moins 2 chercheurs',e.talent.res>=2?1:0,'aitalent'],
  ['Réunir les données d’un premier modèle (au moins '+aiN(need)+' unités)',aiDataStats(e).V>=need?1:0,'aimodels'],
  ['Entraîner un premier modèle',e.stats.trained>=1||e.run?1:0,'aimodels'],
  ['Publier un modèle',e.models.some(m=>m.launchT>0)?1:0,'aimodels'],
  ['Rejoindre le peloton : ton modèle à moins de 5 points du marché',live&&live.q>=F-5?1:0,'aimodels'],
  ['Passer à l’échelle : posséder ton premier data center',e.dcs.length>=1?1:0,'aiinfra']];
}
function aiGuideCard(){
 const st=aiGuideSteps(), done=st.filter(x=>x[1]).length;
 if(done===st.length)return '';
 const next=st.findIndex(x=>!x[1]);
 return '<section class="card section ai-guide"><h2>Parcours de démarrage · '+done+' / '+st.length+'</h2>'+x6Bar(done,st.length,'good')
  +'<ol class="ai-steps">'+st.map((x,i)=>'<li class="'+(x[1]?'done':i===next?'next':'')+'">'+(x[1]?'✓ ':'')+esc(x[0])+(i===next?' '+button('Y aller','go',tabIndex(x[2])):'')+'</li>').join('')+'</ol>'
  +'<div class="actions">'+button('Démarrage assisté · environ '+compact(aiStarterCost()),'aiStarter',0,0,false,'primary')+'</div>'
  +'<p class="muted">Le démarrage assisté loue un peu de calcul, recrute 2 chercheurs, achète les données d’un petit modèle et lance son entraînement, dans la limite de ta trésorerie. Un petit modèle ne rattrape pas le marché : c’est une première étape pour apprendre.</p></section>';
}
function aiSynergyCard(){
 const e=aiLab(), live=aiLive(e), k=aiSynS, pc=x=>'+'+(x*100).toFixed(1).replace('.',',')+' %';
 return '<section class="card section"><h2>Synergies avec ton groupe</h2>'+(live?'<p class="muted">Ton modèle « '+esc(live.name)+' » (qualité '+live.q.toFixed(0)+') améliore le reste de ton empire, d’autant plus qu’il reste proche du marché. Intensité : '+Math.round(k*100)+' %.</p>':'<p class="muted">Publie un modèle pour que ton IA profite à tes sociétés, tes productions et ta carrière.</p>')
  +metrics([['Sociétés du calcul (chiffre d’affaires)',pc(AI_SYN_SECTOR[3]*k)],['Gestion et biotechnologie',pc(AI_SYN_SECTOR[4]*k)],['Autres sociétés',pc(AI_SYN_SECTOR[0]*k)],['Réputation du groupe, studio média et production','+'+aiMediaBonus().toFixed(1).replace('.',',')+' point de bonus média'],['Carrière : capacité de travail',pc(aiCareerBoost())]])
  +'<p class="muted">En retour, tes sociétés alimentent ton laboratoire en données propres (collecte trimestrielle dans « Modèles & données »). Le calcul inutilisé est revendu à 30 % du prix du marché.</p></section>';
}
function aiCloudCard(){
 const e=aiLab(), cap=aiCloudCap(), cur=aiCloudUC(e), price=aiCloudPrice(e);
 const opts=[0,25,50,100,200,400,800,1600,3200,6400,12800,25600].filter(x=>x<=cap);
 if(!opts.includes(e.cloud.uc))opts.push(e.cloud.uc);
 opts.sort((a,b)=>a-b);
 return '<section class="card section"><h2>Calcul loué (cloud)</h2><p class="muted">Loue de la puissance à un fournisseur : aucune construction, aucun emplacement, disponible tout de suite. Plus cher à l’usage que ta propre infrastructure, plafonné, et sans effet sur ton score ESG.</p>'
  +'<div class="form-row">'+select('Puissance louée (UC / jour)','aiCloud',opts.map(x=>[x,x?aiN(x)+' UC / jour':'Aucune']),e.cloud.uc)+'</div>'
  +metrics([['Plafond actuel',aiN(cap)+' UC / jour (il augmente avec les années)'],['Prix par UC et par jour',exact(price)],['Facture par jour',compact(aiCloudBill(e))],['Équivalent en puces',cur?'≈ '+aiN(cur/10)+' puces Gamma':'—'],['Calcul que tu possèdes',aiN(aiCompute().own)+' UC / jour'],['Revente du calcul inutilisé / jour',compact(e.fin.resale)]])+'</section>';
}
function aiLabPage(){
 const e=aiLab();
 if(!e.id.founded){
  return heading('Laboratoire d’IA','Fonde ton laboratoire, choisis son nom et dessine son logo. Il faudra ensuite construire des data centers, acheter des puces, réunir des données et recruter des chercheurs pour entraîner des modèles qui rapportent. Compte plusieurs années de jeu avant d’atteindre le niveau des meilleurs.')
   +aiIdentityCard()
   +'<section class="card section"><h2>Fonder le laboratoire</h2><p>Coût : '+compact(AI_FOUND)+' · fortune minimale : '+compact(AI_MINWORTH)+' (la tienne : '+compact(worth())+').</p><div class="actions">'+button('Fonder le laboratoire','aiFound',0,0,false,'primary')+'</div></section>'
   +aiLeague();
 }
 const c=aiCompute(), live=aiLive(e), F=aiFront(), cost=aiDailyCost();
 const run=e.models.find(m=>m.id===e.run&&m.status==='train');
 return '<div class="heading ai-head">'+aiLogoSVG(e.id,e.id.name,72)+'<div><h1>'+esc(e.id.name)+'</h1><p class="muted">Laboratoire d’IA · fondé il y a '+aiDays(s.t-e.id.since)+' de jeu</p></div></div>'
  +'<div class="tiles">'+tile('Modèle en ligne',live?esc(live.name):'aucun')+tile('Qualité / marché',live?live.q.toFixed(1).replace('.',',')+' / '+F.toFixed(1).replace('.',','):'— / '+F.toFixed(1).replace('.',','),live&&live.q>=F?'good':live?'bad':'')
  +tile('Recettes / jour',compact(e.fin.rev),'good')+tile('Coûts / jour',compact(cost),'bad')+tile('Calcul (UC / jour)',aiN(c.uc)+(c.uc?' · '+Math.round(e.alloc)+' % entraînement':''))
  +tile('Réputation',Math.round(e.rep)+' / 100')+tile('Puces en service',aiN(c.chips))+tile('Dette fournisseurs',compact(e.fin.arrears),e.fin.arrears>0?'bad':'')+'</div>'
  +(run?'<section class="card section"><h2>Entraînement en cours</h2><p><strong>'+esc(run.name)+'</strong> · '+AI_CLASSES[run.cls][0]+'</p><progress max="100" value="'+Math.round(run.prog*100)+'"></progress><p class="muted">'+Math.round(run.prog*100)+' % · '+(c.train>0?'environ '+aiDays((1-run.prog)*run.C/c.train*DAY)+' restants':'calcul indisponible')+'</p></section>':'')
  +aiGuideCard()+aiAlertsCard()+aiChartsCard()+aiSynergyCard()+aiNewsCard()+aiLeague()+aiIdentityCard()+aiLogHtml();
}
function aiBuildForm(){
 const b=aiBuild, e=aiLab(), cost=aiBuildCost(b), t=AI_TIERS[b.tier], c=countries[b.country];
 return '<section class="card section"><h2>Construire un data center</h2><div class="form-row">'
  +select('Pays','aiDcCountry',positionOptions,b.country)+select('Taille','aiDcTier',AI_TIERS.map((x,i)=>[i,x[0]+' · '+x[1]+' emplacements']),b.tier)
  +select('Refroidissement','aiDcCool',AI_COOL.map((x,i)=>[i,x[0]]),b.cool)+select('Contrat d’énergie','aiDcContract',AI_CONTRACT.map((x,i)=>[i,x[0]]),b.contract)+'</div>'
  +metrics([['Coût de construction',compact(cost)],['Délai',t[3]+' jours'],['Électricité estimée (le kWh)',exact(.11*c.energy*clip(s.macroData.energy||1,.5,3)*AI_CONTRACT[b.contract][1])],['Stabilité du pays',pct1(c.stable)],['Rendement thermique (PUE)',AI_COOL[b.cool][1].toFixed(2).replace('.',',')]])
  +'<p class="muted">Un pays moins stable augmente le risque de panne. Le refroidissement à air limite les puces récentes (elles ralentissent).</p>'
  +'<div class="actions">'+button('Construire','aiBuildDC',0,0,e.dcs.length>=AI_MAXDC||s.cash<cost,'primary')+'</div></section>';
}
function aiInfraPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Infrastructure','Data centers, puces, énergie.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 aiSupplyTick(e);
 const c=aiCompute(), sh=aiShortage(), reg=aiRegActive(2);
 const market='<div class="table"><table><thead><tr><th>Génération</th><th>Puissance (UC / jour)</th><th>Conso (kW)</th><th>Prix unitaire</th><th>Disponibles ce trimestre</th></tr></thead><tbody>'
  +AI_CHIPS.map((g,i)=>'<tr><td><strong>'+g[0]+'</strong></td><td>'+g[1]+'</td><td>'+g[3].toString().replace('.',',')+'</td><td>'+(aiChipAvail(i)?compact(aiChipPrice(i)):'sort dans '+aiDays((g[4]*AI_YEAR)-s.t))+'</td><td>'+(aiChipAvail(i)?Math.max(0,aiChipCap(i)-e.supply.bought[i]):'—')+'</td></tr>').join('')+'</tbody></table></div>'
  +(sh>1?'<p class="bad">Pénurie de puces : prix ×'+sh.toFixed(1).replace('.',',')+' et approvisionnement réduit.</p>':'')+(reg?'<p class="bad">Contrôle des exportations : prix ×1,4 et approvisionnement de moitié jusqu’au jour '+(Math.floor(reg.until/DAY)+1)+'.</p>':'');
 const dcs=e.dcs.map(d=>{
  const ready=aiReady(d), n=aiUsed(d), kw=aiKw(d), down=d.down>s.t;
  return '<article class="card ai-dc"><div class="row"><h3>'+AI_TIERS[d.tier][0]+' · '+esc(place(d.country).name)+'</h3>'+(!ready?'<span class="pill">en construction · '+aiDays(d.built-s.t)+'</span>':down?'<span class="pill bad">en panne · '+aiDays(d.down-s.t)+'</span>':'<span class="pill good">en service</span>')+'</div>'
   +metrics([['Emplacements',n+' / '+aiSlots(d)],['Refroidissement',AI_COOL[d.cool][0]],['Contrat',AI_CONTRACT[d.contract][0]+(d.contract===1?(d.lockUntil>s.t?' · expire dans '+aiDays(d.lockUntil-s.t):' · expiré'):'')],['Puissance électrique',aiN(kw)+' kW'],['Électricité / jour',compact(aiKw(d)*24*aiKwh(d))]])
   +(ready?'<div class="table"><table><thead><tr><th>Génération</th><th>Installées</th><th></th></tr></thead><tbody>'+AI_CHIPS.map((g,i)=>'<tr><td>'+g[0]+(AI_THR[i][d.cool]<1?' <small class="bad">ralentie ×'+AI_THR[i][d.cool]+'</small>':'')+'</td><td>'+d.chips[i]+'</td><td><div class="actions">'
     +button('Acheter','aiBuyChips',d.id,i,!aiChipAvail(i))+button('Vendre','aiSellChips',d.id,i,d.chips[i]<=0)+'</div></td></tr>').join('')+'</tbody></table></div>':'')
   +'<div class="actions">'+button(d.cool>=2?'Refroidissement maximal':'Améliorer le refroidissement','aiCool',d.id,0,d.cool>=2)+(d.contract===1&&d.lockUntil<=s.t?button('Renouveler le contrat','aiRenew'):'')+button('Revendre le site','aiSellDC',d.id,0,n>0)+'</div></article>';
 }).join('');
 return heading('Infrastructure','Construis des data centers, installe des puces et gère ton énergie. Plus tu as de calcul, plus l’entraînement va vite, mais chaque palier coûte nettement plus cher.')
  +'<div class="tiles">'+tile('Calcul total',aiN(c.uc)+' UC / j')+tile('Entraînement',aiN(c.train)+' UC / j')+tile('Services clients',aiN(c.infer)+' UC / j')+tile('Puissance',aiN(c.kw)+' kW')+tile('Utilisation (ingénieurs)',pct1(c.util))+'</div>'
  +aiCloudCard()+'<section class="card section"><h2>Répartition du calcul</h2>'+select('Part dédiée à l’entraînement','aiAlloc',[0,10,20,30,40,50,60,70,80,90,100].map(x=>[x,x+' % entraînement · '+(100-x)+' % clients']),e.alloc)
  +'<p class="muted">Le calcul consacré aux clients génère les revenus du modèle en ligne ; celui de l’entraînement fait avancer les futurs modèles. Les deux se partagent la même puissance.</p></section>'
  +'<section class="card section"><h2>Marché des puces</h2>'+entry('Quantité par achat ou vente','aiQty',e.qtyHint||10,'number','min="1" step="1"')+market+'</section>'
  +(dcs?'<h2 class="section">Tes data centers</h2><div class="grid">'+dcs+'</div>':'')
  +aiBuildForm();
}
function aiModelsPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Modèles & données','Données, entraînement, publication.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 const st=aiDataStats(e,aiSel.line), c=aiCompute(), run=e.models.find(m=>m.id===e.run&&m.status==='train'), nowCd=s.t-e.data.collectAt;
 const names=['Web public','Sous licence','Annotation humaine','Synthétique','Données de ton groupe'];
 const stock='<div class="table"><table><thead><tr><th>Source</th><th>Stock</th><th>Qualité</th><th>Prix / unité</th><th>Risque juridique</th></tr></thead><tbody>'
  +names.map((n,k)=>'<tr><td>'+n+'</td><td>'+aiN(e.data.vol[k])+'</td><td>'+(k<4?AI_DATA[k][2]:Math.round(e.data.qProp))+'</td><td>'+(k<4?compact(round(AI_DATA[k][1]*Math.pow(1.06,aiYears()))):'gratuit')+'</td><td>'+(k===0?'élevé':k===3?'faible · plafond 40 %':'aucun')+'</td></tr>').join('')+'</tbody></table></div>';
 const classes=AI_CLASSES.map((cl,i)=>{
  const need=aiDuNeed(cl[1]), est=aiBaseQ(cl[1],st.V,st.Q,e,aiSel.line);
  return '<tr><td><strong>'+cl[0]+'</strong></td><td>'+aiN(cl[1])+'</td><td>'+aiN(need)+' (tu as '+aiN(st.V)+')</td><td>'+(c.train>0?aiDays(cl[1]/c.train*DAY):'—')+'</td><td>≈ '+Math.round(est*.93)+' à '+Math.round(Math.min(99,est*1.07))+'</td><td>'+aiMarketAt(cl,c,st,e)+'</td><td>'+compact(cl[2])+'</td><td>'+button('Entraîner','aiTrain',i,0,!!e.run||st.V<need*.25||c.train<=0)+'</td></tr>';
 }).join('');
 const models=e.models.filter(m=>m.status!=='retired'||true).slice(0,12).map(m=>{
  const stLabel={train:'en entraînement',eval:'prêt, à publier',live:'en ligne',shelved:'en recherche',retired:'retiré'}[m.status];
  return '<tr><td><span class="ai-row">'+aiLogoSVG(e.id,e.id.name,24)+'<strong>'+esc(m.name)+'</strong></span></td><td>'+AI_CLASSES[m.cls][0]+' · '+AI_LINES[m.line][0]+'</td><td>'+stLabel+(m.open&&m.status==='live'?' · open source':'')+(m.regress?' · régression':'')+(m.red?' · tests '+m.red+'/3':'')+'</td><td>'+(m.status==='train'?Math.round(m.prog*100)+' %':m.status==='eval'?'≈ '+Math.round(m.est):Math.round(m.q))+'</td><td>'+compact(m.revenue)+'</td><td>'+aiModelBtns(m)+'</td></tr>';
 }).join('');
 return heading('Modèles & données','Un modèle dépend de trois choses : la puissance de calcul, la qualité et la quantité des données, et le talent de ton équipe. Les gains diminuent à chaque palier : doubler le calcul n’améliore pas la qualité de moitié.')
  +'<div class="tiles">'+tile('Données',aiN(st.V)+' unités')+tile('Qualité moyenne',Math.round(st.Q))+tile('Part de web public',pct1(st.web),st.web>.35?'bad':'')+tile('Part de synthétique',pct1(st.synth),st.synth>.4?'bad':'')+tile('Modèles entraînés',e.stats.trained)+'</div>'
  +'<section class="card section"><h2>Données</h2>'+stock+'<div class="form-row">'+entry('Quantité (unités)','aiDataQty',e.dqHint||1000,'number','min="1" step="1"')+'</div><div class="actions">'
  +AI_DATA.map((d,k)=>button('Acheter · '+d[0],'aiDataBuy',k)).join('')+button(nowCd<AI_Q?'Collecte dans '+aiDays(AI_Q-nowCd):'Collecter les données de ton groupe','aiCollect',0,0,nowCd<AI_Q)+'</div>'
  +'<p class="muted">Le web public coûte peu mais expose à des procès, surtout quand une régulation sur la transparence est en vigueur. Les données synthétiques au-delà de 40 % du total dégradent la qualité.</p></section>'
  +'<section class="card section"><h2>Entraîner un modèle</h2><div class="form-row">'+select('Gamme du modèle','aiLine',AI_LINES.map((l,i)=>[i,l[0]+' · '+l[4]]),aiSel.line)+'</div><p class="muted">'+aiLineHint()+'</p>'+(run?'<p><strong>'+esc(run.name)+'</strong> : '+Math.round(run.prog*100)+' %</p><progress max="100" value="'+Math.round(run.prog*100)+'"></progress>':'')
  +'<div class="table"><table><thead><tr><th>Classe</th><th>Calcul (UC)</th><th>Données conseillées</th><th>Durée avec ton calcul</th><th>Qualité attendue</th><th>Marché à la fin</th><th>Lancement</th><th></th></tr></thead><tbody>'+classes+'</tbody></table></div>'
  +'<p class="muted">Les chiffres de qualité sont des estimations : le résultat réel varie de ±7 %, et un entraînement peut subir des instabilités ou une régression, surtout avec peu de chercheurs.</p></section>'
  +(models?'<section class="card section"><h2>Tes modèles</h2><div class="table"><table><thead><tr><th>Modèle</th><th>Classe</th><th>État</th><th>Qualité</th><th>Recettes cumulées</th><th></th></tr></thead><tbody>'+models+'</tbody></table></div></section>':'');
}
function aiTalentPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Talents & conformité','Équipe, sécurité, régulation.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 const c=aiCompute(), t=e.talent;
 const regs=e.regs.filter(r=>r.until>s.t);
 const regHtml=regs.length?regs.map((r)=>{
  const i=e.regs.indexOf(r), eff=['Les modèles contenant plus de 35 % de web public s’exposent à des procès fréquents.','Électricité +25 % sauf contrat renouvelable.','Puces +40 % et approvisionnement divisé par deux.','Impossible de publier un modèle de qualité supérieure à 70 sans certification.'][r.type];
  return '<article class="card"><h3>'+AI_REG[r.type][0]+'</h3><p class="muted">'+eff+' · reste '+aiDays(r.until-s.t)+'</p>'+(r.type===0||r.type===3?'<div class="actions">'+button(r.complied?'En conformité':'Se mettre en conformité','aiComply',i,0,!!r.complied)+'</div>':'')+'</article>';
 }).join(''):'<p class="muted">Aucune régulation en vigueur. Elles arrivent par vagues à partir de la deuxième année de jeu.</p>';
 return heading('Talents & conformité','Les chercheurs font progresser la qualité des modèles, les ingénieurs font tourner les data centers. Un laboratoire qui paie sous le marché perd ses chercheurs au profit de la concurrence.')
  +'<div class="tiles">'+tile('Chercheurs',t.res+' / 60')+tile('Ingénieurs',t.eng+' / 600')+tile('Ingénieurs nécessaires',Math.ceil(c.chips/60))+tile('Bonus de talent','×'+aiTalentMult(e).toFixed(2).replace('.',','))+tile('Masse salariale / jour',compact(t.res*aiSalary('res')+t.eng*aiSalary('eng')))+'</div>'
  +'<section class="card section"><h2>Équipe</h2>'+metrics([['Salaire d’un chercheur / an',compact(aiSalary('res')*360)],['Salaire d’un ingénieur / an',compact(aiSalary('eng')*360)],['Débauchages subis',e.stats.poached],['Rémunération',AI_PAY[t.pay][0]]])
  +'<div class="actions">'+button('Recruter 1 chercheur','aiHire',0,1,t.res>=60)+button('Recruter 5 chercheurs','aiHire',0,5,t.res+5>60)+button('Recruter 10 ingénieurs','aiHire',1,10,t.eng+10>600)+button('Recruter 50 ingénieurs','aiHire',1,50,t.eng+50>600)
  +button('Licencier 1 chercheur','aiFire',0,1,t.res<=0)+button('Licencier 10 ingénieurs','aiFire',1,10,t.eng<10)+'</div>'
  +'<div class="form-row">'+select('Niveau de rémunération','aiPay',AI_PAY.map((x,i)=>[i,x[0]+' (×'+x[1]+')']),t.pay)+'</div>'
  +'<p class="muted">Recruter coûte 30 % d’un salaire annuel. Sans assez d’ingénieurs, les data centers tournent moins bien et tombent plus souvent en panne.</p></section>'
  +'<section class="card section"><h2>Sécurité</h2>'+metrics([['Niveau',AI_SEC[t.sec]],['Coût / jour',compact(aiSecCost())],['Fuites subies',e.stats.breaches],['Pannes subies',e.stats.outages],['Procès subis',e.stats.lawsuits]])
  +'<div class="actions">'+button('Renforcer','aiSecUp',0,0,t.sec>=3)+button('Réduire','aiSecDown',0,0,t.sec<=0)+'</div><p class="muted">Une sécurité renforcée réduit le risque de fuite de données ; une fuite coûte une amende, de la réputation et 25 % de revenus pendant trois mois.</p></section>'
  +aiStarsCard()+aiLobbyCard()
  +'<h2 class="section">Régulation</h2><div class="grid">'+regHtml+'</div>'
  +'<p class="muted section">Impact environnemental : '+aiN(c.dirty)+' kW alimentés par une électricité non renouvelable ; cela abaisse ton score ESG de '+aiESGPenalty().toFixed(1).replace('.',',')+' points.</p>'
  +aiLogHtml();
}

/* ---------- Pages v6.5 ---------- */
const aiFr=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
function aiNeedLab(title,sub){return heading(title,sub)+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';}
function aiModelBtns(m){
 const e=aiLab(), can=['eval','shelved','live'].includes(m.status), b=[];
 if(m.status==='eval'||m.status==='shelved'){b.push(button('Publier · '+compact(AI_CLASSES[m.cls][2]),'aiPublish',m.id,0));b.push(button('Open source · '+compact(AI_CLASSES[m.cls][2]/2),'aiPublish',m.id,1));}
 if(m.status==='eval')b.push(button('Garder en recherche','aiShelve',m.id));
 if(m.status==='live'){b.push(button(m.open?'Refermer':'Ouvrir (open source)','aiOpenToggle',m.id));}
 if(m.status==='live'||m.status==='shelved')b.push(button('Retirer','aiRetire',m.id));
 if(m.status==='train')b.push(button('Abandonner','aiTrainStop'));
 if(can){
  b.push(button('Affiner · '+aiN(Math.round(AI_CLASSES[m.cls][1]*.25))+' UC','aiRefine',m.id,0,!!e.run));
  if(m.cls>=1)b.push(button('Distiller · '+aiN(Math.round(AI_CLASSES[m.cls-1][1]*.3))+' UC','aiDistill',m.id,0,!!e.run));
  b.push(button(m.red>=3?'Tests : max':'Tests de sécurité '+(m.red+1)+' · '+compact(AI_CLASSES[m.cls][2]*AI_RED[m.red]),'aiRed',m.id,0,m.red>=3));
 }
 return '<div class="actions">'+b.join('')+'</div>';
}
function aiLineTable(e,F,cmp){
 const B=aiB2B_preview(e,cmp), M=aiMarket(e,F,B.rem);
 return '<div class="table"><table><thead><tr><th>Gamme</th><th>Poids du marché</th><th>Prix</th><th>Niveau du marché</th><th>Ton modèle</th><th>Demande / jour</th><th>Recettes / jour</th></tr></thead><tbody>'
  +M.rows.map(r=>{const L=r.L,m=r.m;return '<tr><td><strong>'+AI_LINES[L][0]+'</strong><br><small class="muted">'+AI_LINES[L][4]+'</small></td><td>×'+aiFr(AI_LINES[L][1],2)+'</td><td>×'+aiFr(AI_LINES[L][2],2)+'</td><td>'+aiFr(F+AI_LINES[L][3],0)+'</td><td>'+(m?esc(m.name)+' · '+Math.round(m.q)+(m.open?' <span class="pill good">open source</span>':m.eff>1?' <small>(×'+aiFr(m.eff)+' moins cher à servir)</small>':''):'<span class="muted">aucun</span>')+'</td><td>'+(m&&!m.open?aiN(r.D*M.ratio)+' UC':'—')+'</td><td>'+(m&&!m.open?compact(r.D*M.ratio*r.price):'—')+'</td></tr>';}).join('')+'</tbody></table></div>'
  +'<p class="muted">'+(M.need>0&&M.ratio<1?'Ton calcul pour les clients ne suffit pas : '+Math.round(M.ratio*100)+' % de la demande est servie.':'Toute la demande est servie avec ton calcul actuel.')+'</p>';
}
function aiB2B_preview(e,cmp){let rem=cmp.infer;for(const c of e.x.contracts){const m=aiLineLive(e,c.line);if(m&&m.q>=c.qmin&&(!c.excl||!m.open))rem-=Math.min(rem,c.uc);}return {rem:Math.max(0,rem)};}
function aiMarketPage(){
 const e=aiLab();
 if(!e.id.founded)return aiNeedLab('Marché & clients','Gammes, prix, contrats professionnels.');
 const x=e.x, c=aiCompute(), F=aiFront(), war=x.war.until>s.t;
 const opts=[.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.5,1.6].map(v=>[v,'×'+aiFr(v)+(v===1?' (prix du marché)':'')]);
 const offers=x.offers.length?'<div class="table"><table><thead><tr><th>Client</th><th>Gamme</th><th>Niveau exigé</th><th>Réserve</th><th>Prix / UC</th><th>Durée</th><th></th></tr></thead><tbody>'
  +x.offers.map(o=>{const m=aiLineLive(e,o.line), ok=m&&m.q>=o.qmin&&(!o.excl||!m.open);return '<tr><td>'+esc(AI_CLIENTS[o.client][0])+'<br><small class="muted">'+(AI_CLIENTS[o.client][1]?'État':'Entreprise')+(o.excl?' · exclusif':'')+' · expire dans '+aiDays(o.exp-s.t)+'</small></td><td>'+AI_LINES[o.line][0]+'</td><td>'+o.qmin+(ok?'':' <small class="bad">(non atteint)</small>')+'</td><td>'+aiN(o.uc)+' UC / jour</td><td>'+exact(aiPrice()*AI_LINES[o.line][2]*o.prem)+' <small class="muted">(×'+aiFr(o.prem,2)+')</small></td><td>'+aiDays(o.dur*DAY)+'</td><td>'+button('Signer','aiOfferAccept',o.id,0,!ok||x.contracts.length>=4)+'</td></tr>';}).join('')+'</tbody></table></div>'
  :'<p class="muted">Aucune offre pour le moment : de nouvelles propositions arrivent chaque mois à partir de la 5e mois de jeu.</p>';
 const ctr=x.contracts.length?'<div class="table"><table><thead><tr><th>Client</th><th>Gamme</th><th>Réserve</th><th>Prix / UC</th><th>Fin dans</th><th>Encaissé</th><th>État</th><th></th></tr></thead><tbody>'
  +x.contracts.map(k=>{const m=aiLineLive(e,k.line), ok=m&&m.q>=k.qmin&&(!k.excl||!m.open);return '<tr><td>'+esc(AI_CLIENTS[k.client][0])+(k.excl?' <span class="pill">exclusif</span>':'')+'</td><td>'+AI_LINES[k.line][0]+'</td><td>'+aiN(k.uc)+' UC / jour</td><td>'+exact(k.price)+'</td><td>'+aiDays(k.until-s.t)+'</td><td>'+compact(k.rev)+'</td><td>'+(k.fail>0?'<span class="bad">en retard '+k.fail+' j / 15</span>':ok?'<span class="good">honoré</span>':'<span class="bad">modèle insuffisant</span>')+'</td><td>'+button('Rompre · '+compact(k.uc*k.price*30),'aiContractEnd',k.id)+'</td></tr>';}).join('')+'</tbody></table></div>'
  :'<p class="muted">Aucun contrat en cours.</p>';
 return heading('Marché & clients','Tu vends tes modèles à plusieurs marchés, au prix que tu choisis, ou tu signes des contrats directs avec des entreprises et des États. Ton calcul de service est réservé aux contrats d’abord.')
  +'<div class="tiles">'+tile('Prix du marché (UC)',exact(aiPrice()))+tile('Ton prix','×'+aiFr(x.pricing.mul))+tile('Guerre des prix',war?'×'+aiFr(x.war.mul,2):'aucune',war?'bad':'')+tile('Réputation',Math.round(e.rep)+' / 100')+tile('Contrats',x.contracts.length+' / 4')+tile('Recettes / jour',compact(e.fin.rev),'good')+'</div>'
  +'<section class="card section"><h2>Tarification</h2><div class="form-row">'+select('Mode de facturation','aiPriceMode',[[0,'À la requête (prix libre, demande réactive)'],[1,'Abonnement (stable, prix −12 %)']],x.pricing.mode)+select('Niveau de prix','aiPriceMul',opts,x.pricing.mul)+'</div>'
  +'<p class="muted">'+(x.pricing.mode===1?'Abonnement : les clients réagissent peu à ton niveau de qualité face au marché, mais la demande baisse proportionnellement à ton prix.':'À la requête : une hausse de prix réduit la demande plus que proportionnellement (élasticité 1,8). Le bon réglage est celui où ta demande égale ton calcul disponible : plus bas, tu laisses du calcul vide ; plus haut, tu perds des clients.')+'</p></section>'
  +'<section class="card section"><h2>Gammes de modèles</h2>'+aiLineTable(e,F,c)+'</section>'
  +'<section class="card section"><h2>Contrats en cours</h2>'+ctr+'<p class="muted">Un contrat réserve du calcul chaque jour au prix signé (qui ne baisse pas avec le marché). Si tu ne livres pas, tu paies une pénalité de 150 % de la part manquante, et le client résilie après 15 jours de retard.</p></section>'
  +'<section class="card section"><h2>Offres des clients</h2>'+offers+'</section>'
  +aiNewsCard();
}
function aiNewsCard(){
 const x=aiLab().x;
 return '<section class="card section"><h2>Mouvements de la concurrence</h2>'+(x.news.length?'<ul class="x6alerts">'+x.news.slice(0,6).map(([t,tx])=>'<li><small>Jour '+(Math.floor(t/DAY)+1)+'</small> '+esc(tx)+'</li>').join('')+'</ul>':'<p class="muted">Pas de mouvement notable. À partir de la deuxième année, les rivaux peuvent casser les prix, copier tes méthodes, débaucher tes vedettes ou te proposer un rachat.</p>')+'</section>';
}
function aiFundCard(){
 const e=aiLab(), f=e.x.fund, V=aiValuation(e), cd=Math.max(0,180*DAY-(s.t-f.lastRound)), age=aiYears()-e.id.since/AI_YEAR, cap=f.ipo?60:45;
 const bo=f.buyout;
 return '<section class="card section"><h2>Levée de fonds</h2>'
  +metrics([['Valorisation du laboratoire',compact(V)],['Parts détenues par les investisseurs',f.stake+' %'],['Tes parts',(100-f.stake)+' %'],['Statut',f.ipo?'coté en bourse · cours ×'+aiFr(f.px,2):'société privée'],['Levées réalisées',f.rounds],['Dividendes versés',f.stake+' % des bénéfices du laboratoire']])
  +'<div class="actions">'+[5,10,15,20].map(p=>button('Céder '+p+' % · '+compact(V*aiMood()*p/100*.92),'aiRaise',p,0,cd>0||f.stake+p>cap||V<3e6)).join('')+button(f.ipo?'Déjà coté':'Introduction en bourse (20 %)','aiIPO',0,0,f.ipo||age<3||V<60e6||f.stake+20>60)+'</div>'
  +'<div class="actions">'+[5,10,20].map(p=>button('Racheter '+p+' % · '+compact(V*p/100*1.05),'aiBuyback',p,0,f.stake<p)).join('')+'</div>'
  +'<p class="muted">Vendre des parts apporte de la trésorerie tout de suite, mais les investisseurs touchent leur part des bénéfices pour toujours (jusqu’au rachat). Plafond '+cap+' %. Prochaine levée possible '+(cd>0?'dans '+aiDays(cd):'maintenant')+'. L’introduction en bourse exige 3 ans d’existence et une valorisation de '+compact(60e6)+' ; ensuite le cours suit tes résultats face au marché.</p>'
  +(bo.amt>0?'<article class="card"><h3>Offre de rachat de '+esc(AI_RIV[bo.from])+'</h3><p>Ils proposent '+compact(bo.amt)+' pour ton laboratoire (tu en touches '+compact(bo.amt*(1-f.stake/100))+'). Tu perds data centers, modèles et équipe, et tu pourras fonder un nouveau laboratoire. Offre valable encore '+aiDays(bo.until-s.t)+'.</p><div class="actions">'+button('Vendre le laboratoire','aiBuyoutOk',0,0,false,'primary')+button('Refuser','aiBuyoutNo')+'</div></article>':'')
  +'</section>';
}
function aiChipCard(){
 const e=aiLab(), c=e.x.chip, cs=aiChipSel;
 if(c.phase===2)return '<section class="card section"><h2>Puces maison</h2>'+metrics([['Génération',AI_CHIPS[c.gen][0]],['Partenaire de fabrication',AI_PARTNERS[c.partner][0]],['Prix',Math.round(AI_PARTNERS[c.partner][1]*100)+' % du marché, sans pénurie ni contrôle des exportations'],['Performance','+12 %'],['Consommation','−15 %'],['Approvisionnement ce trimestre',aiFabDown()?'<span class="bad">perturbé (capacité réduite)</span>':'normal'],['Dépensé en recherche',compact(c.spent)]])+'<p class="muted">Achète tes puces '+AI_CHIPS[c.gen][0]+' depuis « Infrastructure » : elles utilisent désormais ta fabrication. L’avantage de puissance et de consommation s’applique à toutes les puces de cette génération.</p></section>';
 if(c.phase===1)return '<section class="card section"><h2>Puces maison · recherche en cours</h2>'+x6Bar(c.prog*100,100,'good')+metrics([['Avancement',Math.round(c.prog*100)+' %'],['Reste environ',aiDays((1-c.prog)*c.days*DAY)],['Partenaire',AI_PARTNERS[c.partner][0]],['Budget',AI_BUDGET[c.budget][0]],['Coût par jour',compact(c.burn)],['Déjà dépensé',compact(c.spent)]])+(c.stall?'<p class="bad">Projet suspendu : trésorerie insuffisante.</p>':'')+'<div class="actions">'+button('Abandonner le projet','aiChipCancel')+'</div></section>';
 const d=AI_CHIPDEV[cs.gen], pt=AI_PARTNERS[cs.partner], bg=AI_BUDGET[cs.budget];
 const cost=d[0]*bg[2], days=Math.round(d[1]*pt[2]/bg[1]/(1+e.talent.res/60));
 return '<section class="card section"><h2>Puces maison</h2><p class="muted">Conçois ta propre puce avec un partenaire de fabrication : moins chère, sans pénurie ni contrôle des exportations, plus efficace. La recherche est longue et coûteuse, et plus rapide avec beaucoup de chercheurs.</p>'
  +'<div class="form-row">'+select('Génération visée','aiChipGen',[2,3,4].map(g=>[g,AI_CHIPS[g][0]+(aiChipAvail(g)?'':' (pas encore sortie)')]),cs.gen)+select('Partenaire','aiChipPartner',AI_PARTNERS.map((p,i)=>[i,p[0]+' · prix '+Math.round(p[1]*100)+' % · risque de pénurie '+Math.round(p[3]*100)+' %']),cs.partner)+select('Budget de recherche','aiChipBudget',AI_BUDGET.map((b,i)=>[i,b[0]]),cs.budget)+'</div>'
  +metrics([['Coût total',compact(cost)],['Durée estimée',aiDays(days*DAY)],['Chercheurs',e.talent.res+' (4 minimum)'],['Capacité du partenaire','×'+aiFr(pt[4])]])
  +'<div class="actions">'+button('Lancer la conception','aiChipStart',0,0,e.talent.res<4||!aiChipAvail(cs.gen),'primary')+'</div></section>';
}
function aiBtCard(){
 const e=aiLab(), b=e.x.bt, l=b.lead, eff=b.eff>s.t;
 return '<section class="card section"><h2>Percées de recherche</h2>'+metrics([['Efficacité d’entraînement','×'+aiFr(aiTrainEff(e),2)+(eff?' (percée active encore '+aiDays(b.eff-s.t)+')':'')],['Percées obtenues',e.x.stats.breakthroughs]])
  +(l?'<article class="card"><h3>Piste de recherche</h3><p class="muted">'+(l.funded?'Financée : résultat dans environ '+aiDays(Math.max(0,l.eta-s.t))+'.':'Financement possible encore '+aiDays(Math.max(0,l.until-s.t))+', résultat attendu dans '+aiDays(Math.max(0,l.eta-s.t))+' après financement. Si tu laisses passer, un rival peut en profiter.')+'</p><div class="actions">'+button(l.funded?'Financée':'Financer · '+compact(l.cost),'aiLeadFund',0,0,!!l.funded)+'</div></article>':'<p class="muted">Aucune piste en vue. Une opportunité se présente environ tous les deux semestres.</p>')+'</section>';
}
function aiRansomCard(){
 const e=aiLab(), r=e.x.ransom;
 if(!r)return '';
 return '<section class="card section"><h2 class="bad">Cyberattaque en cours</h2><p>Rançon demandée : '+compact(r.amt)+'. Offre valable encore '+aiDays(r.until-s.t)+'. Si tu refuses, le site reste hors service jusqu’à sa réparation.</p><div class="actions">'+button('Payer la rançon','aiRansomPay')+'</div></section>';
}
function aiFundPage(){
 const e=aiLab();
 if(!e.id.founded)return aiNeedLab('Finance & R&D','Investisseurs, puces maison, percées.');
 return heading('Finance & R&D','Lève des fonds, conçois ta propre puce, saisis les percées de recherche. Chaque levier a un prix, et certains peuvent se retourner contre toi.')
  +aiRansomCard()+aiFundCard()+aiChipCard()+aiBtCard();
}
function aiStarsCard(){
 const e=aiLab(), x=e.x;
 const cur=x.stars.length?'<div class="table"><table><thead><tr><th>Chercheur</th><th>Spécialité</th><th>Niveau</th><th>Salaire / an</th><th>Fidélité</th><th></th></tr></thead><tbody>'
  +x.stars.map(st=>'<tr><td><strong>'+esc(st.name)+'</strong>'+(st.offer?'<br><small class="bad">offre de '+esc(AI_RIV[st.offer.rival])+' · reste '+aiDays(st.offer.until-s.t)+'</small>':'')+'</td><td>'+AI_SPEC[st.spec]+'</td><td>'+'★'.repeat(st.skill)+'</td><td>'+compact(aiStarSal(st)*360)+'</td><td>'+Math.round(st.loy)+' / 100</td><td><div class="actions">'+(st.offer?button('Contre-offre · '+compact(aiStarSal(st)*180),'aiStarCounter',st.id):'')+button('Laisser partir','aiStarRelease',st.id)+'</div></td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Aucune vedette recrutée.</p>';
 const cand=x.cand.length?'<div class="table"><table><thead><tr><th>Candidat</th><th>Spécialité</th><th>Niveau</th><th>Salaire / an</th><th>Prime d’embauche</th><th></th></tr></thead><tbody>'
  +x.cand.map(c=>{const st={skill:c.skill,sal:1};return '<tr><td>'+esc(c.name)+'</td><td>'+AI_SPEC[c.spec]+'</td><td>'+'★'.repeat(c.skill)+'</td><td>'+compact(aiStarSal(st)*360)+'</td><td>'+compact(aiStarSal(st)*180)+'</td><td>'+button('Recruter','aiStarHire',c.id,0,x.stars.length>=6)+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="muted">Pas de candidat ce trimestre.</p>';
 return '<section class="card section"><h2>Chercheurs vedettes ('+x.stars.length+' / 6)</h2><p class="muted">Une vedette compte comme plusieurs chercheurs et améliore de 3 % par niveau les modèles de sa spécialité. Les rivaux cherchent à les débaucher : tu as 10 jours pour contrer. Une vedette en sécurité réduit les incidents.</p>'+cur+'<h3>Candidats du trimestre</h3>'+cand+'</section>';
}
function aiLobbyCard(){
 const e=aiLab(), x=e.x, act=x.lobby.until>s.t;
 return '<section class="card section"><h2>Influence et éthique</h2>'+metrics([['Campagne d’influence',act?'niveau '+x.lobby.lvl+' · encore '+aiDays(x.lobby.until-s.t):'aucune'],['Incidents subis (usage détourné)',x.stats.incidents],['Régulations moins probables',act?'−'+(x.lobby.lvl*30)+' %':'—']])
  +'<div class="actions">'+[1,2].map(l=>button('Campagne niveau '+l+' · '+compact(l*(1500000+e.fin.ema*30)),'aiLobby',l,0,act)).join('')+'</div>'
  +'<p class="muted">Faire du lobbying réduit les nouvelles régulations pendant un an, mais une campagne peut être révélée par la presse (risque trimestriel). Les tests de sécurité des modèles, eux, se paient dans « Modèles & données ».</p></section>';
}
function aiXAlerts(add){
 const e=aiLab(), x=e.x, F=aiFront();
 if(x.ransom)add(0,'Cyberattaque : rançon de '+compact(x.ransom.amt)+' à décider dans '+aiDays(x.ransom.until-s.t)+'.');
 for(const st of x.stars)if(st.offer)add(0,st.name+' reçoit une offre de '+AI_RIV[st.offer.rival]+' : contre-offre possible pendant '+aiDays(st.offer.until-s.t)+'.');
 if(x.fund.buyout.amt>0)add(1,AI_RIV[x.fund.buyout.from]+' propose de racheter ton laboratoire : '+compact(x.fund.buyout.amt)+'.');
 const l=x.bt.lead;if(l&&!l.funded)add(1,'Piste de recherche à financer : '+compact(l.cost)+' (encore '+aiDays(l.until-s.t)+').');
 if(x.war.until>s.t)add(1,'Guerre des prix : le marché est à ×'+aiFr(x.war.mul,2)+' pendant encore '+aiDays(x.war.until-s.t)+'.');
 if(x.rivBoost.until>s.t)add(2,'Les rivaux ont gagné '+aiFr(x.rivBoost.add)+' points pendant encore '+aiDays(x.rivBoost.until-s.t)+'.');
 for(const c of x.contracts)if(c.fail>0)add(0,'Contrat '+AI_CLIENTS[c.client][0]+' en retard depuis '+c.fail+' jour'+(c.fail>1?'s':'')+' (résiliation à 15).');
 const ok=x.offers.filter(o=>{const m=aiLineLive(e,o.line);return m&&m.q>=o.qmin&&(!o.excl||!m.open);});
 if(ok.length&&x.contracts.length<4)add(2,ok.length+' offre'+(ok.length>1?'s':'')+' de clients professionnels que tu peux signer (« Marché & clients »).');
 if(x.scandalUntil>s.t)add(1,'Scandale en cours : demande −30 % pendant encore '+aiDays(x.scandalUntil-s.t)+'.');
 if(x.chip.phase===1&&x.chip.stall)add(1,'Le projet de puce maison est suspendu faute de trésorerie.');
 if(x.chip.phase===2&&aiFabDown())add(2,'Ton partenaire de fabrication est perturbé ce trimestre : capacité réduite.');
}
/* ---------- Branchements ---------- */
const _hc65=handleChange;
handleChange=function(target){
 const id=target.id, num=Number(target.value);
 if(id==='aiLine'){aiSel.line=clip(num|0,0,4);render(true);return;}
 if(id==='aiChipGen'){aiChipSel.gen=clip(num|0,2,4);render(true);return;}
 if(id==='aiChipPartner'){aiChipSel.partner=clip(num|0,0,2);render(true);return;}
 if(id==='aiChipBudget'){aiChipSel.budget=clip(num|0,0,2);render(true);return;}
 if(id==='aiPriceMul'){if(!canWrite())return;aiLab().x.pricing.mul=Math.round(clip(num,.6,1.6)*10)/10;save();render(true);return;}
 if(id==='aiPriceMode'){if(!canWrite())return;aiLab().x.pricing.mode=clip(num|0,0,1);save();render(true);return;}
 _hc65(target);
};
function aiLineHint(){
 const L=aiSel.line, nm=['web','licence','annotation','synthétique','groupe'], up=[],dn=[];
 AI_LINE_DQ[L].forEach((v,k)=>{if(v>1)up.push(nm[k]+' ×'+aiFr(v,2));if(v<1)dn.push(nm[k]+' ×'+aiFr(v,2));});
 return 'Marché ×'+aiFr(AI_LINES[L][1],2)+' · prix ×'+aiFr(AI_LINES[L][2],2)+' · niveau du marché '+(AI_LINES[L][3]>=0?'+':'−')+Math.abs(AI_LINES[L][3])+' pt'+(up.length?' · données favorables : '+up.join(', '):'')+(dn.length?' · défavorables : '+dn.join(', '):'')+(L===2?' · jusqu’à 60 % de synthétique toléré':'')+(L>=3?' · incidents plus coûteux':'')+'.';
}

const _handleChangeX5=handleChange;
handleChange=function(target){
 const id=target.id, num=Number(target.value);
 const ident=k=>{if(!canWrite())return true;aiIdent()[k]=num;save();render(true);return true;};
 if(id==='aiShape'){ident('shape');return;}
 if(id==='aiSym'){ident('sym');return;}
 if(id==='aiBg'){ident('bg');return;}
 if(id==='aiFg'){ident('fg');return;}
 if(id==='aiRing'){ident('ring');return;}
 if(id==='aiName'){
  if(!canWrite())return;
  const e=aiLab(), n=aiClean(target.value);
  if(e.id.founded){if(n.length>=2)e.id.name=n;}else aiDraft.name=n;
  save();render(true);return;
 }
 if(id==='aiDcCountry'){aiBuild={...aiBuild,country:clip(num|0,0,countries.length-1)};render(true);return;}
 if(id==='aiDcTier'){aiBuild={...aiBuild,tier:clip(num|0,0,3)};render(true);return;}
 if(id==='aiDcCool'){aiBuild={...aiBuild,cool:clip(num|0,0,2)};render(true);return;}
 if(id==='aiDcContract'){aiBuild={...aiBuild,contract:clip(num|0,0,2)};render(true);return;}
 if(id==='aiCloud'){if(!canWrite())return;aiLab().cloud.uc=clip(Math.round(num),0,1e6);save();render(true);return;}
 if(id==='aiAlloc'){if(!canWrite())return;aiLab().alloc=clip(Math.round(num/10)*10,0,100);save();render(true);return;}
 if(id==='aiPay'){if(!canWrite())return;aiLab().talent.pay=clip(num|0,0,3);save();render(true);return;}
 _handleChangeX5(target);
};
const _computeESGX5=computeESG;
computeESG=function(){return Math.round(clip(_computeESGX5()-aiESGPenalty(),0,100));};
NAV_ICONS.ai='<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>';
tabs.push(['ailab','Laboratoire d’IA','◈'],['aimarket','Marché & clients IA','▤'],['aiinfra','Infrastructure IA','▦'],['aimodels','Modèles & données','◇'],['aitalent','Talents & conformité','♙'],['aifund','Finance & R&D IA','◉']);
pages.ailab=aiLabPage;pages.aiinfra=aiInfraPage;pages.aimodels=aiModelsPage;pages.aitalent=aiTalentPage;pages.aimarket=aiMarketPage;pages.aifund=aiFundPage;
HUBS.splice(HUBS.length-1,0,['ai','IA','ai',[['ailab','Laboratoire'],['aimarket','Marché & clients'],['aiinfra','Infrastructure'],['aimodels','Modèles & données'],['aitalent','Talents & conformité'],['aifund','Finance & R&D']]]);


/* Bouton « Plein écran » dans la barre du haut */
(function(){
 const pause=byId('pause');
 if(!pause||!document.fullscreenEnabled)return;
 const b=document.createElement('button');
 b.id='fs';b.type='button';
 const label=()=>{b.textContent=document.fullscreenElement?'Quitter le plein écran':'⛶ Plein écran';b.setAttribute('aria-pressed',document.fullscreenElement?'true':'false');};
 b.onclick=()=>{
  try{
   const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
   if(r&&r.catch)r.catch(()=>notice('Plein écran indisponible ici : ouvre le fichier directement dans ton navigateur, ou appuie sur F11.','info'));
  }catch(e){notice('Plein écran indisponible ici : appuie sur F11.','info');}
 };
 document.addEventListener('fullscreenchange',label);
 pause.insertAdjacentElement('afterend',b);label();
})();


