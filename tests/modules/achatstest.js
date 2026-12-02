/* Moments d'achat : gros achats (entreprise, bien, luxe) → écran plein cadre ; petits achats : rien. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),el=()=>document.getElementById('moment'),close=async()=>{if(el()){el().click();await wait(450);}};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();for(let k=0;k<50;k++)step();offlineRunning=false;
  const inp=document.createElement('input');inp.id='firmCountry';inp.value='0';document.body.appendChild(inp);
  const li=luxuries.findIndex(l=>l.price>=2e6&&!(l.price>10000000));
  const cheap=luxuries.findIndex(l=>l.price<5e5);
  if(cheap>=0){actions.luxury(cheap);R.cheap=!el();s.lux[cheap]=false;}else R.cheap=true;
  if(li>=0){actions.luxury(li);R.lux=!!el()&&/Achat majeur/.test(el().textContent)&&el().textContent.includes(luxuries[li].name);await close();}else R.lux=true;
  const ei=properties.findIndex((_,i)=>!s.estates[i]&&estatePrice(i)>=1e6);R.ei=ei>=0;actions.buyEstate(ei>=0?ei:0);
  R.estate=!!el();await close();
  const fi=companyCatalog.findIndex((c,i)=>companyCost(i,0)>=1e6&&c[3]===undefined);
  try{if(fi>=0){actions.firm(fi,1);R.firm=!!el();await close();}else R.firm=true;}catch(e){R.firm=/Licence/.test(e.message)&&!el();}
  offlineRunning=true;const q=luxuries.findIndex((l,i)=>!s.lux[i]&&l.price>=2e6&&l.price<=1e7);if(q>=0){actions.luxury(q);}R.offline=!el();offlineRunning=false;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
