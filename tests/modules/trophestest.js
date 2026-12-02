/* Trophées : détection, attribution silencieuse à l'init, écran de déblocage, assainissement, mur sur la page Succès. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),el=()=>document.getElementById('moment');
  offlineRunning=true;s=fresh();s.seed=9;s.cash=2e6;session=true;s.paused=true;ensureV4();for(let k=0;k<50;k++)step();offlineRunning=false;
  R.ids=new Set(TROPHEES.map(x=>x.id)).size===TROPHEES.length&&TROPHEES.length>=30;
  // init silencieuse : trophées déjà acquis accordés sans écran
  trophyCheck();const t=s.v4.trp;R.init=t.init&&t.got.f1!==undefined&&t.got.f2!==undefined&&t.got.f3===undefined&&!el();
  // déblocage : écran + journal
  s.cash=2e8;s.t=DAY*30;trophyCheck();
  R.unlock=t.got.f3!==undefined&&t.got.f4!==undefined&&!!el()&&/Trophée débloqué/.test(el().textContent)&&/autre/.test(el().textContent);
  if(el()){el().click();await wait(450);}
  const n=Object.keys(t.got).length;trophyCheck();R.once=Object.keys(t.got).length===n&&!el();
  // compteur d'achats majeurs
  const b0=t.buys;achatMoment('x',2e6,'y');R.buys=s.v4.trp.buys===b0+1;
  if(el()){el().click();await wait(450);}
  // assainissement + aller-retour de sauvegarde
  s.v4.trp.got={f1:5,zz:3,f2:'x',f3:-4};s.v4.trp.buys=-2;s.v4.trp.init=1;ensureTrp();
  R.clean=Object.keys(s.v4.trp.got).join()==='f1,f3'&&s.v4.trp.got.f3===0&&s.v4.trp.buys===0&&s.v4.trp.init===false;
  s.v4.trp.init=true;
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp.v4.trp&&cp.v4.trp.got.f1===5;
  // page Succès
  navigate(tabIndex('achievements'));render(true);
  const h=document.getElementById('view').innerHTML;R.wall=/Trophées/.test(h)&&document.querySelectorAll('.trp').length===TROPHEES.length&&document.querySelectorAll('.trp.on').length>=2;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
