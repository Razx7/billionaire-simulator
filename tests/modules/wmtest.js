const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:1000}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+require('path').resolve(__dirname,'..','..','index.html')+''); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; s=fresh();s.seed=8;s.cash=3e9;session=true;s.paused=true;ensureV4();
  const T=f=>{try{f();}catch(e){}};
  const e=document.createElement('input');e.id='estateCountry';e.value='0';document.body.appendChild(e);
  let n=0;for(let i=0;i<companyCatalog.length&&n<6;i++){try{firmCountry=0;buyBusiness(i);n++;}catch(x){}}
  for(const [i,b] of s.businesses.entries())if(b){b.office.country=(i*7)%34;b.office.exportTo=(i*11+3)%34;}
  T(()=>{selectedCountry=5;actions.property(0,0);});
  for(let k=0;k<200;k++)T(()=>step());
  s.v4.disruption={region:1,until:s.t+120,label:'Test blocage'};
  navigate(tabIndex('world'));render(true);
  const R={dots:document.querySelectorAll('circle.wm-dot').length,routes:document.querySelectorAll('path.wm-route').length,own:document.querySelectorAll('circle.wm-own').length,alert:document.querySelectorAll('circle.wm-alert').length,bad:/undefined|NaN/.test(document.getElementById('view').innerText)};
  for(let j=0;j<7;j++){actions.wmLayer(j);R['l'+j]=!/undefined|NaN/.test(document.getElementById('view').innerText);}
  actions.wmLayer(0);
  const d=document.querySelectorAll('circle.wm-dot')[3];d.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));R.tip=document.getElementById('wmTip').hidden===false&&document.getElementById('wmTip').innerText.slice(0,40);
  d.dispatchEvent(new MouseEvent('mouseout',{bubbles:true}));R.tipHidden=document.getElementById('wmTip').hidden;
  d.dispatchEvent(new MouseEvent('click',{bubbles:true}));R.sel=selectedCountry;
  wmLive();R.night=document.getElementById('wmNight').getAttribute('x');
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs);
 await p.evaluate(()=>{actions.wmLayer(0);navigate(tabIndex('world'));render(true);});
 await p.waitForTimeout(500); await p.screenshot({path:'/tmp/wm-score.png',fullPage:true});
 await p.evaluate(()=>{actions.wmLayer(1);}); await p.screenshot({path:'/tmp/wm-presence.png',clip:{x:240,y:150,width:1360,height:760}});
 await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>render(true)); console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));
 await b.close();
})();
