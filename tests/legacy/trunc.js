const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{
 const [file,...cuts]=process.argv.slice(2); const buf=fs.readFileSync(file); const b=await chromium.launch();
 for(const kb of cuts){
  const p=await b.newPage({viewport:{width:1200,height:700}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,70)));
  const html=kb==='full'?buf.toString('utf8'):buf.subarray(0,Number(kb)*1024).toString('utf8');
  await p.setContent(html,{waitUntil:'load'}); await p.waitForTimeout(1200);
  const st=await p.evaluate(()=>({nav:document.getElementById('nav')?.children.length,view:document.getElementById('view')?.innerHTML.length,clock:document.getElementById('clock')?.textContent})).catch(e=>'ERR');
  console.log('coupé à',kb==='full'?'100 %':kb+' Ko','=>',JSON.stringify(st),errs.slice(0,1));
  await p.close();
 }
 await b.close();
})();
