const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:800}});
 const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,90))});
 await p.goto('file://'+process.argv[2]);
 await p.evaluate(()=>{s=fresh();s.cash=5e9;session=true;});
 const r=await p.evaluate(()=>tabs.map((t,i)=>{const e0=0;navigate(i);return t[0]+':'+document.querySelectorAll('.estate-visual img[src="undefined"],img[src$="undefined"]').length}).filter(x=>!x.endsWith(':0')));
 console.log(process.argv[2].split('/').pop(),'tabs with undefined img:',r.join(','),'| console errors:',errs.length);
 await b.close();
})();
