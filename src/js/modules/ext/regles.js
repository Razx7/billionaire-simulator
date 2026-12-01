const RENO_BUCKET=600, RENO_SLOTS=3, RENO_LISTINGS=5, RENO_BUY_FEE=.06, RENO_SELL_FEE=.05, RENO_GAIN=[0,.12,.20,.29];
const PATENT_FEE=.12, PATENT_REVIEW=240, PATENT_TERM=7200, PATENT_RENEW=.5, LICENCE_TERM=1500, LICENCE_MIN_LEFT=300;
const ANGEL_BUCKET=900, ANGEL_PITCHES=4, ANGEL_MAX=12;
const licenceTiers=[['PME régionale',1],['Groupe industriel',2.6],['Rival concurrent',4]];
const angelPrefix=['Nova','Kali','Orbi','Vita','Terra','Flux','Lumi','Zeno','Axi','Pico','Verda','Sola','Neuro','Mobi','Agri','Cryo','Opti','Hydra','Astra','Syn'];
const angelSuffix=['tech','ly','io','ware','labs','gen','scope','ia','nova','works','mind','grid'];
const angelSpans={fail:[300,900],zombie:[900,1800],acq:[900,2400],ipo:[1500,3600],mega:[2400,4800]};

function extRefresh(){
 ensureExt();
 const e=s.v4.ext, rb=Math.floor(s.t/RENO_BUCKET), ab=Math.floor(s.t/ANGEL_BUCKET);
 if(e.reno.bucket!==rb){e.reno.bucket=rb;e.reno.taken=[];e.reno.cap=Math.max(60000,worth()*.3);}
 if(e.angel.bucket!==ab){e.angel.bucket=ab;e.angel.taken=[];e.angel.cap=Math.max(500,worth()*.004);}
}
const extNotice=(message,tone='info')=>{if(session&&!offlineRunning)notice(message,tone);};

/* ---------- Rénovation-revente ---------- */
const renoRef=type=>properties[type][1]*macro()[3]*(activeEvent()?.[6]||1);
function renoListing(k){
 const e=s.v4.ext, h=n=>hash32(e.salt,e.reno.bucket,k*13+n);
 const pool=estateCatalog.map((_,i)=>i).filter(i=>properties[i][1]<=e.reno.cap&&properties[i][1]>=e.reno.cap*.003).sort((a,b)=>properties[a][1]-properties[b][1]);
 const list=pool.length?pool:[0];
 const type=list[Math.min(list.length-1,Math.floor(Math.pow(h(1),.6)*list.length))];
 const ref=renoRef(type), disc=.62+.22*h(2), cond=1+Math.floor(h(3)*3), lemon=h(4)<.15;
 const luck=lemon?.82+.06*h(5):.97+.09*h(5);
 const ask=round(ref*disc), fee=round(ask*RENO_BUY_FEE), works=round(ref*(.07+.05*cond));
 const dur=Math.round((300+240*cond)*(1+Math.log10(Math.max(1,properties[type][1]/20000))*.2));
 const mid=round(ref*(1+RENO_GAIN[cond])*.99*(1-RENO_SELL_FEE));
 return {k,type,ref,disc,cond,luck,ask,fee,works,dur,total:ask+fee+works,mid};
}
const renoSalePrice=p=>round(renoRef(p.type)*(1+RENO_GAIN[p.cond])*p.luck);
const renoNet=p=>round(renoSalePrice(p)*(1-RENO_SELL_FEE));

/* ---------- Brevets & licences ---------- */
const patentItem=t=>s.v4.ext.patents.items.find(x=>x.tech===t);
const patentStatus=it=>!it?'none':it.ready>s.t?'review':it.expires>s.t?'granted':'expired';
const royaltyDay=(tech,tier)=>round(techs[tech][1]*.0003*licenceTiers[tier][1]*macro()[1]);
const patentLeader=()=>{
 let best=-1;
 s.rivals.forEach((r,i)=>{if(!r.failed&&(best<0||rivalValue(r)>rivalValue(s.rivals[best])))best=i;});
 return best;
};
const licenceActive=l=>l.end>s.t;
const patentPerDay=()=>sum(s.v4.ext.patents.items,it=>patentStatus(it)==='granted'?sum(it.licences.filter(licenceActive),l=>royaltyDay(it.tech,l.tier)):0);

/* ---------- Investisseur providentiel ---------- */
function angelFate(q,r,u){
 const pZ=.15,pA=.07+.13*q,pU=.012+.05*q,pM=.003+.007*q;
 let c=0;
 if(r<(c+=pM))return ['mega',25+45*u];
 if(r<(c+=pU))return ['ipo',6+10*u];
 if(r<(c+=pA))return ['acq',1.4+1.6*u];
 if(r<(c+=pZ))return ['zombie',.4+.7*u];
 return ['fail',u<.25?u*.4:0];
}
function angelPitch(k){
 const e=s.v4.ext, h=n=>hash32(e.salt+7919,e.angel.bucket,k*17+n);
 const q=h(1), sector=Math.floor(h(2)*8);
 const raw=angelPrefix[Math.floor(h(3)*angelPrefix.length)]+angelSuffix[Math.floor(h(4)*angelSuffix.length)];
 const ask=round(e.angel.cap*(.6+.9*h(5))), equity=Math.round(8+17*h(6));
 const signal=n=>clip(Math.round(1+4*clip(q+(h(7+n)-.5)*.5,0,1)),1,5);
 const [kind,mult]=angelFate(q,h(11),h(12));
 const [lo,hi]=angelSpans[kind];
 return {k,sector,name:raw[0].toUpperCase()+raw.slice(1),ask,equity,valuation:round(ask*100/equity),
  team:signal(0),market:signal(1),product:signal(2),kind,mult:Math.round(mult*100)/100,span:Math.round(lo+(hi-lo)*h(13))};
}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const angelStage=k=>{const t=s.t-k.start;return t<600?'Amorçage':t<1500?'Série A':t<2700?'Série B':'Pré-introduction';};

