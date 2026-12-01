/* === V5.7 : CASINO ===
   Six jeux : roulette européenne, blackjack, machine à sous, baccara, vidéo poker, craps. Les tirages utilisent crypto.getRandomValues
   (jamais rng() : la simulation existante reste identique et un rechargement ne permet pas de rejouer un tirage).
   État dans s.v4.x4.casino (assaini par ensureX4()). Seules les parties en cours (blackjack, vidéo poker, craps) sont conservées dans la sauvegarde :
   la mise est déjà débitée, un rechargement ne doit ni la perdre ni permettre de la reprendre. */
var x4Checked;
let casinoRand=n=>{
 if(!(n>1))return 0;
 const c=globalThis.crypto;
 if(c&&c.getRandomValues){const lim=Math.floor(4294967296/n)*n,b=new Uint32Array(1);for(let k=0;k<64;k++){c.getRandomValues(b);if(b[0]<lim)return b[0]%n;}}
 return Math.floor(Math.random()*n);
};
const CASINO_TABLES=[['Salle Bronze',100,10000],['Salon Argent',1000,100000],['Salon Or',10000,1000000],['Salon Diamant',100000,10000000],['Salon Privé',1000000,100000000],['Sans limite',1,1e15]];
const tblRange=t=>t[2]>=1e15?'à partir de '+exact(t[1])+', sans plafond (tu peux tout miser)':'de '+exact(t[1])+' à '+exact(t[2]);
const CASINO_GAMES=[
 ['roulette','Roulette européenne','rou','Une seule case zéro. Mise sur un numéro, une couleur, une douzaine…','2,70 %'],
 ['blackjack','Blackjack','bj','Bats le croupier sans dépasser 21. Doubler, séparer, blackjack payé 3 pour 2.','≈ 0,6 % (stratégie de base)'],
 ['slots','Machine à sous','slots','Trois rouleaux, cinq lignes de gain. Jusqu’à 120 fois la mise totale.','5,2 %'],
 ['baccarat','Baccara','bac','Punto banco : Joueur, Banque ou Égalité. Les règles de la troisième carte sont automatiques.','1,06 % Banque · 1,24 % Joueur · 14,4 % Égalité'],
 ['vpoker','Vidéo poker','vp','Jacks or Better : garde les cartes que tu veux, change les autres.','≈ 0,5 % (jeu optimal)'],
 ['craps','Craps','craps','Ligne de passe ou « ne passe pas », avec cote libre payée au taux exact.','1,41 % Passe · 1,36 % Ne passe pas']
];
const CARD_R=['A','2','3','4','5','6','7','8','9','10','J','Q','K'], CARD_S=['♠','♥','♦','♣'], CARD_SN=['pique','cœur','carreau','trèfle'];
const ROU_RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const ROU_ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const ROU_OUT=[ /* code, libellé, test, retour total par unité misée */
 [100,'Rouge',n=>ROU_RED.has(n),2],[101,'Noir',n=>n>0&&!ROU_RED.has(n),2],[102,'Pair',n=>n>0&&n%2===0,2],[103,'Impair',n=>n%2===1,2],
 [104,'Manque 1-18',n=>n>=1&&n<=18,2],[105,'Passe 19-36',n=>n>=19,2],
 [106,'1re douzaine',n=>n>=1&&n<=12,3],[107,'2e douzaine',n=>n>=13&&n<=24,3],[108,'3e douzaine',n=>n>=25,3],
 [109,'Colonne 1',n=>n>0&&n%3===1,3],[110,'Colonne 2',n=>n>0&&n%3===2,3],[111,'Colonne 3',n=>n>0&&n%3===0,3]];
const SLOT_STRIP=[6,4,2,5,3,6,1,4,5,3,6,0,4,5,2,6,3,4,1,5];
const SLOT_SYM=[['7','s7'],['BAR','sbar'],['★','sstar'],['♦','sdia'],['♥','sheart'],['♠','sspade'],['♣','sclub']];
const SLOT_PAY=[600,180,70,40,22,16,11], SLOT_PAY2=3;
const SLOT_LINES=[[0,0,0],[1,1,1],[2,2,2],[0,1,2],[2,1,0]];
const VP_PAYS=[['Quinte flush royale',800],['Quinte flush',50],['Carré',25],['Full',9],['Couleur',6],['Suite',4],['Brelan',3],['Double paire',2],['Paire de valets ou mieux',1]];
const casLast={rou:null,bj:null,slots:null,bac:null,vp:null,craps:null};
let casinoBet=0, rouBets=[], rouPrev=[], rouHist=[], rouRot=0;

function defaultX4(){
 return {casino:{table:0,session:{stakes:0,paid:0,rounds:0,stop:0,pct:0},life:{wagered:0,paid:0,rounds:0,best:0,worst:0},
  per:{rou:[0,0],bj:[0,0],slots:[0,0],bac:[0,0],vp:[0,0],craps:[0,0],ch:[0,0]},bj:null,vp:null,craps:null,ch:null,ach:[]}};
}
function ensureX4(){
 if(!x4Checked)x4Checked=new WeakSet();
 const v=s.v4;
 if(v.x4&&x4Checked.has(v.x4))return;
 const root=v.x4&&typeof v.x4==='object'?v.x4:{}, src=root.casino&&typeof root.casino==='object'?root.casino:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const cards=(a,lo,hi)=>Array.isArray(a)&&a.length>=lo&&a.length<=hi&&a.every(x=>Number.isInteger(x)&&x>=0&&x<52)?a.slice():null;
 const big=1e15, d=defaultX4().casino, ss=obj(src.session), lf=obj(src.life), pr=obj(src.per);
 const e={table:int(src.table,0,CASINO_TABLES.length-1,0),
  session:{stakes:num(ss.stakes,0,big,0),paid:num(ss.paid,0,big,0),rounds:int(ss.rounds,0,1e9,0),stop:num(ss.stop,0,big,0),pct:[0,.01,.05,.1].includes(ss.pct)?ss.pct:0},
  life:{wagered:num(lf.wagered,0,big,0),paid:num(lf.paid,0,big,0),rounds:int(lf.rounds,0,1e9,0),best:num(lf.best,0,big,0),worst:num(lf.worst,-big,0,0)},
  per:{},bj:null,vp:null,craps:null,ch:null,ach:[]};
 e.ach=Array.isArray(src.ach)?src.ach.filter((x,i,a)=>typeof x==='string'&&CAS_ACH.some(k=>k[0]===x)&&a.indexOf(x)===i):[];
 for(const k of Object.keys(d.per)){const a=Array.isArray(pr[k])?pr[k]:[];e.per[k]=[num(a[0],0,big,0),num(a[1],0,big,0)];}
 const b=obj(src.bj);
 if(b&&Array.isArray(b.hands)&&b.hands.length>=1&&b.hands.length<=2){
  const hands=b.hands.map(h=>{h=obj(h);const c=cards(h.c,1,12);return c?{c,bet:num(h.bet,1,big,0),dbl:!!h.dbl,done:!!h.done}:null;});
  const dealer=cards(b.dealer,2,12);
  const open=hands.every(Boolean)?hands.findIndex(h=>!h.done):-1; /* une main terminée n'est jamais conservée : elle est réglée dans la même action */
  if(dealer&&open>=0&&hands.every(h=>h.bet>0))e.bj={hands,dealer,cur:open};
 }
 const p=obj(src.vp), hand=cards(p.hand,5,5);
 if(hand&&new Set(hand).size===5&&num(p.bet,0,big,0)>0)e.vp={bet:num(p.bet,1,big,1),hand,held:Array.from({length:5},(_,i)=>Array.isArray(p.held)&&p.held[i]?1:0)};
 const cr=obj(src.craps);
 if(num(cr.bet,0,big,0)>0&&[0,1].includes(cr.side)&&['out','point'].includes(cr.phase)&&(cr.phase==='out'||[4,5,6,8,9,10].includes(cr.point)))
  e.craps={side:cr.side,bet:num(cr.bet,1,big,1),phase:cr.phase,point:cr.phase==='point'?cr.point:0,odds:num(cr.odds,0,big,0)};
 const hc=obj(src.ch);
 if(Array.isArray(hc.cards)&&hc.cards.length===9&&hc.cards.every(x=>Number.isInteger(x)&&x>=0&&x<52)&&new Set(hc.cards).size===9&&num(hc.ante,0,big,0)>0)e.ch={ante:num(hc.ante,1,big,1),cards:hc.cards.slice()};
 v.x4={casino:e};x4Checked.add(v.x4);
}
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

/* ---------- Cartes ---------- */
const casCard=(c,hide)=>hide?'<span class="pcard back" aria-label="Carte cachée"></span>':'<span class="pcard '+([1,2].includes(Math.floor(c/13))?'red':'')+'" aria-label="'+CARD_R[c%13]+' de '+CARD_SN[Math.floor(c/13)]+'"><b>'+CARD_R[c%13]+'</b><i>'+CARD_S[Math.floor(c/13)]+'</i></span>';
const casCards=(list,hideFrom=99)=>'<div class="hand">'+list.map((c,i)=>casCard(c,i>=hideFrom)).join('')+'</div>';

/* ---------- Blackjack ---------- */
function bjVal(list){
 let t=0,a=0;
 for(const c of list){const r=c%13;t+=Math.min(10,r+1);if(r===0)a++;}
 let soft=false;
 if(a&&t+10<=21){t+=10;soft=true;}
 return {t,soft};
}
const bjPoints=c=>Math.min(10,c%13+1);
function bjAdvance(b){
 while(b.cur<b.hands.length&&b.hands[b.cur].done)b.cur++;
 if(b.cur>=b.hands.length)bjFinish(b);
}
function bjFinish(b){
 if(b.hands.some(h=>bjVal(h.c).t<=21)){while(bjVal(b.dealer).t<17)b.dealer.push(casinoRand(52));}
 const dv=bjVal(b.dealer).t, msgs=[];
 let pay=0, staked=0;
 b.hands.forEach((h,i)=>{
  const v=bjVal(h.c).t;
  staked+=h.bet;
  let m, ret=0;
  if(v>21){m='Dépassé : perdu';}
  else if(dv>21){ret=h.bet*2;m='Le croupier dépasse : gagné';}
  else if(v>dv){ret=h.bet*2;m='Gagné';}
  else if(v===dv){ret=h.bet;m='Égalité : mise rendue';}
  else m='Perdu';
  pay+=ret;msgs.push((b.hands.length>1?'Main '+(i+1)+' · ':'')+m+(ret>h.bet?' (+'+compact(ret-h.bet)+')':ret===h.bet?'':' (−'+compact(h.bet)+')'));
 });
 casCredit(pay,'bj',staked);
 casLast.bj={hands:b.hands,dealer:b.dealer,msgs,pay,staked};
 cas().bj=null;
}
function bjActive(){const b=cas().bj;if(!b)throw Error('Aucune main en cours.');return b;}

/* ---------- Baccara ---------- */
const bacVal=c=>{const r=c%13;return r===0?1:r>=9?0:r+1;};
const bacTot=l=>l.reduce((a,c)=>a+bacVal(c),0)%10;
function bacBankerDraws(bt,p3v){
 if(p3v<0)return bt<=5;
 if(bt<=2)return true;
 if(bt===3)return p3v!==8;
 if(bt===4)return p3v>=2&&p3v<=7;
 if(bt===5)return p3v>=4&&p3v<=7;
 if(bt===6)return p3v===6||p3v===7;
 return false;
}
function bacPlayRound(){
 const p=[casinoRand(52),casinoRand(52)], b=[casinoRand(52),casinoRand(52)];
 let pt=bacTot(p), bt=bacTot(b);
 if(pt<8&&bt<8){
  let p3v=-1;
  if(pt<=5){const c=casinoRand(52);p.push(c);p3v=bacVal(c);pt=bacTot(p);}
  if(bacBankerDraws(bt,p3v)){b.push(casinoRand(52));bt=bacTot(b);}
 }
 return {p,b,pt,bt,win:pt>bt?0:bt>pt?1:2};
}

/* ---------- Probabilités exactes (énumération avec les mêmes règles que le jeu) ---------- */
let casStatsCache={};
function bacStats(){
 if(casStatsCache.bac)return casStatsCache.bac;
 const w=v=>v===0?4/13:1/13, r={P:0,B:0,T:0};
 for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++)for(let d=0;d<10;d++){
  const w0=w(a)*w(b)*w(c)*w(d), pt=(a+b)%10, bt=(c+d)%10;
  const fin=(P,B,wt)=>{r[P>B?'P':B>P?'B':'T']+=wt;};
  if(pt>=8||bt>=8){fin(pt,bt,w0);continue;}
  if(pt<=5){
   for(let e=0;e<10;e++){
    const p2=(pt+e)%10, we=w0*w(e);
    if(bacBankerDraws(bt,e)){for(let f=0;f<10;f++)fin(p2,(bt+f)%10,we*w(f));}
    else fin(p2,bt,we);
   }
  }else{
   if(bacBankerDraws(bt,-1)){for(let f=0;f<10;f++)fin(pt,(bt+f)%10,w0*w(f));}
   else fin(pt,bt,w0);
  }
 }
 return casStatsCache.bac=r;
}
function slotStats(){
 if(casStatsCache.slot)return casStatsCache.slot;
 const N=SLOT_STRIP.length;
 let tot=0,hit=0,jack=0,n=0;
 for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let d=0;d<N;d++){
  const g=[a,b,d].map(i=>[SLOT_STRIP[(i+N-1)%N],SLOT_STRIP[i],SLOT_STRIP[(i+1)%N]]);
  let win=0,j=false;
  for(const l of SLOT_LINES){
   const sy=l.map((r,k)=>g[k][r]);
   if(sy[0]===sy[1]&&sy[1]===sy[2]){win+=SLOT_PAY[sy[0]];if(sy[0]===0)j=true;}
   else if(sy[0]===sy[1]&&sy[0]===6)win+=SLOT_PAY2;
  }
  tot+=win/5;if(win)hit++;if(j)jack++;n++;
 }
 return casStatsCache.slot={rtp:tot/n,hit:hit/n,jack:jack/n};
}
function bjStats(){
 if(casStatsCache.bj)return casStatsCache.bj;
 const memo={};
 const dist=(t,ace)=>{ /* loi du total final du croupier, tirage à probabilités constantes */
  const best=t+(ace&&t+10<=21?10:0);
  if(best>=17)return best>21?{bust:1}:{[best]:1};
  const key=t+'/'+ace; if(memo[key])return memo[key];
  const out={};
  for(let v=1;v<=10;v++){const p=v===10?4/13:1/13,d=dist(t+v,ace||v===1);for(const k in d)out[k]=(out[k]||0)+p*d[k];}
  return memo[key]=out;
 };
 const tot={};
 for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){
  const p=(a===10?4/13:1/13)*(b===10?4/13:1/13);
  if((a===1&&b===10)||(a===10&&b===1)){tot.bj=(tot.bj||0)+p;continue;}
  const d=dist(a+b,a===1||b===1);
  for(const k in d)tot[k]=(tot[k]||0)+p*d[k];
 }
 return casStatsCache.bj={bust:tot.bust,natural:tot.bj,final:[17,18,19,20,21].map(k=>tot[k])};
}
const ppct=x=>(x*100).toFixed(2).replace('.',',')+' %';
const probBox=(rows,note='')=>'<details class="section probbox" open><summary>Vraies probabilités</summary><div class="table"><table><thead><tr><th>Événement</th><th>Probabilité</th><th>Paiement</th></tr></thead><tbody>'
 +rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+(r[2]||'')+'</td></tr>').join('')+'</tbody></table></div>'+(note?'<p class="muted">'+note+'</p>':'')+'</details>';

/* ---------- Vidéo poker ---------- */
function vpEval(h){
 const r=h.map(c=>c%13).sort((a,b)=>a-b), su=h.map(c=>Math.floor(c/13));
 const flush=su.every(x=>x===su[0]);
 const cnt={};for(const x of r)cnt[x]=(cnt[x]||0)+1;
 const g=Object.values(cnt).sort((a,b)=>b-a);
 const uniq=Object.keys(cnt).map(Number).sort((a,b)=>a-b);
 const straightLow=uniq.length===5&&uniq[4]-uniq[0]===4;
 const royal=uniq.length===5&&uniq.join()==='0,9,10,11,12';
 const straight=straightLow||royal;
 if(flush&&royal)return 0;
 if(flush&&straight)return 1;
 if(g[0]===4)return 2;
 if(g[0]===3&&g[1]===2)return 3;
 if(flush)return 4;
 if(straight)return 5;
 if(g[0]===3)return 6;
 if(g[0]===2&&g[1]===2)return 7;
 if(g[0]===2){const pr=Number(Object.keys(cnt).find(k=>cnt[k]===2));if(pr===0||pr>=10)return 8;}
 return -1;
}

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

/* ---------- Pages ---------- */
function casBetBox(extra=''){
 const t=casTable(), v=casinoBet||t[1];
 const chips=(t[2]>=1e15?[.001,.01,.1,.25,.5].map(k=>Math.max(1,Math.floor(s.cash*k))):[1,5,10,50,250,1000].map(k=>t[1]*k)).filter((x,i,a)=>x<=t[2]&&x<=s.cash&&a.indexOf(x)===i);
 return '<div class="betbox"><label>Mise<input type="number" id="casinoBet" min="'+t[1]+'" max="'+t[2]+'" step="'+t[1]+'" value="'+v+'"></label>'
  +'<div class="chips" role="group" aria-label="Jetons">'+chips.map(x=>'<button class="chip-btn" data-action="casChip" data-i="'+x+'" data-j="0">'+compact(x)+'</button>').join('')
  +'<button class="chip-btn" data-action="casChip" data-i="'+Math.max(t[1],Math.min(t[2],Math.floor(s.cash)))+'" data-j="0">Tout miser</button></div>'+extra
  +'<small class="muted">Table « '+esc(t[0])+' » : '+tblRange(t)+' · trésorerie '+compact(s.cash)+'</small></div>';
}
function casBar(game){
 const c=cas(), per=c.per[game], net=round(per[1]-per[0]), sn=casNet();
 return '<div class="tiles">'+tile('Trésorerie',compact(s.cash))+tile('Session',(sn>=0?'+':'')+compact(sn),sn<0?'bad':sn>0?'good':'')
  +tile('Ce jeu (cumulé)',(net>=0?'+':'')+compact(net),net<0?'bad':net>0?'good':'')+tile('Misé sur ce jeu',compact(per[0]))+'</div>'
  +(c.session.stop>0&&c.session.stakes-c.session.paid>=c.session.stop?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Limite de perte atteinte.</strong> Nouvelle session depuis le Salon.</div>':'');
}
function casinoPage(){
 const c=cas(), t=casTable(), l=c.life, sn=casNet(), back=l.wagered>0?l.paid/l.wagered:0;
 const stops=[[0,'Aucune limite'],[.01,'1 % de la fortune'],[.05,'5 % de la fortune'],[.1,'10 % de la fortune']];
 return heading('Casino','Sept jeux de table et de machine. Chaque jeu a un avantage maison réel : à long terme, le casino gagne. Joue ce que tu peux te permettre de perdre.')
  +'<div class="tiles">'+tile('Trésorerie',compact(s.cash))+tile('Résultat de la session',(sn>=0?'+':'')+compact(sn),sn<0?'bad':sn>0?'good':'')+tile('Parties de la session',c.session.rounds)
  +tile('Misé à vie',compact(l.wagered))+tile('Retour réel à vie',l.wagered>0?pct1(back):'—',back>=1?'good':l.wagered>0?'bad':'')+tile('Meilleur coup',compact(l.best),'good')+tile('Pire coup',compact(l.worst),l.worst<0?'bad':'')+'</div>'
  +'<section class="card section"><h2>Ta table</h2><div class="form-row">'
  +select('Table','casinoTable',CASINO_TABLES.map((x,i)=>[i,x[0]+(x[2]>=1e15?' · mise libre, tout ou rien':' · '+compact(x[1])+' à '+compact(x[2]))]),c.table)
  +select('Limite de perte par session','casStop',stops.map(x=>[x[0],x[1]]),c.session.pct)+'</div>'
  +'<p class="muted">Mises : '+tblRange(t)+'. La limite de perte bloque les nouvelles mises quand la session a coûté ce montant'+(c.session.stop>0?' (ici '+compact(c.session.stop)+')':'')+'.</p>'
  +'<div class="actions">'+button('Nouvelle session','casNewSession')+'</div></section>'
  +'<h2 class="section">Les jeux</h2>'
  +'<div class="grid casino-games">'+CASINO_GAMES.map(g=>{
   const per=c.per[g[2]], net=round(per[1]-per[0]);
   return '<article class="card game-card"><h3>'+esc(g[1])+'</h3><p class="muted">'+esc(g[3])+'</p>'
    +metrics([['Avantage maison',g[4]],['Résultat cumulé',(net>=0?'+':'')+compact(net)]])
    +'<div class="actions">'+button('Jouer','go',tabIndex(g[0]),0,false,'primary')+'</div></article>';
  }).join('')+'</div>'
  +casAchCard()
  +'<p class="muted section">Les tirages sont aléatoires (générateur cryptographique du navigateur) et indépendants du reste du jeu. Les parties en cours sont sauvegardées avec leur mise.</p>';
}
function rouCellCls(n){return n===0?'green':ROU_RED.has(n)?'red':'black';}
function rouAmt(code){const b=rouBets.find(x=>x.k===code);return b?b.amt:0;}
function rouCell(code,label,cls,style=''){
 const a=rouAmt(code);
 return '<button class="rc '+cls+(a?' has':'')+'" data-action="rouBet" data-i="'+code+'" data-j="0"'+(style?' style="'+style+'"':'')+' aria-label="'+esc(label)+(a?' (mise '+a+')':'')+'">'+esc(label)+(a?'<em>'+compact(a)+'</em>':'')+'</button>';
}
function rouWheel(){
 const seg=360/37, R=100, r1=64, pt=(a,r)=>{const t=(a-90)*Math.PI/180;return (110+r*Math.cos(t)).toFixed(2)+' '+(110+r*Math.sin(t)).toFixed(2);};
 let paths='', labels='';
 ROU_ORDER.forEach((n,i)=>{
  const a0=i*seg, a1=(i+1)*seg, cls=rouCellCls(n);
  paths+='<path class="w-'+cls+'" d="M'+pt(a0,R)+' A'+R+' '+R+' 0 0 1 '+pt(a1,R)+' L'+pt(a1,r1)+' A'+r1+' '+r1+' 0 0 0 '+pt(a0,r1)+'Z"/>';
  const m=(a0+a1)/2, [x,y]=pt(m,R-12).split(' ');
  labels+='<text x="'+x+'" y="'+y+'" transform="rotate('+m.toFixed(2)+' '+x+' '+y+')">'+n+'</text>';
 });
 const reduce=!s.motion;
 return '<div class="wheel-wrap"><i class="pointer"></i><svg class="wheel" viewBox="0 0 220 220" role="img" aria-label="Roue de roulette" style="transform:rotate('+rouRot.toFixed(2)+'deg)'+(reduce?';transition:none':'')+'">'+paths+labels+'<circle cx="110" cy="110" r="'+(r1-4)+'" class="hub"/></svg></div>';
}
function roulettePage(){
 const t=casTable(), last=casLast.rou, total=sum(rouBets,b=>b.amt);
 const nums=[];
 for(let row=0;row<3;row++)for(let col=0;col<12;col++){const n=3-row+col*3;nums.push(rouCell(n,String(n),rouCellCls(n),'grid-column:'+(col+2)+';grid-row:'+(row+1)));}
 const board='<div class="rboard"><div class="rgrid">'+rouCell(0,'0','green','grid-column:1;grid-row:1/4')+nums.join('')
  +rouCell(109,'2:1','out','grid-column:14;grid-row:3')+rouCell(110,'2:1','out','grid-column:14;grid-row:2')+rouCell(111,'2:1','out','grid-column:14;grid-row:1')
  +rouCell(106,'1re 12','out','grid-column:2/6;grid-row:4')+rouCell(107,'2e 12','out','grid-column:6/10;grid-row:4')+rouCell(108,'3e 12','out','grid-column:10/14;grid-row:4')
  +rouCell(104,'1-18','out','grid-column:2/4;grid-row:5')+rouCell(102,'Pair','out','grid-column:4/6;grid-row:5')+rouCell(100,'Rouge','out red','grid-column:6/8;grid-row:5')
  +rouCell(101,'Noir','out black','grid-column:8/10;grid-row:5')+rouCell(103,'Impair','out','grid-column:10/12;grid-row:5')+rouCell(105,'19-36','out','grid-column:12/14;grid-row:5')+'</div></div>';
 const names=k=>k<37?'Numéro '+k:ROU_OUT.find(o=>o[0]===k)[1];
 const betsTbl=rouBets.length?'<ul class="betlist">'+rouBets.map(b=>'<li><span>'+esc(names(b.k))+'</span><strong>'+compact(b.amt)+'</strong></li>').join('')+'</ul>':'<p class="muted">Clique sur le tapis pour poser un jeton de la valeur choisie.</p>';
 const res=last?'<div class="result '+(last.pay>last.staked?'win':last.pay===last.staked?'':'lose')+'"><span class="rn '+rouCellCls(last.n)+'">'+last.n+'</span><span>'+(last.pay>last.staked?'Gagné <b>+'+compact(last.pay-last.staked)+'</b>':last.pay===last.staked?'Mise récupérée, ni gain ni perte':last.pay>0?'Perdu <b>−'+compact(last.staked-last.pay)+'</b> (récupéré '+compact(last.pay)+')':'Perdu <b>−'+compact(last.staked)+'</b>')+'</span></div>':'';
 return heading('Roulette européenne','Un seul zéro : avantage maison 2,70 %. Numéro plein payé 35 pour 1, chances simples 1 pour 1, douzaines et colonnes 2 pour 1.')+casBar('rou')
  +'<div class="casino-table"><section class="card felt">'+board+'</section><div class="card">'+rouWheel()+res
  +'<div class="rhist" aria-label="Derniers numéros">'+rouHist.slice().reverse().map(n=>'<span class="rn '+rouCellCls(n)+'">'+n+'</span>').join('')+'</div></div></div>'
  +'<section class="card section"><h2>Tes mises · '+compact(total)+'</h2>'+betsTbl+casBetBox()
  +'<div class="actions">'+button('Lancer la bille','rouSpin',0,0,!rouBets.length,'primary')+button('Annuler la dernière','rouUndo',0,0,!rouBets.length)+button('Tout effacer','rouClear',0,0,!rouBets.length)
  +button('Doubler','rouDouble',0,0,!rouBets.length)+button('Rejouer la dernière','rouRepeat',0,0,!rouPrev.length)+'</div></section>'
  +probBox([['Un numéro plein (0 à 36)',ppct(1/37),'35 pour 1']].concat(ROU_OUT.map(o=>{const k=[...Array(37).keys()].filter(n=>o[2](n)).length;return [o[1],ppct(k/37)+' ('+k+' / 37)',o[3]===2?'1 pour 1':'2 pour 1'];})),'Avantage maison : 1 / 37 = 2,70 % de chaque mise, quelle que soit la combinaison. Le zéro fait perdre toutes les chances simples.');
}
function blackjackPage(){
 const c=cas(), b=c.bj, last=casLast.bj;
 let body;
 if(b){
  const h=b.hands[b.cur], cur=bjVal(h.c);
  const can=!b.hands.every(x=>x.done);
  const dbl=h.c.length===2&&!h.dbl&&s.cash>=h.bet, spl=b.hands.length===1&&h.c.length===2&&bjPoints(h.c[0])===bjPoints(h.c[1])&&s.cash>=h.bet;
  body='<section class="card felt"><h3>Croupier</h3>'+casCards(b.dealer,1)+'<p class="muted">Carte visible : '+bjVal([b.dealer[0]]).t+'</p>'
   +b.hands.map((x,i)=>'<h3>'+(b.hands.length>1?'Main '+(i+1):'Ta main')+(i===b.cur?' · en cours':'')+' · mise '+compact(x.bet)+'</h3>'+casCards(x.c)+'<p><strong>'+bjVal(x.c).t+(bjVal(x.c).soft?' (souple)':'')+'</strong></p>').join('')
   +'<div class="actions">'+button('Tirer','bjHit',0,0,!can,'primary')+button('Rester','bjStand',0,0,!can)+button('Doubler','bjDouble',0,0,!can||!dbl)+button('Séparer','bjSplit',0,0,!can||!spl)+'</div></section>';
 }else{
  const res=last?'<section class="card felt"><h3>Croupier · '+bjVal(last.dealer).t+'</h3>'+casCards(last.dealer)
   +last.hands.map((x,i)=>'<h3>'+(last.hands.length>1?'Main '+(i+1):'Ta main')+' · '+bjVal(x.c).t+'</h3>'+casCards(x.c)).join('')
   +'<div class="result '+(last.pay>last.staked?'win':last.pay===last.staked?'':'lose')+'"><span>'+esc(last.msgs.join(' · '))+'</span></div></section>':'';
  body=res+'<section class="card section"><h2>Nouvelle main</h2>'+casBetBox()+'<div class="actions">'+button('Distribuer','bjDeal',0,0,false,'primary')+'</div></section>';
 }
 return heading('Blackjack','Le croupier reste sur 17. Blackjack payé 3 pour 2, double sur deux cartes, une séparation possible. Cartes tirées d’un sabot très large (probabilités constantes).')+casBar('bj')+body
  +(()=>{const x=bjStats();return probBox([['Blackjack naturel à la distribution',ppct(x.natural),'3 pour 2'],['Le croupier dépasse 21',ppct(x.bust),'tu gagnes 1 pour 1'],['Le croupier finit sur 17',ppct(x.final[0])],['… sur 18',ppct(x.final[1])],['… sur 19',ppct(x.final[2])],['… sur 20',ppct(x.final[3])],['… sur 21 (hors blackjack)',ppct(x.final[4])]],'Calcul exact pour un croupier qui reste sur tous les 17. Avec la stratégie de base, l’avantage maison est d’environ 0,6 % ; il dépend de tes décisions (en imitant le croupier, il dépasse 5 %).');})();
}
function slotsPage(){
 const last=casLast.slots;
 const g=last?last.grid:[[0,1,2],[3,4,5],[6,0,1]];
 const reel=k=>'<div class="reel'+(last?' spun':'')+'">'+g[k].map((sy,r)=>'<span class="sym '+SLOT_SYM[sy][1]+(last&&last.wins.some(li=>SLOT_LINES[li][k]===r)?' hit':'')+'">'+SLOT_SYM[sy][0]+'</span>').join('')+'</div>';
 const pay='<div class="table"><table><thead><tr><th>Combinaison (une ligne)</th><th>Gain (× mise par ligne)</th></tr></thead><tbody>'
  +SLOT_SYM.map((sy,i)=>'<tr><td><span class="sym mini '+sy[1]+'">'+sy[0]+'</span> ×3</td><td>'+SLOT_PAY[i]+'</td></tr>').join('')
  +'<tr><td><span class="sym mini sclub">♣</span> <span class="sym mini sclub">♣</span> à gauche</td><td>'+SLOT_PAY2+'</td></tr></tbody></table></div>';
 return heading('Machine à sous','Trois rouleaux, cinq lignes de gain (trois horizontales, deux diagonales). La mise est répartie sur les cinq lignes. Retour théorique 94,8 %.')+casBar('slots')
  +'<section class="card felt slotmachine"><div class="reels">'+reel(0)+reel(1)+reel(2)+'</div>'
  +(last?'<div class="result '+(last.pay>last.bet?'win':last.pay>0?'':'lose')+'"><span>'+(last.pay>0?'Gain <b>'+compact(last.pay)+'</b>'+(last.wins.length?' · '+last.wins.length+' ligne'+(last.wins.length>1?'s':''):''):'Aucun gain')+'</span></div>':'')+'</section>'
  +'<section class="card section"><h2>Tourner</h2>'+casBetBox()+'<div class="actions">'+button('Lancer les rouleaux','slotSpin',0,0,false,'primary')+'</div></section>'
  +'<details class="section"><summary>Table des gains</summary>'+pay+'</details>'
  +(()=>{const x=slotStats();return probBox([['Au moins une ligne gagnante à chaque tour',ppct(x.hit)],['Trois 7 sur au moins une ligne',ppct(x.jack)+' (1 tour sur '+Math.round(1/x.jack)+')','600 × la mise par ligne'],['Retour exact au joueur',ppct(x.rtp)],['Avantage maison',ppct(1-x.rtp)]],'Calcul exact sur les 8 000 positions possibles des rouleaux. Chaque rouleau compte 20 positions : 1 sept, 2 BAR, 3 étoiles, 3 carreaux, 4 cœurs, 3 piques, 4 trèfles.');})();
}
function baccaratPage(){
 const last=casLast.bac, names=['Joueur','Banque','Égalité'];
 const res=last?'<section class="card felt"><h3>Joueur · '+last.pt+'</h3>'+casCards(last.p)+'<h3>Banque · '+last.bt+'</h3>'+casCards(last.b)
  +'<div class="result '+(last.pay>last.bet?'win':last.pay===last.bet?'':'lose')+'"><span>'+(last.win===2?'Égalité':names[last.win]+' gagne')+' · '+(last.pay>last.bet?'<b>+'+compact(last.pay-last.bet)+'</b>':last.pay===last.bet?'mise rendue':'<b>−'+compact(last.bet)+'</b>')+' (tu avais misé sur '+names[last.side]+')</span></div></section>':'';
 return heading('Baccara','Punto banco. Joueur paie 1 pour 1, Banque 0,95 pour 1 (5 % de commission), Égalité 8 pour 1. En cas d’égalité, les mises Joueur et Banque sont rendues.')+casBar('bac')+res
  +'<section class="card section"><h2>Placer une mise</h2>'+casBetBox()+'<div class="actions">'+button('Miser sur le Joueur','bacPlay',0,0,false,'primary')+button('Miser sur la Banque','bacPlay',1,0,false,'primary')+button('Miser sur l’Égalité','bacPlay',2)+'</div></section>'
  +(()=>{const x=bacStats();return probBox([['La Banque gagne',ppct(x.B),'0,95 pour 1 (commission 5 %)'],['Le Joueur gagne',ppct(x.P),'1 pour 1'],['Égalité',ppct(x.T),'8 pour 1 sur l’Égalité ; Joueur et Banque rendues'],['Avantage maison : Banque',ppct(1-(x.B*1.95+x.T))],['Avantage maison : Joueur',ppct(1-(x.P*2+x.T))],['Avantage maison : Égalité',ppct(1-x.T*9)]],'Calcul exact par énumération des cartes, avec les règles officielles de la troisième carte. Mise sur Joueur ou Banque : la mise est rendue en cas d’égalité.');})();
}
function vpokerPage(){
 const c=cas(), v=c.vp, last=casLast.vp;
 const table='<div class="table"><table><thead><tr><th>Main</th><th>Gain (× mise)</th></tr></thead><tbody>'+VP_PAYS.map(p=>'<tr><td>'+p[0]+'</td><td>'+p[1]+' pour 1</td></tr>').join('')+'</tbody></table></div>';
 let body;
 if(v){
  body='<section class="card felt"><h3>Choisis les cartes à garder</h3><div class="hand">'+v.hand.map((x,i)=>'<button class="pcardbtn'+(v.held[i]?' held':'')+'" data-action="vpHold" data-i="'+i+'" data-j="0" aria-pressed="'+(v.held[i]?'true':'false')+'">'+casCard(x)+'<small>'+(v.held[i]?'GARDÉE':'&nbsp;')+'</small></button>').join('')+'</div>'
   +'<div class="actions">'+button('Changer les cartes','vpDraw',0,0,false,'primary')+'</div></section>';
 }else{
  const res=last?'<section class="card felt"><div class="hand">'+last.hand.map((x,i)=>'<span class="pcardwrap'+(last.held[i]?' held':'')+'">'+casCard(x)+'</span>').join('')+'</div>'
   +'<div class="result '+(last.pay>last.bet?'win':last.pay===last.bet?'':'lose')+'"><span>'+(last.rank>=0?VP_PAYS[last.rank][0]+' · '+(last.pay>last.bet?'<b>+'+compact(last.pay-last.bet)+'</b>':'mise rendue'):'Aucune combinaison · <b>−'+compact(last.bet)+'</b>')+'</span></div></section>':'';
  body=res+'<section class="card section"><h2>Nouvelle main</h2>'+casBetBox()+'<div class="actions">'+button('Distribuer','vpDeal',0,0,false,'primary')+'</div></section>';
 }
 return heading('Vidéo poker','Jacks or Better, table 9/6 avec gain maximum. Retour ≈ 99,5 % avec le jeu optimal, moins si tu te trompes. Une seule mise par main.')+casBar('vp')+body
  +'<details class="section"><summary>Table des gains</summary>'+table+'</details>'
  +probBox([['Quinte flush royale','4 / 2 598 960 · '+ppct(4/2598960)],['Quinte flush','36 / 2 598 960 · '+ppct(36/2598960)],['Carré',ppct(624/2598960)],['Full',ppct(3744/2598960)],['Couleur',ppct(5108/2598960)],['Suite',ppct(10200/2598960)],['Brelan',ppct(54912/2598960)],['Double paire',ppct(123552/2598960)],['Paire de valets ou mieux',ppct(337920/2598960)],['Aucune combinaison',ppct(1-(4+36+624+3744+5108+10200+54912+123552+337920)/2598960)]],'Probabilités des mains à la distribution, avant de changer des cartes. Avec le jeu optimal le retour est de 99,54 % ; sans garder aucune carte il tombe à 33,7 %. Tes choix comptent.');
}
const DIE=['⚀','⚁','⚂','⚃','⚄','⚅'];
function crapsPage(){
 const c=cas(), r=c.craps, last=casLast.craps, t=casTable();
 const dice=last?'<div class="dice" aria-label="Dés '+last.dice.join(' et ')+'"><span>'+DIE[last.dice[0]-1]+'</span><span>'+DIE[last.dice[1]-1]+'</span><b>'+(last.dice[0]+last.dice[1])+'</b></div>':'';
 const msg=last?'<div class="result '+(last.end?(last.pay>0?'win':'lose'):'')+'"><span>'+esc(last.msg)+(last.end?(last.pay>0?' · reçu <b>'+compact(last.pay)+'</b>':''):'')+'</span></div>':'';
 let body;
 if(r){
  body='<section class="card felt"><h3>'+(r.side===0?'Ligne de passe':'Ne passe pas')+' · mise '+compact(r.bet)+(r.odds?' · cote libre '+compact(r.odds):'')+'</h3>'
   +'<p>'+(r.phase==='out'?'Lancer de sortie : le premier tirage décide, ou établit le point.':'Point : <strong>'+r.point+'</strong>. '+(r.side===0?'Tu gagnes si le point sort avant le 7.':'Tu gagnes si le 7 sort avant le point.'))+'</p>'+dice+msg
   +'<div class="actions">'+button('Lancer les dés','crRoll',0,0,false,'primary')+(r.phase==='point'?button('Ajouter la cote libre','crOdds',0,0,r.odds>=r.bet*3):'')+'</div>'
   +(r.phase==='point'?'<div class="section">'+casBetBox('')+'<p class="muted">La cote libre est ajoutée avec la valeur de la mise ci-dessus, jusqu’à 3 fois ta mise de départ, et payée sans avantage maison.</p></div>':'')+'</section>';
 }else{
  body=(last?'<section class="card felt">'+dice+msg+'</section>':'')+'<section class="card section"><h2>Nouveau pari</h2>'+casBetBox()+'<div class="actions">'+button('Ligne de passe','crBet',0,0,false,'primary')+button('Ne passe pas','crBet',1,0,false,'primary')+'</div></section>';
 }
 return heading('Craps','Jeu de dés. Ligne de passe : gagne sur 7 ou 11, perd sur 2, 3 ou 12 ; sinon le total devient le point. Ne passe pas : l’inverse (12 rend la mise). Avantage maison 1,41 % et 1,36 %.')+casBar('craps')+body
  +probBox([['Ligne de passe : gagne','244 / 495 · '+ppct(244/495),'1 pour 1'],['Ligne de passe : perd','251 / 495 · '+ppct(251/495)],['Ne passe pas : gagne','949 / 1980 · '+ppct(949/1980),'1 pour 1'],['Ne passe pas : égalité (12 au premier lancer)',ppct(55/1980),'mise rendue'],['Ne passe pas : perd','976 / 1980 · '+ppct(976/1980)],['Cote libre','aucun avantage maison','taux exact : 2:1 sur 4/10, 3:2 sur 5/9, 6:5 sur 6/8']],'Avec la cote libre, l’avantage maison global baisse, car cette partie de la mise est payée sans avantage pour le casino.');
}

