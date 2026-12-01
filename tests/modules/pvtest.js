const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1400,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'))); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(()=>{
  offlineRunning=true;s=fresh();s.seed=9;s.cash=3e8;session=true;s.paused=true;ensureV4();
  const R={};
  navigate(tabIndex('dashboard'));render(true);
  R.empty=/data:image\/webp/.test(getComputedStyle(document.querySelector('.dz-hero')).backgroundImage)&&document.querySelectorAll('.pv-kpi').length===4&&/Aucune société/.test(document.querySelector('.pv-split2 .pv-card').innerText);
  [0,1,2,3,4].forEach(i=>{try{buyBusiness(i)}catch(e){}});for(let k=0;k<3000;k++)step();offlineRunning=false;
  render(true);
  R.biz=document.querySelectorAll('.pv-biz').length;R.art=[...document.querySelectorAll('.pv-biz-art')].every(e=>/data:image\/webp/.test(getComputedStyle(e).backgroundImage));R.news=document.querySelectorAll('.pv-news li').length;
  R.bad=/undefined|NaN|Infinity/.test(document.querySelector('.dz').innerText);
  const before=document.getElementById('pvK0').textContent;s.cash+=5e7;pvLive();R.live=document.getElementById('pvK0').textContent!==before;
  R.chart=!!document.getElementById('pvChart')&&document.querySelectorAll('#pvChart path').length>=2&&s.v4.pv.rev.length>0;
  const so=save;let ns=0;save=()=>{ns++;};dispatch('pvRange',30);save=so;
  R.range=ns===0&&pvPref.range===30&&/primary/.test(document.querySelector('.pv-ranges button').className);
  R.news=R.news&&document.querySelectorAll('.pv-thumb svg').length===document.querySelectorAll('.pv-news li').length;
  R.hero=!!document.querySelector('.pv-heroline');
  try{validate(migrate(JSON.parse(JSON.stringify(s))));R.save=true;}catch(e){R.save=e.message;}
  s.v4.pv.rev=[[1,NaN],'x',null,[2,'a']];pvChecked=new WeakSet();ensureV4();R.clean=Array.isArray(s.v4.pv.rev)&&s.v4.pv.rev.length===0;
  const im=e=>e&&/data:image/.test(getComputedStyle(e).backgroundImage);R.themes=VALID_THEMES.filter(th=>{applyTheme(th);render(true);return !(im(document.querySelector('.dz-hero'))&&im(document.querySelector('.pv-biz-art'))&&im(document.querySelector('aside')));});
  applyTheme('empire');render(true);
  chromeTick();const sp=byId('speedTop');sp.value='4';sp.dispatchEvent(new Event('change',{bubbles:true}));
  R.speed=s.speed===4&&!byId('sideProfile').hidden&&byId('spName').textContent===s.profile.group;s.speed=1;
  document.querySelector('.pv-biz').click();R.open=tab==='owned';
  return R;
 }).catch(e=>({ERR:e.message}));
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{navigate(tabIndex('dashboard'));render(true);});
 R.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 console.log(JSON.stringify(R),errs);
 const ok=!R.ERR&&R.empty&&R.biz===4&&R.art&&R.news>0&&!R.bad&&R.live&&R.chart&&R.range&&R.hero&&R.save===true&&R.clean&&R.themes.length===0&&R.speed&&R.open&&!R.overflow&&!errs.length;
 console.log(ok?'OK':'ECHEC');await b.close();process.exit(ok?0:1);
})();
