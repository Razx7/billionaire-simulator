const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1360,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await p.goto('file://'+process.argv[2]); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const info=await p.evaluate(()=>{
  offlineRunning=true; s=fresh();s.seed=31;s.cash=6e8;session=true;s.paused=true;ensureV4();
  const T=f=>{try{f();}catch(e){}};
  for(let i=0;i<companyCatalog.length&&s.businesses.filter(Boolean).length<6;i++)T(()=>buyBusiness(i));
  for(let i=0;i<3;i++)T(()=>{selectedCountry=0;actions.buyEstate&&actions.buyEstate(i);});
  T(()=>{aiDraft.name='Prométhée';actions.aiFound();});
  for(let i=0;i<4000;i++){T(()=>step());}
  navigate(tabIndex('dashboard'));render(true);
  return {net:Math.round(worth()),hist:s.history.length,biz:s.businesses.filter(Boolean).length,est:s.estates.filter(Boolean).length};
 });
 console.log(info);
 await p.waitForTimeout(500);
 await p.screenshot({path:'shots/dz-desktop.png',fullPage:true});
 // interactions
 const R=await p.evaluate(()=>{
  const pl=document.querySelectorAll('.dz-planet'); const out={planets:pl.length};
  if(pl[1]){pl[1].dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));out.detail=document.getElementById('dzDetail').innerText.slice(0,80);out.sel=document.querySelectorAll('.dz-planet.sel').length;}
  const svg=document.getElementById('dzChart');
  if(svg){const r=svg.getBoundingClientRect();svg.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:r.left+r.width*.6,clientY:r.top+50}));out.tip=document.getElementById('dzTip').innerText;out.cur=document.getElementById('dzCur').style.display;}
  return out;
 });
 console.log(R);
 await p.screenshot({path:'shots/dz-hover.png',fullPage:false});
 // palette
 await p.keyboard.press('Control+k'); await p.waitForTimeout(200);
 await p.keyboard.type('ban'); await p.waitForTimeout(150);
 await p.screenshot({path:'shots/dz-pal.png'});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300);
 console.log('après palette:',await p.evaluate(()=>tab));
 // clic planète + tuiles + range + classic
 await p.evaluate(()=>{navigate(tabIndex('dashboard'));render(true);});
 await p.click('.dz-planet >> nth=1',{force:true}); console.log('après clic planète:',await p.evaluate(()=>tab));
 await p.evaluate(()=>{navigate(tabIndex('dashboard'));render(true);});
 await p.click('button[data-action="dzRange"][data-i="30"]'); console.log('range:',await p.evaluate(()=>dz.range));
 await p.click('button[data-action="dzClassic"]'); console.log('classic:',await p.evaluate(()=>[dz.classic,!!document.querySelector('.hero')]));
 await p.click('button[data-action="dzClassic"]');
 await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>{navigate(tabIndex('dashboard'));render(true);});
 await p.screenshot({path:'shots/dz-mobile.png',fullPage:true});
 console.log('overflow mobile:',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));
 console.log(errs); await b.close();
})();
