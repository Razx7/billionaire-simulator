/* Icônes par secteur sur les cartes du catalogue. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=9;s.cash=3e9;session=true;s.paused=true;ensureV4();s.t=2e6;for(let k=0;k<2000;k++)step();offlineRunning=false;});
 const R=await p.evaluate(()=>{
  const R={};
  R.eight=SECTOR_ICONS.length===8&&sectors.length===8&&[0,1,2,3,4,5,6,7].every(k=>/<svg/.test(sectorIco(k)));
  R.unknown=sectorIco(99)==='';
  R.distinct=new Set(SECTOR_ICONS).size===8;
  navigate(tabIndex('business'));render(true);render(true);
  const rows=[...document.querySelectorAll('#view table.cards tbody tr')];
  R.perCard=rows.length>=15&&rows.every(tr=>tr.querySelectorAll('.sec-ico').length===1);
  R.sectors=new Set(rows.map(tr=>tr.querySelector('.sec-ico').dataset.sec)).size;
  R.color=rows.every(tr=>tr.style.getPropertyValue('--cc'));
  R.layout=getComputedStyle(rows[0].querySelector('td.c-title')).display==='flex';
  R.size=Math.round(rows[0].querySelector('.sec-ico').getBoundingClientRect().width);
  R.btn=!!rows[0].querySelector('td.c-act button');
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));
 const ok=!R.ERR&&R.eight&&R.unknown&&R.distinct&&R.perCard&&R.sectors===8&&R.color&&R.layout&&R.size===40&&R.btn&&!errs.length;
 console.log('errors',errs);
 await b.close(); console.log(ok?'OK':'ECHEC'); process.exit(ok?0:1);
})();
