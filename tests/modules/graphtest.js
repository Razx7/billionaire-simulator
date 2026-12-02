const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  const R={};
  // 1) courbe lissée : cas limites sans NaN / Infinity
  const bad=v=>/NaN|Infinity|undefined/.test(v);
  const cases=[[],[[0,0]],[[0,5],[1,5],[2,5]],[[0,1],[0,2],[1,3]],[[0,0],[1,1e15],[2,-1e15]],[[0,1],[1,2]],Array.from({length:240},(_,i)=>[i,Math.sin(i/9)*50+i])];
  R.paths=cases.every(c=>!bad(chPath(c))&&!bad(chArea(c,100))&&chSegs(c).every(s=>s.every(Number.isFinite)));
  // pas de dépassement : la courbe reste entre les valeurs voisines (monotone)
  const mono=chSegs([[0,0],[1,0],[2,10],[3,10]]);R.mono=mono.every(s=>s[1]>=-1e-9&&s[1]<=10+1e-9&&s[3]>=-1e-9&&s[3]<=10+1e-9);
  // 2) toutes les pages : aucun attribut SVG invalide
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();s.t=2e6;[3,14,22,40].forEach(i=>{try{buyBusiness(i)}catch(e){}});
  for(let k=0;k<30*150;k++)step();
  s.hold[0].qty=12;s.hold[0].basis=500;s.hold[1].qty=3;s.hold[1].basis=900;
  const e=aiLab();e.hist=[];for(let i=0;i<20;i++)e.hist.push([i*15*DAY,40+i,60+i,1000+i*50,700+i*30,200+i*5,50+i]);
  offlineRunning=false;
  const attrs=['d','points','cx','cy','r','x','y','x1','x2','y1','y2','width','height','transform','viewBox','stroke-dasharray'];
  const offenders=[];
  tabs.forEach(([id])=>{try{navigate(tabIndex(id));render(true);}catch(err){offenders.push(id+':ERR '+err.message);return;}
   document.querySelectorAll('#view svg *').forEach(el=>attrs.forEach(a=>{const v=el.getAttribute(a);if(v&&bad(v))offenders.push(id+':'+el.tagName+'@'+a);}));});
  R.svg=offenders.slice(0,5);
  // 3) canvas des cours : courbe et chandeliers dessinés
  const pix=()=>{const c=document.querySelector('canvas');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n;};
  s.candle=false;navigate(tabIndex('stock'));render(true);plot();R.line=pix()>2000;
  s.candle=true;navigate(tabIndex('stock'));render(true);chartCursor=40;plot();R.candle=pix()>2000;chartCursor=null;
  navigate(tabIndex('accounts'));render(true);plot();R.accounts=pix()>1500;
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.paths&&R.mono&&R.svg.length===0&&R.line&&R.candle&&R.accounts&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
