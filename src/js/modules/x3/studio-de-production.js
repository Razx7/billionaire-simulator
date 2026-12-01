/* ---------- 4. Studio de production ---------- */
const studioCost=(type,tier)=>Math.round(s.v4.x3.studio.cap*studioTypes[type].cost*studioTiers[tier][1]);
function studioRelease(p){
 const q=clip(p.q+studioTiers[p.tier][2]+.06*p.mkt+.012*mediaBonus(),0,1);
 const cls=q<.32?0:q<.68?1:q<.90?2:3;
 const [lo,hi]=studioTypes[p.type].m[cls], u=hash32(x3Salt()+603,p.start,p.type*10+p.tier);
 p.cls=cls;p.total=Math.round(p.cost*(lo+(hi-lo)*u));p.paid=0;p.state='run';p.tailEnd=s.t+studioTypes[p.type].tail;
 const tone=cls>=2?'good':cls===0?'bad':'info';
 log('Sortie : '+p.name,studioClasses[cls]+' · recettes attendues '+compact(p.total)+' sur '+secondsLabel(studioTypes[p.type].tail)+'.',tone);
 extNotice('Sortie · '+p.name+' : '+studioClasses[cls]+' (recettes attendues '+compact(p.total)+').',tone);
}
function studioDaily(){
 const e=s.v4.x3.studio, left=[];
 for(const p of e.projects){
  if(p.state==='dev'&&p.devEnd<=s.t){
   p.state='preview';p.previewUntil=s.t+180;
   p.signal=clip(Math.round(1+4*clip(p.q+(hash32(x3Salt()+602,p.start,p.type)-.5)*.4,0,1)),1,5);
   extNotice('Avant-première · '+p.name+' : avis du public '+p.signal+' / 5. Tu peux soutenir la sortie ou la lancer.','info');
  }
  if(p.state==='preview'&&p.previewUntil<=s.t)studioRelease(p);
  if(p.state==='run'){
   const last=p.tailEnd<=s.t, per=Math.round(p.total/Math.max(1,studioTypes[p.type].tail/DAY));
   const pay=last?Math.max(0,p.total-p.paid):Math.min(Math.max(0,p.total-p.paid),per);
   if(pay>0){give(pay);p.paid=round(p.paid+pay);journal('Recettes de production',pay,p.name);}
   if(last){
    const profit=round(p.total-p.cost-p.spent);
    e.profit=round(e.profit+profit);if(p.cls>=2)e.hits++;else if(p.cls===0)e.flops++;
    e.history.push({name:p.name,type:p.type,cls:p.cls,profit});while(e.history.length>6)e.history.shift();
    log('Fin d’exploitation',p.name+' · résultat '+(profit>=0?'+':'')+compact(profit)+'.',profit>=0?'good':'bad');
    continue;
   }
  }
  left.push(p);
 }
 e.projects=left;
}
function extrasDay3(){
 ensureX3();
 distressDaily();tradeDaily();studioDaily();
}

onDay(extrasDay3);
