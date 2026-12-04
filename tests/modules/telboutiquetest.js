/* Boutique de téléphones (modules/revente-appli/boutique.js) : achat, modèle utilisé, revente à 70 %, fortune, apparence du téléphone
   (data-model sur #lbcPhone et #lbcFab), rubrique « Téléphones » de la page Luxe, appli Boutique ; sauvegarde assainie (aller-retour,
   valeurs farfelues) ; x6Legacy inchangé ; vrais clics sur ordinateur et téléphone. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const errs=[];
 const page=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');return p;};
 const setup=()=>{offlineRunning=true;s=fresh();s.seed=777;s.profile.mode='normal';s.cash=3000;session=true;s.paused=true;ensureV4();offlineRunning=false;};
 let p=await page(1280,860);
 const R=await p.evaluate(`(${(setup=>{const R={};
  setup();
  R.start=s.v4.phs.own===1&&s.v4.phs.cur===0&&phsWorth()===0;
  const w0=worth(),c0=s.cash;
  actions.phsBuy(1);
  R.buy=s.cash===c0-800&&s.v4.phs.cur===1&&phsOwn(1)&&Math.abs(worth()-(w0-800+560))<1e-6;
  let e1='';try{actions.phsBuy(4);}catch(e){e1=e.message;}R.noCash=!!e1&&!phsOwn(4);
  let e2='';try{actions.phsBuy(1);}catch(e){e2=e.message;}R.twice=/déjà/.test(e2);
  actions.phsEquip(0);R.equip=s.v4.phs.cur===0&&phsOwn(1);
  const c1=s.cash;actions.phsSell(1);R.sell=s.cash===c1+560&&!phsOwn(1)&&phsWorth()===0;
  let e3='';try{actions.phsSell(0);}catch(e){e3=e.message;}R.noSellBasic=!!e3;
  s.cash=1e9;actions.phsBuy(5);
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp&&JSON.stringify(cp.v4.phs)===JSON.stringify(s.v4.phs);
  s.v4.phs={own:'x',cur:99};ensureV4();R.sanBad=s.v4.phs.own===1&&s.v4.phs.cur===0;
  s.v4.phs={own:4096+4,cur:3};ensureV4();R.sanMask=s.v4.phs.own===5&&s.v4.phs.cur===0;
  s.v4.phs=[1,2];ensureV4();R.sanArr=s.v4.phs.own===1&&!Array.isArray(s.v4.phs);
  s.v4.phs={own:5,cur:2};ensureV4();R.keep=s.v4.phs.own===5&&s.v4.phs.cur===2;
  const L=pages.luxury();R.luxPage=L.includes('Téléphones')&&L.includes('phsBuy')&&L.includes('Diamant Royal');
  R.app=PHONE_APPS.some(a=>a.id===4&&a.name==='Boutique');
  // x6Legacy : rien dans la fortune, pas de rubrique, achat refusé
  s.v4.phs={own:3,cur:1};x6Legacy=true;
  let e4='';try{actions.phsBuy(2);}catch(e){e4=e.message;}
  R.legacy=phsWorth()===0&&!pages.luxury().includes('phsBuy')&&!!e4&&phsCur()===0;x6Legacy=false;
  return R;}).toString()})(${setup.toString()})`);
 // vrais clics : appli Boutique, achat, le téléphone change d'apparence
 for(const [w,h] of [[1280,860],[390,844]]){
  if(w!==1280)p=await page(w,h);
  await p.evaluate(`(${setup.toString()})();render(true);lbcPaint();`);
  const k=w+'_';
  R[k+'m0']=await p.$eval('#lbcFab',e=>e.dataset.model)==='m0';
  await p.click('#lbcFab');await p.waitForSelector('#lbcPhone:not([hidden]) .ph-grid');
  R[k+'m0phone']=await p.$eval('#lbcPhone',e=>e.dataset.model)==='m0';
  await p.click('.ph-app:has(.ph-bq)');await p.waitForSelector('#lbcPhone .phs-list');
  await p.click('#lbcPhone button[data-action="phsBuy"][data-i="1"]');
  await p.waitForFunction(()=>byId('lbcPhone').dataset.model==='m1');
  R[k+'bought']=await p.evaluate(()=>s.v4.phs.cur===1&&s.cash===2200&&byId('lbcFab').dataset.model==='m1');
  R[k+'cur']=await p.$eval('#lbcPhone .phs-card.on b',e=>e.textContent)==='Nova 12';
  R[k+'frame']=await p.$eval('#lbcPhone .lbc-frame',e=>getComputedStyle(e).backgroundImage.includes('rgb(47, 125, 246)'));
  await p.click('#lbcPhone button[data-action="phsEquip"][data-i="0"]');
  await p.waitForFunction(()=>byId('lbcPhone').dataset.model==='m0');
  R[k+'equip']=true;
 }
 // page Luxe par vrai clic
 p=await page(1280,860);
 await p.evaluate(`(${setup.toString()})();s.cash=5000;navigate(tabIndex('luxury'));`);
 await p.click('#view button[data-action="phsBuy"][data-i="2"]');
 R.luxClick=await p.evaluate(()=>s.v4.phs.cur===2&&byId('lbcFab').dataset.model==='m2'&&s.cash===3000);
 await b.close();
 console.log(JSON.stringify(R),JSON.stringify(errs));
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
