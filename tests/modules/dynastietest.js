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
  const _th=dynThemeBoost;dynThemeBoost=()=>1;   /* bonus de rang seul : le thème de dynastie (±) est testé dans dynthemetest.js */
  const net0=businessFinance(s.businesses[0],0).net;s.prestige=1;const net1=businessFinance(s.businesses[0],0).net;s.prestige=0;dynThemeBoost=_th;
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
  // jalons : 3 par rang, +1,5 % de CA chacun, remise à zéro au prestige, inactifs en mode legacy
  R.jalonLadder=Math.abs(dynJalon(1,0)-1e9/Math.pow(10,.75))<1&&Math.abs(dynJalon(3,0)-1e9/Math.pow(10,.25))<1&&dynJalon(1,1)>dynJalon(3,0);
  offlineRunning=true;s=fresh();s.seed=9;s.cash=2e8;session=true;s.paused=true;ensureV4();offlineRunning=false;
  dynamieDay();R.m1=dynMarks()===1&&dynJalonBoost()===1.015;   // 2e8 > 1,78e8
  const boosted=businessFinance({level:1,rep:10,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1000}},0).net;
  s.cash=4e8;dynamieDay();R.m2=dynMarks()===2;s.cash=9e8;dynamieDay();R.m3=dynMarks()===3&&Math.abs(dynJalonBoost()-1.045)<1e-12;
  const b3=businessFinance({level:1,rep:10,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1000}},0).net;
  R.boost=b3>boosted;
  R.jalonCard=(()=>{const c=html();return !!c&&/Jalon 3/.test(c.textContent)&&c.querySelectorAll('.dyn-jalon.done').length===3;})();
  s.cash=2e9;actions.prestige();ensureV4();R.reset=s.prestige===1&&dynMarks()===0;   // la nouvelle partie repart sans jalons
  s.cash=5e8;dynamieDay();R.rank1=dynMarks()===0;   // rang 1 : jalons à partir de 10^8,25... fois plus haut
  x6Legacy=true;s.cash=1e13;s.v4.dyn.marks=0;dynamieDay();R.legacyOff=dynMarks()===0&&dynJalonBoost()===1;x6Legacy=false;
  s.v4.dyn.marks=9;ensureDyn();R.clamp=s.v4.dyn.marks===3;s.v4.dyn=undefined;ensureDyn();R.init=s.v4.dyn.marks===0;
  // barre de progression : 0 % à need/10, 100 % à need (échelle logarithmique)
  offlineRunning=true;s=fresh();s.seed=9;s.cash=6e8;session=true;s.paused=true;ensureV4();offlineRunning=false;
  const pv=()=>{const c=(()=>{for(const t of ['achievements','settings','goals']){const i=tabIndex(t);if(i<0)continue;navigate(i);render(true);const c=document.querySelector('#view .dyn-card');if(c)return c;}return null;})();return c?+c.querySelector('progress').value:-1;};
  R.progress=Math.abs(pv()-78)<=1;s.cash=1e8;R.progress0=pv()===0;s.cash=2e5;R.progressLow=pv()===0;
  // sauvegarde : aller-retour valide
  s.v4.dyn.marks=2;s.prestige=2;R.save=!!validate(migrate(JSON.parse(JSON.stringify(s))))&&true;R.save2=JSON.parse(JSON.stringify(s)).v4.dyn.marks===2;
  R.save3=!!validate(migrate(JSON.parse(JSON.stringify(s))));
  return R;
 }).catch(e=>({ERR:e.message}));
 console.log(JSON.stringify(R));console.log('errors',errs);
 const ok=!R.ERR&&Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
