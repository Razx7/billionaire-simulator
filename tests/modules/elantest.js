/* Élan de départ : bonus de CA qui s'estompe avec la fortune + permis allégés sur les petits paliers (objectif : 10 M€ en 2 à 3 h). */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  const R={};
  offlineRunning=true;s=fresh();s.seed=9;s.cash=500;session=true;s.paused=true;ensureV4();offlineRunning=false;
  const at=w=>{elanCache={ref:s,w};return elanBoost();};
  R.max=Math.abs(at(0)-(1+ELAN_MAX))<1e-12&&Math.abs(at(ELAN_LOW)-(1+ELAN_MAX))<1e-12;
  R.none=at(ELAN_HIGH)===1&&at(5e8)===1;
  const ws=[1e3,1e4,1e5,1e6,5e6,9.9e6],vs=ws.map(at);
  R.decreasing=vs.every((v,i)=>i===0||v<vs[i-1])&&vs.at(-1)>1&&vs.at(-1)<1.02;   // continu : pas d'à-coup à 10 M€
  elanCache={ref:null,w:0};R.noCache=elanBoost()===1;           // pas de bonus sans cache
  elanCache={ref:{},w:0};R.otherGame=elanBoost()===1;           // cache d'une autre partie ignoré
  elanDay();R.cacheSet=elanCache.ref===s&&elanCache.w===worth();
  // le bonus agit sur la finance d'une société et disparaît en mode legacy
  const f=()=>businessFinance({level:1,rep:10,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1000}},0).net;
  elanCache={ref:s,w:1e3};const rich=(elanCache.w=5e8,f()),poor=(elanCache.w=1e3,f());
  R.effect=poor>rich*1.5;
  x6Legacy=true;R.legacy=elanBoost()===1&&permitEarly(12000)===1&&f()===rich;x6Legacy=false;
  // permis : paliers ≤ 6,7 M€ allégés, au-delà inchangés
  R.permit=permitSeconds(12000)===Math.round(3600*PERMIT_EARLY)&&permitSeconds(790000)===Math.round(21600*PERMIT_EARLY)
   &&permitSeconds(5e7)===104400&&permitSeconds(2500)===0;
  x6Legacy=true;R.permitLegacy=permitSeconds(12000)===3600;x6Legacy=false;
  // sauvegarde inchangée (rien d'ajouté)
  R.save=!!validate(migrate(JSON.parse(JSON.stringify(s))));
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
