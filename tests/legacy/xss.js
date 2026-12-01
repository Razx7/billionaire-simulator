const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:800}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.argv[2]);
 const r=await p.evaluate(()=>{
  s=fresh(); s.cash=5e9; session=true;
  for(let i=0;i<12;i++){try{buyBusiness(i)}catch(e){}}
  for(let i=0;i<4;i++){try{mortgage(i)}catch(e){}}
  for(let i=0;i<12;i++){try{actions.hire(i,1)}catch(e){}}
  try{s.coinName='x'}catch(e){}
  for(let i=0;i<400;i++)step(true);
  const P='<img src=x onerror=__xss=1>';
  const base=JSON.parse(JSON.stringify(s));
  const paths=[];
  (function walk(o,path){ if(o&&typeof o==='object'){ for(const k of Object.keys(o)){const v=o[k]; if(typeof v==='string')paths.push([...path,k]); else walk(v,[...path,k]);} } })(base,[]);
  const get=(o,pa)=>pa.reduce((a,k)=>a[k],o);
  let ok=[],rejected=[];
  const cur=JSON.parse(JSON.stringify(base));
  for(const pa of paths){
    const parent=get(cur,pa.slice(0,-1)),k=pa[pa.length-1],old=parent[k];
    parent[k]=P;
    let accepted=false; try{validate(JSON.parse(JSON.stringify(cur)));accepted=true;}catch(e){}
    if(accepted)ok.push(pa.join('.')); else {parent[k]=old; rejected.push(pa.join('.'));}
  }
  s=validate(JSON.parse(JSON.stringify(cur))); ensureV4();
  window.__ok=ok; 
  const found=[];
  for(let i=0;i<tabs.length;i++){ try{navigate(i)}catch(e){found.push('ERR '+tabs[i][0]+' '+e.message);continue}
    const bad=document.querySelectorAll('#view img[src="x"],#sidebar img[src="x"],#quick-dock img[src="x"],main img[src="x"]').length;
    if(bad)found.push(tabs[i][0]+':'+bad);}
  return {accepted:ok.length,rejected:rejected.length,okSample:[...new Set(ok.map(x=>x.replace(/\d+/g,'#')))],rej:[...new Set(rejected.map(x=>x.replace(/\d+/g,'#')))],found,xss:window.__xss||0,hdr:document.getElementById('balance').innerHTML.includes('<img')};
 });
 console.log(JSON.stringify(r,null,1)); console.log('pageerrors',errs.slice(0,5)); await b.close();
})();
