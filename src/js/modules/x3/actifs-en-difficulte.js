/* ---------- 1. Actifs en difficulté ---------- */
const DISTRESS_LIFE=600, DISTRESS_LIFE_BG=450;
function distressMake(h,from,why,scale,life){
 const e=s.v4.x3.distress, w=worth(), cap=Math.max(2000,w*.01);
 const target=clip(scale||cap*(.6+2*h(1)),cap*.4,cap*4), country=s.profile.country, mm=macro()[3];
 let lot=null;
 if(h(2)<.65){
  const cand=companyCatalog.map((_,i)=>i).filter(i=>freeCompany(i)!==undefined&&(companies[i].tech===undefined||s.tech[companies[i].tech])).map(i=>{
   const L=1+(target/(companies[i].price*.85*mm)-.77)/.69;return [i,L];
  }).filter(([,L])=>L>=2&&L<=16);
  if(cand.length){
   const [i,Lf]=cand[Math.floor(h(3)*cand.length)], level=Math.round(Lf);
   const tmp={level,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(country)}};
   const stress=Math.round(h(5)*55), estClean=businessValue(tmp,i);
   const loan=h(6)<.6?round(estClean*(.05+.35*h(7))):0, price=round(estClean*(.45+.35*h(8)));
   const quality=1-((stress/55)*.6+(loan>0?Math.min(1,loan/(estClean*.4)):0)*.4);
   lot={kind:'biz',item:i,level,stress,loan,factor:1,tenant:100,price,est:estClean,signal:clip(Math.round(1+4*clip(quality+(h(9)-.5)*.5,0,1)),1,5)};
  }
 }
 if(!lot){
  const cand=estateCatalog.map((_,t)=>t).filter(t=>freeEstate(t)!==undefined).map(t=>{
   const v=estateValue({level:0,factor:1,country,ready:0},t);return [t,v];
  }).filter(([,v])=>v>=target*.3&&v<=target*3);
  const pool=cand.length?cand:estateCatalog.map((_,t)=>[t,estateValue({level:0,factor:1,country,ready:0},t)]).filter(([t])=>freeEstate(t)!==undefined).sort((a,b)=>Math.abs(a[1]-target)-Math.abs(b[1]-target)).slice(0,1);
  if(!pool.length)return null;
  const [t]=pool[Math.floor(h(3)*pool.length)], level=Math.floor(h(4)*4), factor=Math.round((.8+.2*h(5))*100)/100, tenant=Math.round(55+45*h(6));
  const estClean=estateValue({level,factor:1,country,ready:0},t), price=round(estClean*(.45+.35*h(8)));
  const quality=((factor-.8)/.2)*.5+((tenant-55)/45)*.5;
  lot={kind:'estate',item:t,level,stress:0,loan:0,factor,tenant,price,est:estClean,signal:clip(Math.round(1+4*clip(quality+(h(9)-.5)*.5,0,1)),1,5)};
 }
 lot.id=e.seq++;lot.born=s.t;lot.until=s.t+life;lot.from=from;lot.why=why;
 e.lots.push(lot);
 while(e.lots.length>DISTRESS_MAX)e.lots.shift();
 return lot;
}
function distressName(l){return l.kind==='biz'?companies[l.item].name:properties[l.item][0];}
function distressAnnounce(l){
 const who=l.from>=0?'Liquidation de '+rivalName(l.from):'Faillite d’un exploitant';
 extNotice('Vente en difficulté · '+who+' : '+distressName(l)+' à '+compact(l.price)+'.','info');
 log('Vente en difficulté',who+' · '+distressName(l)+' · '+compact(l.price)+' pendant '+secondsLabel(l.until-s.t)+'.','info');
}
function distressDaily(){
 const e=s.v4.x3.distress, d=day();
 e.lots=e.lots.filter(l=>l.until>s.t);
 if(e.day===d)return;
 e.day=d;
 if(e.lots.length>=DISTRESS_MAX)return;
 const cyc=macro()[0], p=cyc==='Krach'?.05:cyc==='Récession'?.035:.012;
 const h=n=>hash32(x3Salt()+501,d,n);
 if(h(1)>=p)return;
 const l=distressMake(h,-1,'faillite',0,DISTRESS_LIFE_BG);
 if(l)distressAnnounce(l);
}
function distressFromRival(i,value){
 ensureV4();
 if(!s.v4.x3)return;
 const e=s.v4.x3.distress;
 if(e.lots.length>=DISTRESS_MAX)return;
 const h=n=>hash32(x3Salt()+511,s.t,i*13+n), cap=Math.max(2000,worth()*.01);
 const l=distressMake(h,i,'liquidation',clip(value*.2,cap*.4,cap*4),DISTRESS_LIFE);
 if(l)distressAnnounce(l);
}
const _rivalStepX3=rivalStep;
rivalStep=function(marketMove){
 const snap=s.rivals.map(r=>r.failed?-1:r.biz+r.estate);
 _rivalStepX3(marketMove);
 try{
  s.rivals.forEach((r,i)=>{
   if(snap[i]>=0&&r.failed&&s.log.slice(-8).some(x=>x[1]==='Liquidation de '+rivalName(i)))distressFromRival(i,snap[i]);
  });
 }catch(err){console.error(err);}
};

