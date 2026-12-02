/* Direction : objectif visible, défis courts, retour de session. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1500,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms)),el=()=>document.getElementById('moment');
  offlineRunning=true;s=fresh();s.seed=9;s.cash=2e6;session=true;s.paused=true;ensureV4();for(let k=0;k<50;k++)step();offlineRunning=false;
  navigate(tabIndex('dashboard'));render(true);
  // objectif visible
  R.goalNext=goalNext(2e6).name==='Décamillionnaire';
  R.goalNone=goalNext(1e13)===null||typeof goalNext(1e13).name==='string';
  goalTick();const chip=document.getElementById('goal-chip');R.chip=!!chip&&/Objectif : Décamillionnaire/.test(chip.textContent);
  // défis : création, progression, réussite, échec, assainissement, legacy
  s.t=DAY*10;qstDay();const q=s.v4.qst;R.created=!!q.cur&&q.cur.target>q.cur.base&&q.n===1;
  const c0={...q.cur};qstDay();R.stable=q.cur.startDay===c0.startDay&&q.n===1;
  render(true);R.card=/Défi du moment/.test(document.getElementById('view').innerHTML);
  s.cash+=q.cur.target-q.cur.base+10;s.t=DAY*12;qstDay();
  R.won=q.won===1&&!!q.cur&&q.n===2&&!!el()&&/Défi accompli/.test(el().textContent);
  if(el()){el().click();await wait(450);}
  s.t=DAY*12+DAY*(q.cur.days+1);qstDay();R.lost=q.lost===1&&!!q.cur&&q.n===3;
  s.v4.qst.cur={k:99,startDay:-1,base:'x',target:5};ensureQst();R.clean=s.v4.qst.cur.k<=2&&s.v4.qst.cur.startDay>=0&&s.v4.qst.cur.base===0;
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp.v4.qst;
  s.v4.qst.cur=null;x6Legacy=true;qstDay();R.legacy=!s.v4.qst.cur;x6Legacy=false;
  // retour de session
  offlineReport=null;retourPending=null;
  offlineReport={elapsed:30,cash:'+10',net:'+10'};log('Retour dans la simulation','x','good');R.shortAway=retourPending===null;
  offlineReport={elapsed:7200,cash:'+1,2 M €',net:'+1,4 M €'};log('Retour dans la simulation','x','good');R.pend=!!retourPending;
  await wait(1900);R.retour=!!el()&&/Pendant ton absence/.test(el().textContent)&&/2,0 h/.test(el().textContent)&&retourPending===null;
  return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
