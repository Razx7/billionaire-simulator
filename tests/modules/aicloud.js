const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const cashes=(process.argv[3]||'3e7,1e8').split(',').map(Number), years=Number(process.argv[4]||6);
 const R=await p.evaluate(([cashes,years])=>{
  offlineRunning=true; const out=[]; const tryDo=f=>{try{f();return true;}catch(e){return false;}};
  const inp=(id,v)=>{let e=document.getElementById(id);if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e);}e.value=v;};
  for(const cash0 of cashes){
   s=fresh();s.seed=31;s.cash=cash0+2e6;session=true;s.paused=true;ensureV4(); inp('aiQty',50); inp('aiDataQty',100);
   aiDraft.name='Cloud Lab'; actions.aiFound(); const e=aiLab(); const snaps=[]; let first=null, lead=null, minCash=s.cash;
   for(let d=1;d<=years*360;d++){
    s.t=d*DAY; aiDaily();
    if(d===1)tryDo(()=>actions.aiStarter());
    if(d%5===0){
     const live=aiLive(e), F=aiFront(), run=e.models.find(m=>m.id===e.run&&m.status==='train'), liveQ=live?live.q:0, reserve=aiDailyCost()*60;
     const m=e.models.find(x=>x.status==='eval'); if(m){ if(!live||m.q>live.q+2){tryDo(()=>actions.aiPublish(m.id));} else actions.aiShelve(m.id); }
     if(!run){
      // prochaine classe : la plus grande dont le coût cloud est supportable
      let pick=-1; const cap=aiCloudCap(), price=.7*aiPrice();
      for(let c=3;c>=0;c--){const C=AI_CLASSES[c][1], rent=Math.min(cap,Math.ceil(C/200/.8)), days=C/(rent*.8); const cost=days*rent*price*(1+.5*rent/cap)+aiDuNeed(C)*AI_DATA[1][1]*Math.pow(1.06,aiYears()); const q=aiBaseQ(C,aiDuNeed(C),60,e); if(q>liveQ+4&&cost<(s.cash-reserve)*.6&&days<=260){pick=c;break;}}
      if(pick>=0){const C=AI_CLASSES[pick][1]; e.alloc=80; e.cloud.uc=Math.min(aiCloudCap(),Math.ceil(C/200/.8)); const need=aiDuNeed(C),have=aiDataStats(e).V; if(have<need)tryDo(()=>aiBuyData(1,Math.ceil(need-have))); if(e.talent.res<Math.min(12,2+pick*3))tryDo(()=>actions.aiHire(0,Math.min(2,Math.min(12,2+pick*3)-e.talent.res))); tryDo(()=>actions.aiTrain(pick));}
      else if(!run){ // service des clients seulement : louer au plus la demande
       const share=live?aiShare(live.q,F):0, dem=aiDemand()*share*(.7+.007*e.rep); e.alloc=0; e.cloud.uc=live?Math.min(aiCloudCap(),Math.floor(dem*.6)):0; }
     }else{ const need=(1-run.prog)*run.C/150; e.alloc=clip(Math.round(need/Math.max(1,aiCompute().uc)*10)*10,20,90); }
     if(live&&first===null)first=d; if(live&&lead===null&&live.q>=F-3)lead=d;
    }
    if(s.cash<minCash)minCash=s.cash;
    if(d%360===0){const live=aiLive(e);snaps.push({y:d/360,q:live?+live.q.toFixed(0):0,F:+aiFront().toFixed(0),rev:Math.round(e.fin.rev),cost:Math.round(e.fin.cost),cash:Math.round(s.cash),cloud:aiCloudUC(e),res:e.talent.res,arrears:Math.round(e.fin.arrears),models:e.stats.trained});}
   }
   out.push({cash0,first:first&&+(first/360).toFixed(2),lead:lead&&+(lead/360).toFixed(2),minCash:Math.round(minCash),snaps,life:{rev:Math.round(e.fin.lifeRev),cost:Math.round(e.fin.lifeCost)}});
  }
  return out;
 },[cashes,years]).catch(e=>({ERR:e.message,stack:e.stack}));
 if(R.ERR)console.log(R); else for(const r of R){console.log('\n=== cash',r.cash0,'| 1er modèle en ligne (an)',r.first,'| à moins de 3 pts du marché (an)',r.lead,'| trésorerie min',r.minCash,'| rec cumulées',r.life.rev,'coûts',r.life.cost);for(const x of r.snaps)console.log(JSON.stringify(x));}
 await b.close();
})();
