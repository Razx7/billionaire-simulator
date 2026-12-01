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
  // Slots RTP
  fresh0(); setBet(1000); for(let i=0;i<400000;i++)actions.slotSpin(); R.slots=rtp('slots');
  // Baccara
  for(const side of [0,1,2]){fresh0(); setBet(1000); for(let i=0;i<400000;i++)actions.bacPlay(side); R['bac'+side]=rtp('bac');}
  // Blackjack : stratégie « imite le croupier » (attendu ≈ 94,5 %)
  fresh0(); setBet(1000); let nb=0;
  for(let i=0;i<300000;i++){actions.bjDeal(); const bj=cas().bj; if(bj){while(cas().bj&&bjVal(cas().bj.hands[cas().bj.cur].c).t<17)actions.bjHit(); if(cas().bj)actions.bjStand();} nb++;}
  R.bjMimic=rtp('bj');
  // Blackjack règles contrôlées
  fresh0(); setBet(100); seq(0,9, 5,12, 0,0,0); // joueur A + 10 ; croupier 6 + K... ordre de tirage : p1,p2,d1,d2
  // p=[0 (A),9 (10)] => blackjack ; dealer=[5,12]=6,K=16 ; pas de blackjack croupier
  let c0=s.cash; actions.bjDeal(); R.bjNat={pay:casLast.bj.pay,delta:s.cash-c0,msgs:casLast.bj.msgs};
  fresh0(); setBet(100); seq(0,9, 0,12); c0=s.cash; actions.bjDeal(); R.bjBothNat={delta:s.cash-c0};
  fresh0(); setBet(100); seq(7,2, 0,12); c0=s.cash; actions.bjDeal(); R.bjDealerNat={delta:s.cash-c0,active:!!cas().bj}; // croupier A+K
  fresh0(); setBet(100); seq(5,4, 8,5, 1,  /*dbl card*/ 12,  /*dealer draw*/ 9); // joueur 6+5=11 ; croupier 9+6=15
  c0=s.cash; actions.bjDeal(); actions.bjDouble(); R.bjDouble={staked:casLast.bj.staked,pay:casLast.bj.pay,delta:s.cash-c0,dealer:casLast.bj.dealer.map(c=>c%13+1)};
  fresh0(); setBet(100); seq(7,20, 3,5, 9,9, 12,12,12,12); // 8 et 8 ; croupier 4 et 6 = 10
  c0=s.cash; actions.bjDeal(); const can=cas().bj.hands.length; actions.bjSplit(); R.bjSplit={hands:cas().bj.hands.length,debit:c0-s.cash};
  // Vidéo poker : évaluation
  const E=(...c)=>vpEval(c);
  R.vp={royal:E(0,9,10,11,12),sf:E(4,5,6,7,8),sfLow:E(0,1,2,3,4),quad:E(0,13,26,39,5),full:E(0,13,26,1,14),flush:E(0,2,4,6,8),straight:E(0,14,28,3,43),straightRoyalNotFlush:E(0,9+13,10+26,11+39,12),trips:E(0,13,26,5,7),twoPair:E(0,13,1,14,7),jacks:E(10,23,2,4,6),tens:E(9,22,2,4,6),none:E(0,2,4,6,8+13),wrap:E(11,12,0,1,2+13)};
  fresh0(); setBet(1000); let vpWins=0,total=0;
  // stratégie simple : garder paires, brelans, sinon cartes hautes J+ ; évalue RTP approximatif
  for(let i=0;i<150000;i++){actions.vpDeal(); const v=cas().vp; const cnt={};v.hand.forEach(c=>cnt[c%13]=(cnt[c%13]||0)+1);
   const r=vpEval(v.hand);
   v.hand.forEach((c,k)=>{const rk=c%13; v.held[k]=(r>=0&&r<=7)||cnt[rk]>=2||rk===0||rk>=10?1:0;}); if(r>=0&&r<=7)v.held=[1,1,1,1,1]; actions.vpDraw();}
  R.vpSimple=rtp('vp');
  // Craps
  for(const side of [0,1]){fresh0(); setBet(1000); for(let i=0;i<150000;i++){actions.crBet(side); let g=0; while(cas().craps&&g++<500)actions.crRoll();} R['craps'+side]=rtp('craps');}
  fresh0(); setBet(1000); seq(3,3, 2,3); actions.crBet(0); actions.crRoll(); const st1={...cas().craps};
  setBet(2000); actions.crOdds(); const odd=cas().craps.odds; c0=s.cash; actions.crRoll(); R.crapsPoint={point:st1.point,phase:st1.phase,odds:odd,deltaOnWin:s.cash-c0,last:casLast.craps.msg}; // point 6 puis 5 = ... 
  return R;
 }).catch(e=>({ERR:e.message,stack:e.stack}));
 console.log(JSON.stringify(R,null,1)); console.log('errors',errs);
 await b.close();
})();
