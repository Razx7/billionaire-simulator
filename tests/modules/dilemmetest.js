/* Événements à enjeu : déclenchement, écran à choix, effets déterministes, assainissement, inactif en x6Legacy. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  offlineRunning=true;s=fresh();s.seed=9;s.cash=5e6;session=true;s.paused=true;ensureV4();for(let k=0;k<50;k++)step();offlineRunning=false;
  // pas de dilemme sous le seuil de fortune
  s.cash=1e4;s.t=DAY*200;evtDay();R.poor=!s.v4.evt.pending;
  s.cash=5e6;s.t=DAY*200;evtDay();R.trig=!!s.v4.evt.pending;
  const k0=s.v4.evt.pending.k;evtDay();R.same=s.v4.evt.pending.k===k0;
  // sauvegarde : aller-retour
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp.v4.evt;
  s.v4.evt.pending={k:99,day:-5};ensureEvt();R.clean=s.v4.evt.pending.k<=EVT.length-1&&s.v4.evt.pending.day>=0;
  s.v4.evt.pending={k:0,day:200};
  await wait(2300);R.show=!!document.getElementById('dilemme')&&document.querySelectorAll('#dilemme .dl-btn').length===2;
  // déterminisme + effet
  const c0=s.cash,w0=worth();
  document.querySelector('#dilemme .dl-btn[data-i="0"]').click();await wait(200);
  R.paid=s.cash<c0&&Math.abs((c0-s.cash)-.015*w0)<w0*.002&&!s.v4.evt.pending&&!document.getElementById('dilemme');
  // choix impossible sans liquidités
  s.v4.evt.pending={k:0,day:201};s.saving=5e6;s.cash=0;let err='';try{actions.evtChoose(0);}catch(e){err=e.message;}R.broke=/insuffisantes/.test(err);
  // 10 événements, 2 choix chacun ; conditions de possession
  R.ten=EVT.length>=10&&EVT.every(e=>e.choices.length===2&&e.title&&e.text);
  s.businesses=[];s.estates=[];s.v4.evt.pending=null;s.v4.evt.last=0;s.cash=5e6;s.t=DAY*600;
  const seen=new Set();for(let n=0;n<40;n++){s.v4.evt.pending=null;s.v4.evt.last=0;s.v4.evt.n=n;s.t=DAY*(600+n*7);evtDay();if(s.v4.evt.pending)seen.add(s.v4.evt.pending.k);}
  R.gated=![...seen].some(k=>EVT[k].when)&&seen.size>=3;
  // effet durable sur le CA
  s.t=DAY*100;s.v4.evt.fx=null;R.boost1=evtBoost()===1;
  s.v4.evt.fx={pct:.04,until:130,label:'Test'};R.boost=Math.abs(evtBoost()-1.04)<1e-9;
  s.t=DAY*131;R.expired=evtBoost()===1;
  s.v4.evt.fx={pct:9,until:5,label:'<b>x</b>'};ensureEvt();R.fxClean=s.v4.evt.fx.pct<=.5&&!/[<>]/.test(s.v4.evt.fx.label);
  s.t=DAY*100;s.v4.evt.fx={pct:-.05,until:120,label:'Malus'};x6Legacy=true;R.fxLegacy=evtBoost()===1;x6Legacy=false;
  s.v4.evt.pending={k:3,day:300};s.saving=5e6;s.cash=5e6;actions.evtChoose(0);R.fxSet=!!s.v4.evt.fx&&s.v4.evt.fx.pct===.04;
  render(true);navigate(tabIndex('dashboard'));render(true);R.card=/Effet en cours/.test(document.getElementById('view').innerHTML);
  if(document.getElementById('moment')){document.getElementById('moment').click();await wait(450);}
  // inactif en x6Legacy
  s.v4.evt.pending=null;s.v4.evt.last=0;x6Legacy=true;s.cash=5e6;s.t=DAY*400;evtDay();R.legacy=!s.v4.evt.pending;x6Legacy=false;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
