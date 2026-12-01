const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:420,height:800},hasTouch:true});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+f+'#debug'); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const det=await p.evaluate(()=>{ s=fresh(); s.seed=5; s.cash=3e9; session=true; s.paused=true; for(let i=0;i<10;i++){try{buyBusiness(i)}catch(e){}} for(let i=0;i<200;i++)step(true);
   for(let i=0;i<tabs.length;i++){navigate(i); const d=document.querySelector('#view details'); if(d){d.open=true;render(true);return tabs[i][0]+': stays open='+document.querySelector('#view details').open;}} return 'no tab with details'; });
 console.log('details:',det);
 const r=await p.evaluate(async()=>{
  navigate(tabs.findIndex(t=>t[0]==='empire')); await new Promise(r=>setTimeout(r,400));
  const c=document.getElementById('empire-canvas'),before=c; render(true);
  const out={canvasPersisted:document.getElementById('empire-canvas')===before,hasTools:!!document.querySelector('.empire-tools'),hint:document.querySelector('.card.section small.muted')?.textContent.slice(0,40)};
  const rect=c.getBoundingClientRect(); const fire=(type,id,x,y)=>c.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',isPrimary:id===1,bubbles:true,cancelable:true,clientX:rect.left+x,clientY:rect.top+y,button:0,buttons:1}));
  const uz0=empireView().uz;
  fire('pointerdown',1,150,200); fire('pointerdown',2,250,200);
  fire('pointermove',2,350,200); await new Promise(r=>setTimeout(r,50));   // écartement 100 -> 200
  const mid=empireView().uz;
  fire('pointerup',1,150,200); fire('pointerup',2,350,200);
  out.pinch={before:uz0,after:+mid.toFixed(2)};
  c.focus(); const key=k=>c.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
  key('+'); const a=empireView().uz; key('-'); key('ArrowLeft'); const px=empireView().panX; key('0'); const v=empireView();
  out.keyboard={plus:+a.toFixed(2),panXafterLeft:px,afterReset:[v.uz,v.panX,v.panY]};
  document.querySelector('[data-empire="in"]').click(); const bi=empireView().uz; document.querySelector('[data-empire="reset"]').click();
  out.buttons={zoomIn:+bi.toFixed(2),reset:empireView().uz};
  out.focusable=document.getElementById('empire-canvas').tabIndex;
  return out;
 });
 console.log(JSON.stringify(r,null,1));
 await p.screenshot({path:'empire-mobile.png'});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 console.log('empireView exposed without #debug:',await p.evaluate(()=>typeof window.empireView));
 console.log('errors',errs); await b.close();
})();
