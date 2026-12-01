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

