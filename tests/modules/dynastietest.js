/* Dynastie (prestige) : 1er rang à 1 Md €, seuils ×10, bonus, écran de moment fort. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  R.ladder=prestigeNeed(0)===1e9&&prestigeNeed(1)===1e10&&prestigeNeed(PRESTIGE_MAX-1)===1e14&&prestigeNeed(PRESTIGE_MAX-1)<1e15;
  offlineRunning=true;s=fresh();s.seed=9;s.cash=5e8;session=true;s.paused=true;ensureV4();offlineRunning=false;
  R.notReady=!prestigeReady();
  let err='';try{actions.prestige();}catch(e){err=e.message;}R.refused=/1 Md/.test(err)&&s.prestige===0;
  // page : la carte est présente (bouton désactivé) puis activée
  const html=()=>{for(const t of ['achievements','settings','goals']){try{const i=tabIndex(t);if(i<0)continue;navigate(i);render(true);const c=document.querySelector('#view .dyn-card');if(c)return c;}catch(e){}}return null;};
  let c=html();R.card=!!c&&/Prochain rang/.test(c.textContent)&&c.querySelector('button').disabled;
  s.cash=2e9;c=html();R.enabled=!!c&&!c.querySelector('button').disabled&&/atteinte/.test(c.textContent);
  // bonus de résultat : +4 % par rang (rang 0 = facteur 1)
  s.businesses[0]={level:1,rep:10,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1000}};
  const net0=businessFinance(s.businesses[0],0).net;s.prestige=1;const net1=businessFinance(s.businesses[0],0).net;s.prestige=0;
  R.bonus=net1>net0*1.04&&net1<net0*1.12;
  // prestige : confirmation, remise à zéro, rang +1, seuil suivant ×3, écran plein cadre
  window.confirm=()=>true;
  actions.prestige();
  R.rank=s.prestige===1&&s.cash===500&&s.businesses.every(x=>!x);
  R.next=prestigeNeed()===1e10&&!prestigeReady();
  const m=document.getElementById('moment');R.moment=!!m&&/Nouvelle dynastie/.test(m.textContent)&&/Rang 1/.test(m.textContent);
  // sandbox bloqué ; rang maximal bloqué
  s.cash=9e14;s.profile.mode='sandbox';R.sandbox=!prestigeReady();s.profile.mode='normal';
  s.prestige=PRESTIGE_MAX;R.max=!prestigeReady()&&PRESTIGE_MAX===6;
  // sauvegarde : aller-retour valide
  s.prestige=2;R.save=!!validate(migrate(JSON.parse(JSON.stringify(s))));
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
