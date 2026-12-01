/* ---------- Actions ---------- */
Object.assign(actions,{
 casChip:i=>{casinoBet=Math.floor(Number(i))||0;render(true);},
 casNewSession:()=>{const c=cas();c.session={stakes:0,paid:0,rounds:0,stop:c.session.pct?round(Math.max(1000,worth()*c.session.pct)):0,pct:c.session.pct};},
 /* Roulette */
 rouBet:i=>{
  const t=casTable(), amt=casBet();
  const code=Number(i), k=rouBets.findIndex(b=>b.k===code);
  const cur=k>=0?rouBets[k].amt:0;
  if(cur+amt>t[2])throw Error('Mise maximale de la table dépassée sur cette case ('+exact(t[2])+').');
  if(sum(rouBets,b=>b.amt)+amt>s.cash)throw Error('Fonds insuffisants pour cette mise.');
  if(k>=0)rouBets[k].amt+=amt;else rouBets.push({k:code,amt});
  render(true);
 },
 rouClear:()=>{rouBets=[];render(true);},
 rouUndo:()=>{rouBets.pop();render(true);},
 rouRepeat:()=>{rouBets=rouPrev.map(b=>({...b}));render(true);},
 rouDouble:()=>{
  const t=casTable();
  if(rouBets.some(b=>b.amt*2>t[2]))throw Error('Mise maximale de la table dépassée.');
  rouBets=rouBets.map(b=>({k:b.k,amt:b.amt*2}));render(true);
 },
 rouSpin:()=>{
  if(!rouBets.length)throw Error('Pose au moins une mise sur le tapis.');
  casGate();
  const total=sum(rouBets,b=>b.amt);
  if(total>s.cash)throw Error('Fonds insuffisants.');
  casDebit(total,'rou');
  const n=casinoRand(37);
  let pay=0;
  for(const b of rouBets){
   if(b.k<37){if(b.k===n)pay+=b.amt*36;}
   else{const o=ROU_OUT.find(x=>x[0]===b.k);if(o&&o[2](n))pay+=b.amt*o[3];}
  }
  casCredit(pay,'rou',total);
  casLast.rou={n,pay,staked:total,bets:rouBets.map(b=>({...b}))};
  rouHist.push(n);if(rouHist.length>16)rouHist.shift();
  const seg=360/37, idx=ROU_ORDER.indexOf(n);
  rouRot=Math.ceil(rouRot/360)*360+1440-(idx+.5)*seg;
  rouPrev=rouBets.map(b=>({...b}));rouBets=[];
 },
 /* Blackjack */
 bjDeal:()=>{
  const c=cas();
  if(c.bj)throw Error('Une main est déjà en cours.');
  casGate();
  const bet=casBet();
  casDebit(bet,'bj');
  const b={hands:[{c:[casinoRand(52),casinoRand(52)],bet,dbl:false,done:false}],dealer:[casinoRand(52),casinoRand(52)],cur:0};
  c.bj=b;
  const pv=bjVal(b.hands[0].c).t, dv=bjVal(b.dealer).t;
  if(pv===21||dv===21){
   const pay=pv===21&&dv===21?bet:pv===21?round(bet*2.5):0;
   casCredit(pay,'bj',bet);
   casLast.bj={hands:b.hands,dealer:b.dealer,msgs:[pv===21&&dv===21?'Blackjack des deux côtés : mise rendue':pv===21?'Blackjack ! Payé 3 pour 2 (+'+compact(pay-bet)+')':'Blackjack du croupier : perdu (−'+compact(bet)+')'],pay,staked:bet};
   c.bj=null;
  }else casLast.bj=null;
 },
 bjHit:()=>{
  const b=bjActive(), h=b.hands[b.cur];
  h.c.push(casinoRand(52));
  if(bjVal(h.c).t>=21)h.done=true;
  bjAdvance(b);
 },
 bjStand:()=>{const b=bjActive();b.hands[b.cur].done=true;bjAdvance(b);},
 bjDouble:()=>{
  const b=bjActive(), h=b.hands[b.cur];
  if(h.c.length!==2||h.dbl)throw Error('On ne peut doubler qu’avec deux cartes.');
  casDebit(h.bet,'bj');h.bet*=2;h.dbl=true;h.c.push(casinoRand(52));h.done=true;
  bjAdvance(b);
 },
 bjSplit:()=>{
  const b=bjActive(), h=b.hands[b.cur];
  if(b.hands.length>1||h.c.length!==2||bjPoints(h.c[0])!==bjPoints(h.c[1]))throw Error('Séparation impossible.');
  casDebit(h.bet,'bj');
  const aces=h.c[0]%13===0;
  b.hands=[[h.c[0]],[h.c[1]]].map(c=>{c.push(casinoRand(52));return {c,bet:h.bet,dbl:false,done:aces||bjVal(c).t===21};});
  b.cur=0;bjAdvance(b);
 },
 /* Machine à sous */
 slotSpin:()=>{
  casGate();
  const bet=casBet();
  casDebit(bet,'slots');
  const N=SLOT_STRIP.length, stops=[0,1,2].map(()=>casinoRand(N));
  const grid=stops.map(i=>[SLOT_STRIP[(i+N-1)%N],SLOT_STRIP[i],SLOT_STRIP[(i+1)%N]]);
  let pay=0; const wins=[];
  SLOT_LINES.forEach((l,li)=>{
   const sy=l.map((r,k)=>grid[k][r]);
   let m=0;
   if(sy[0]===sy[1]&&sy[1]===sy[2])m=SLOT_PAY[sy[0]];
   else if(sy[0]===sy[1]&&sy[0]===6)m=SLOT_PAY2;
   if(m){pay+=bet/5*m;wins.push(li);}
  });
  pay=round(pay);
  casCredit(pay,'slots',bet);
  casLast.slots={grid,wins,pay,bet};
 },
 /* Baccara */
 bacPlay:side=>{
  casGate();
  const bet=casBet();
  casDebit(bet,'bac');
  const r=bacPlayRound();
  let pay=0;
  if(r.win===2)pay=side===2?bet*9:bet;
  else if(side===r.win)pay=side===1?round(bet*1.95):bet*2;
  casCredit(pay,'bac',bet);
  casLast.bac={...r,side,bet,pay};
 },
 /* Vidéo poker */
 vpDeal:()=>{
  const c=cas();
  if(c.vp)throw Error('Une main est déjà en cours.');
  casGate();
  const bet=casBet();
  casDebit(bet,'vp');
  const hand=[];
  while(hand.length<5){const x=casinoRand(52);if(!hand.includes(x))hand.push(x);}
  c.vp={bet,hand,held:[0,0,0,0,0]};casLast.vp=null;
 },
 vpHold:i=>{const v=cas().vp;if(!v)throw Error('Aucune main en cours.');v.held[i]=v.held[i]?0:1;},
 vpDraw:()=>{
  const c=cas(), v=c.vp;
  if(!v)throw Error('Aucune main en cours.');
  const used=new Set(v.hand);
  const hand=v.hand.map((x,i)=>{
   if(v.held[i])return x;
   let y;do{y=casinoRand(52);}while(used.has(y));
   used.add(y);return y;
  });
  const rank=vpEval(hand), ret=rank>=0?v.bet*VP_PAYS[rank][1]:0;
  casCredit(ret,'vp',v.bet);
  casLast.vp={hand,held:v.held.slice(),rank,pay:ret,bet:v.bet};
  c.vp=null;
 },
 /* Craps */
 crBet:side=>{
  const c=cas();
  if(c.craps)throw Error('Un pari est déjà en cours.');
  casGate();
  const bet=casBet();
  casDebit(bet,'craps');
  c.craps={side:Number(side)?1:0,bet,phase:'out',point:0,odds:0};casLast.craps=null;
 },
 crOdds:()=>{
  const c=cas(), r=c.craps;
  if(!r||r.phase!=='point')throw Error('La cote libre se joue une fois le point établi.');
  const add=Math.min(r.bet*3-r.odds,Math.max(0,readBet()));
  if(add<=0)throw Error('Cote libre déjà au maximum (3 fois la mise).');
  if(add>s.cash)throw Error('Fonds insuffisants.');
  casDebit(add,'craps');r.odds=round(r.odds+add);
 },
 crRoll:()=>{
  const c=cas(), r=c.craps;
  if(!r)throw Error('Pose d’abord un pari.');
  const d1=casinoRand(6)+1, d2=casinoRand(6)+1, t=d1+d2;
  const dice=[d1,d2];
  let end=false, pay=0, msg='';
  if(r.phase==='out'){
   if(r.side===0){
    if(t===7||t===11){end=true;pay=r.bet*2;msg='Gagné : '+t+' au premier lancer';}
    else if(t===2||t===3||t===12){end=true;msg='Perdu : craps ('+t+')';}
    else{r.phase='point';r.point=t;msg='Le point est '+t+'.';}
   }else{
    if(t===2||t===3){end=true;pay=r.bet*2;msg='Gagné : '+t+' au premier lancer';}
    else if(t===12){end=true;pay=r.bet;msg='12 : égalité, mise rendue';}
    else if(t===7||t===11){end=true;msg='Perdu : '+t+' au premier lancer';}
    else{r.phase='point';r.point=t;msg='Le point est '+t+'.';}
   }
  }else{
   const p=r.point, ratio=(p===4||p===10)?2:(p===5||p===9)?1.5:1.2, lay=(p===4||p===10)?.5:(p===5||p===9)?2/3:5/6;
   if(r.side===0){
    if(t===p){end=true;pay=r.bet*2+r.odds*(1+ratio);msg='Point '+p+' fait : gagné';}
    else if(t===7){end=true;msg='Sept : perdu';}
    else msg=t+' : on relance.';
   }else{
    if(t===7){end=true;pay=r.bet*2+r.odds*(1+lay);msg='Sept avant le point : gagné';}
    else if(t===p){end=true;msg='Le point '+p+' est fait : perdu';}
    else msg=t+' : on relance.';
   }
  }
  casLast.craps={dice,msg,end,pay:round(pay)};
  if(end){casCredit(pay,'craps',r.bet+r.odds);c.craps=null;}
 }
});

