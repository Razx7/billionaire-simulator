const cas=()=>{ensureX4();return s.v4.x4.casino;};
const casTable=()=>CASINO_TABLES[cas().table];

/* ---------- Mises, paiements, limites ---------- */
function casGate(){
 const c=cas().session;
 if(c.stop>0&&c.stakes-c.paid>=c.stop)throw Error('Limite de perte de la session atteinte. Ouvre le Salon pour commencer une nouvelle session.');
}
function readBet(){
 const t=casTable(), el=byId('casinoBet');
 let v=el?Number(el.value):casinoBet;
 if(!Number.isFinite(v)||v<=0)v=casinoBet||t[1];
 return Math.floor(v);
}
function casBet(){
 const t=casTable(), v=readBet();
 if(v<t[1]||v>t[2])throw Error('Sur cette table, la mise va '+tblRange(t)+'.');
 if(v>s.cash)throw Error('Fonds insuffisants.');
 return v;
}
function casDebit(n,game){
 const c=cas();
 if(!(n>0)||n>s.cash)throw Error('Fonds insuffisants.');
 s.cash=round(s.cash-n);
 c.session.stakes=round(c.session.stakes+n);c.life.wagered=round(c.life.wagered+n);c.per[game][0]=round(c.per[game][0]+n);
}
function casCredit(pay,game,staked){
 const c=cas();
 pay=round(pay);
 if(pay>0)transferIn(pay);
 c.session.paid=round(c.session.paid+pay);c.life.paid=round(c.life.paid+pay);c.per[game][1]=round(c.per[game][1]+pay);
 c.session.rounds++;c.life.rounds++;
 const net=round(pay-staked);
 c.life.best=Math.max(c.life.best,net);c.life.worst=Math.min(c.life.worst,net);
 if(net>=100000&&net>=50*staked)log('Gros gain au casino',CASINO_GAMES.find(g=>g[2]===game)[1]+' : +'+compact(net)+' pour '+compact(staked)+' misés.','good');
 if(pay>staked)sfx.play('cash');
 casAchCheck(pay,staked);
}
const casNet=()=>{const c=cas().session;return round(c.paid-c.stakes);};

