const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1360,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(()=>{
  offlineRunning=true; const R={fail:[]}; const T=(n,f)=>{try{f();}catch(e){R.fail.push(n+': '+e.message);}};
  s=fresh();s.seed=21;s.cash=3e9;session=true;s.paused=true;ensureV4();
  navigate(tabIndex('estate'));render(true); R.estEmpty=/Aucun bien pour l’instant/.test(document.body.innerText);
  navigate(tabIndex('owned'));render(true); R.coEmpty=/Aucune société/.test(document.body.innerText);
  const e=document.createElement('input');e.id='estateCountry';e.value='0';document.body.appendChild(e);
  for(let i=0;i<6;i++)T('estate'+i,()=>{selectedCountry=i%3;actions.property(i,0);});
  for(let i=0;i<companyCatalog.length&&s.businesses.filter(Boolean).length<7;i++)T('biz',()=>buyBusiness(i));
  for(const i of s.businesses.keys())if(s.businesses[i])T('hire',()=>{actions.hire(i,0);});
  for(let k=0;k<600;k++)T('step',()=>step());
  navigate(tabIndex('estate'));render(true); R.estTiles=document.querySelectorAll('.ov-tile').length; R.estBad=/undefined|NaN/.test(document.getElementById('view').innerText); R.estDonut=!!document.querySelector('.mk-donut');
  document.querySelector('.ov-tile')&&document.querySelector('.ov-tile').click(); R.mode=listingMode;
  navigate(tabIndex('owned'));render(true); R.coTiles=document.querySelectorAll('.ov-cot').length; R.coBad=/undefined|NaN/.test(document.getElementById('view').innerText); R.coBars=document.querySelectorAll('.ov-bar').length;
  const t=document.querySelector('.ov-cot'); t&&t.click(); R.panel=!!document.getElementById('company-panel')||activeCompany;
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R)); console.log(errs);
 await p.evaluate(()=>{navigate(tabIndex('estate'));render(true);}); await p.screenshot({path:'shots/ov-estate.png',fullPage:true});
 await p.evaluate(()=>{navigate(tabIndex('owned'));render(true);}); await p.screenshot({path:'shots/ov-owned.png',fullPage:true});
 await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>render(true)); console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));
 await b.close();
})();
