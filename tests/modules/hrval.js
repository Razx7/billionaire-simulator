const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage();
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={};
  const chk=(lbl,mut)=>{s=fresh();s.seed=9;s.cash=5e8;session=true;s.paused=true;ensureV4();let idx=-1;for(let i=0;i<companyCatalog.length&&idx<0;i++){try{buyBusiness(i);if(s.businesses[i])idx=i;}catch(e){}}const bz=s.businesses[idx];bz.level=6;staffIndex=idx;mut&&mut(bz,idx);for(let k=0;k<50;k++)step();
   try{const d=JSON.parse(JSON.stringify(s));validate(migrate(d));R[lbl]='ok';}catch(e){R[lbl]=e.message;}};
  chk('base');
  chk('RH',(bz,idx)=>{actions.hrHire(idx);actions.hrToggle(idx,0);bz.office.hrRole=1;bz.office.hrTarget=5;});
  chk('RH+fix',(bz,idx)=>{actions.hrHire(idx);});
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(R); await b.close();
})();
