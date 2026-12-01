/* ---------- 2. Commerce international ---------- */
function tradePressure(g,c){
 const r=s.v4.x3.trade.press.find(p=>p.g===g&&p.c===c);
 return r?r.v*Math.exp(-(s.t-r.t)/900):0;
}
function tradeAddPress(g,c,dv){
 const e=s.v4.x3.trade;
 let r=e.press.find(p=>p.g===g&&p.c===c);
 if(!r){r={g,c,v:0,t:s.t};e.press.push(r);}
 r.v=clip(r.v*Math.exp(-(s.t-r.t)/900)+dv,-.5,.5);r.t=s.t;
 if(e.press.length>80)e.press=e.press.filter(p=>Math.abs(p.v)>.01).slice(-80);
}
function tradePrice(g,c){
 const [,base,a,b,d]=TRADE_GOODS[g], p=place(c), salt=x3Salt();
 const m=1+.18*(a*(p.wage-1)+b*(p.energy-1)+d*(p.demand-1))+(hash32(salt+401,c,g)-.5)*.05;
 const wave=Math.sin(s.t/(500+g*70)+hash32(salt+402,c,g)*6.283)*.03+(hash32(salt+403,c*8+g,Math.floor(s.t/300))-.5)*.06;
 return Math.max(.01,base*m*(1+wave)*(1+tradePressure(g,c)));
}
const tradeTariff=(g,c)=>.02+.06*hash32(x3Salt()+404,c,g);
const tradeDuration=(from,to)=>120+110*Math.abs(regionOfCountry(from)-regionOfCountry(to));
const tradeSlots=e=>TRADE_SLOTS_BASE+e.fleet;
const tradeShipCap=e=>Math.round(e.cap*(1+.4*(e.fleet-1)));
const tradeFleetCost=e=>Math.round(e.cap*2*e.fleet);
const pct1=n=>(n*100).toFixed(1).replace('.',',')+' %';
let tradeDraft={g:0,from:0,to:1,ins:'0'};
function tradeMargin(g,from,to,insured){
 const pO=tradePrice(g,from), pD=tradePrice(g,to);
 return pD*(1-tradeTariff(g,to))/(pO*(1+TRADE_FEE+(insured?TRADE_INSURANCE:0)))-1;
}
function tradeBestRoutes(g,insured){
 const ps=countries.map((_,c)=>[c,tradePrice(g,c)]);
 const cheap=[...ps].sort((a,b)=>a[1]-b[1]).slice(0,8), dear=[...ps].sort((a,b)=>b[1]-a[1]).slice(0,8), out=[];
 for(const [a] of cheap)for(const [b] of dear)if(a!==b)out.push([a,b,tradeMargin(g,a,b,insured)]);
 return out.sort((x,y)=>y[2]-x[2]).slice(0,5);
}
function tradeDaily(){
 const e=s.v4.x3.trade, left=[], salt=x3Salt();
 for(const sh of e.shipments){
  if(sh.arrive>s.t){left.push(sh);continue;}
  const dis=activeDisruption();
  if(dis&&!sh.delayed&&(regionOfCountry(sh.from)===dis.region||regionOfCountry(sh.to)===dis.region)){
   sh.arrive=s.t+150;sh.delayed=1;left.push(sh);
   log('Cargaison retardée',TRADE_GOODS[sh.g][0]+' : '+dis.label+'. Arrivée repoussée de '+secondsLabel(150)+'.','bad');
   continue;
  }
  const loss=hash32(salt+405,sh.start,sh.g*60+sh.from)<.06?(sh.insured?.1:.4):0;
  const pD=tradePrice(sh.g,sh.to), rev=round(sh.units*(1-loss)*pD*(1-tradeTariff(sh.g,sh.to))), profit=round(rev-sh.cost);
  transferIn(rev);if(profit>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+profit);
  e.profit=round(e.profit+profit);e.done++;if(loss)e.lost++;
  tradeAddPress(sh.g,sh.to,sh.units*pD/(e.cap*30));
  journal('Négoce international',rev,TRADE_GOODS[sh.g][0]+' · '+place(sh.from).name+' → '+place(sh.to).name);
  const t=(loss?'Cargaison pillée · ':profit>=0?'Cargaison vendue · ':'Vente à perte · ')+TRADE_GOODS[sh.g][0];
  const d=place(sh.from).name+' → '+place(sh.to).name+' : '+(profit>=0?'+':'')+compact(profit)+(loss?' ('+Math.round(loss*100)+' % de la cargaison perdue)':'')+'.';
  log(t,d,profit>=0?'good':'bad');extNotice(t+' · '+d,profit>=0?'good':'bad');
 }
 e.shipments=left;
}

