const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(async()=>{
  const R={}; offlineRunning=true; const real=casinoRand;
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=1e13;session=true;s.paused=true;ensureV4();casinoBet=0;rouBets=[];rouPrev=[];for(const k in casLast)casLast[k]=null;casinoRand=real;};
  const setBet=v=>{casinoBet=v;let e=byId('casinoBet');if(e)e.value=v;};
  const err=fn=>{try{fn();return 'aucune erreur';}catch(e){return e.message;}};
  fresh0(); setBet(10000); const sess=cas().session; sess.pct=.05;sess.stop=50000;
  let blocked=null,n=0; for(let i=0;i<500;i++){try{actions.slotSpin();n++;}catch(e){blocked=e.message;break;}}
  R.stopLoss={spins:n,loss:sess.stakes-sess.paid,blocked};
  actions.casNewSession(); R.afterNew=err(()=>actions.slotSpin());
  fresh0(); s.v4.x4={casino:{bj:{hands:[{c:[1,2],bet:10,done:true}],dealer:[3,4]}}};x4Checked=new WeakSet();ensureX4(); R.doneHand=cas().bj;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R)); console.log('errors',errs); await b.close();
})();
