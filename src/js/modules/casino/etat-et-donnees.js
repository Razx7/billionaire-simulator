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
onEnsure(ensureX4);
