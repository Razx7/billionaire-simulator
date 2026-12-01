const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 const R=await p.evaluate(async()=>{
  const R={}; offlineRunning=true; const real=casinoRand;
  const fresh0=()=>{s=fresh();s.seed=31;s.cash=1e13;session=true;s.paused=true;ensureV4();casinoBet=0;rouBets=[];rouPrev=[];for(const k in casLast)casLast[k]=null;casinoRand=real;};
  const setBet=v=>{casinoBet=v;let e=byId('casinoBet');if(e)e.value=v;};
  const rtp=g=>{const [a,b]=cas().per[g];return +(b/a).toFixed(4);};
  const seq=(...v)=>{let i=0;casinoRand=n=>{const x=v[i++];if(x===undefined)throw Error('seq épuisée');return x%n;};};
  const err=fn=>{try{fn();return 'aucune erreur';}catch(e){return e.message;}};
  // VP : RTP exact d'une main au hasard, sans rien garder
  const exact=(4*800+36*50+624*25+3744*9+5108*6+10200*4+54912*3+123552*2+337920*1)/2598960;
  fresh0(); setBet(1000); for(let i=0;i<300000;i++){actions.vpDeal();actions.vpDraw();} R.vpNoHold={mc:rtp('vp'),exact:+exact.toFixed(4)};
  // VP : tirage sans doublon
  fresh0(); setBet(1000); let dup=0; for(let i=0;i<20000;i++){actions.vpDeal();const o=cas().vp.hand.slice();actions.vpDraw();const h=casLast.vp.hand;if(new Set(h).size!==5)dup++;}
  R.vpDup=dup;
  // VP tenue : cartes gardées inchangées
  fresh0(); setBet(1000); actions.vpDeal(); const hand0=cas().vp.hand.slice(); actions.vpHold(0);actions.vpHold(2); actions.vpDraw(); R.vpHeld=[casLast.vp.hand[0]===hand0[0],casLast.vp.hand[2]===hand0[2]];
  // Craps contrôlés
  fresh0(); setBet(1000); seq(3,3, 3,3); actions.crBet(0); actions.crRoll(); setBet(2000); actions.crOdds(); let c0=s.cash; actions.crRoll(); R.crapsWin={delta:s.cash-c0,expected:2000+1000*0+0,msg:casLast.craps.msg};
  // pass: bet 1000 + odds 2000 on 8 : retour = 2*1000 + 2000*(1+1.2) = 6400
  fresh0(); setBet(1000); seq(3,3, 0,0, 0,0); actions.crBet(1); actions.crRoll(); R.dontPush=casLast.craps.msg; // 4+4 = 8 puis point
  fresh0(); setBet(1000); seq(5,5); actions.crBet(1); c0=s.cash; actions.crRoll(); R.dont12={msg:casLast.craps.msg}; // 6+6 : rend la mise
  fresh0(); setBet(1000); seq(5,5); actions.crBet(0); c0=s.cash; actions.crRoll(); R.pass12={msg:casLast.craps.msg,active:!!cas().craps};
  // Limites et erreurs
  fresh0(); setBet(10); R.minBet=err(()=>actions.slotSpin());
  fresh0(); setBet(1e9); R.maxBet=err(()=>actions.slotSpin());
  fresh0(); s.cash=500; setBet(1000); R.noFunds=err(()=>actions.slotSpin());
  fresh0(); R.noHand=err(()=>actions.bjHit()); R.noVp=err(()=>actions.vpDraw()); R.noRoll=err(()=>actions.crRoll());
  fresh0(); setBet(1000); actions.bjDeal(); R.dbl=err(()=>actions.bjDeal());
  // Limite de perte de session
  fresh0(); s.cash=1e9; const hs=handleChange; setBet(100000); const sess=cas().session; sess.pct=.05;sess.stop=1e6;
  let blocked=null,n=0; for(let i=0;i<500;i++){try{actions.slotSpin();n++;}catch(e){blocked=e.message;break;}}
  R.stopLoss={spinsBeforeBlock:n,lossAtBlock:sess.stakes-sess.paid,blocked}; actions.casNewSession(); R.afterNew=err(()=>actions.slotSpin());
  // Persistance d'une main de blackjack
  fresh0(); setBet(500); seq(5,6, 8,12); actions.bjDeal(); const before=JSON.stringify(cas().bj); const cash1=s.cash;
  const json=JSON.stringify(s); s=JSON.parse(json); ensureV4(); s.v4.x4=JSON.parse(JSON.stringify(s.v4.x4)); x4Checked=new WeakSet(); ensureX4();
  R.persist={same:JSON.stringify(cas().bj)===before,cash:s.cash===cash1};
  // Données corrompues
  const bad=[null,[],'x',{casino:null},{casino:{table:'a',session:{stakes:-5,paid:'x',stop:1e30,pct:9},life:{best:'z',worst:5},per:{rou:'y'},bj:{hands:[{c:[99],bet:5}],dealer:[1]},vp:{bet:5,hand:[1,1,2,3,4]},craps:{bet:5,side:7,phase:'out'}}},
   {casino:{bj:{hands:[{c:[1,2],bet:10}],dealer:[3,4],cur:99},craps:{bet:10,side:1,phase:'point',point:5,odds:3},vp:{bet:5,hand:[1,2,3,4,5],held:[1,0,'x']}}}];
  R.bad=bad.map(x=>{fresh0();s.v4.x4=x;x4Checked=new WeakSet();try{ensureX4();const c=cas();return {t:c.table,ss:c.session.stakes,stop:c.session.stop,pct:c.session.pct,bj:c.bj?c.bj.cur:null,vp:c.vp?c.vp.held.join(''):null,cr:c.craps?c.craps.point:null,per:Array.isArray(c.per.rou)};}catch(e){return 'ERR '+e.message;}});
  // Export / import
  fresh0(); setBet(1000); actions.slotSpin(); const exp=JSON.stringify(s); R.exportHasCasino=exp.includes('"x4"');
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R,null,1)); console.log('errors',errs);
 await b.close();
})();
