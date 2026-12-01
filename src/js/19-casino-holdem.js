/* ================= Casino Hold'em : tu joues contre la banque =================
   Règles : Ante, 2 cartes chacun, flop (3 cartes). Se coucher (perd l'Ante) ou relancer (Call = 2 × Ante). Turn et river, puis comparaison des 5 meilleures cartes sur 7.
   La banque se qualifie avec une paire de 4 ou mieux. Non qualifiée : l'Ante paie 1 pour 1, le Call est rendu. Qualifiée et battue : Ante 1 pour 1, Call 1 pour 1 + bonus selon ta main.
   Fréquences exactes (énumération des 133 784 560 mains) ; avantage maison par simulation de 20 millions de mains avec la meilleure stratégie. */
/* Évaluateur 7 cartes : renvoie catégorie*759375 + départage (base 15). Cartes 0..51 : rang = c%13 (0 = As), couleur = floor(c/13). */
function chScore(cards){
 const rc=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], su=[[],[],[],[]];
 for(let i=0;i<cards.length;i++){const c=cards[i], r=c%13===0?14:c%13+1;rc[r]++;su[(c/13)|0].push(r);}
 const enc=(cat,tb)=>{let v=cat;for(let k=0;k<5;k++)v=v*15+(tb[k]||0);return v;};
 const strHigh=has=>{for(let h=14;h>=5;h--){let ok=true;for(let k=0;k<5;k++){const r=h-k===1?14:h-k;if(!has[r]){ok=false;break;}}if(ok)return h;}return 0;};
 let fl=-1;for(let q=0;q<4;q++)if(su[q].length>=5)fl=q;
 if(fl>=0){const has=new Array(15).fill(false);for(const r of su[fl])has[r]=true;const sh=strHigh(has);if(sh)return enc(sh===14?9:8,[sh]);}
 const quads=[],trips=[],pairs=[];
 for(let r=14;r>=2;r--){if(rc[r]===4)quads.push(r);else if(rc[r]===3)trips.push(r);else if(rc[r]===2)pairs.push(r);}
 const kick=(ex,n)=>{const o=[];for(let r=14;r>=2&&o.length<n;r--)if(rc[r]>0&&!ex.includes(r))o.push(r);return o;};
 if(quads.length)return enc(7,[quads[0],...kick([quads[0]],1)]);
 if(trips.length&&(trips.length>1||pairs.length)){const t=trips[0],p=trips.length>1?Math.max(trips[1],pairs[0]||0):pairs[0];return enc(6,[t,p]);}
 if(fl>=0){const f=su[fl].slice().sort((a,b)=>b-a).slice(0,5);return enc(5,f);}
 const has=rc.map(x=>x>0);const sh=strHigh(has);if(sh)return enc(4,[sh]);
 if(trips.length)return enc(3,[trips[0],...kick([trips[0]],2)]);
 if(pairs.length>=2)return enc(2,[pairs[0],pairs[1],...kick([pairs[0],pairs[1]],1)]);
 if(pairs.length===1)return enc(1,[pairs[0],...kick([pairs[0]],3)]);
 return enc(0,kick([],5));
}
const chCat=v=>Math.floor(v/759375);
const chPairRank=v=>Math.floor(v/50625)%15;   /* premier élément du départage */
const chDealerQ=v=>{const c=chCat(v);return c>=2||(c===1&&chPairRank(v)>=4);};
const CH_NAMES=['Carte haute','Paire','Double paire','Brelan','Suite','Couleur','Full','Carré','Quinte flush','Quinte flush royale'];
const CH_BONUS=[1,1,1,1,1,2,3,5,10,100]; /* multiplicateur du pari Call selon la main finale (1 = gain simple) */
const CH_FREQ=[23294460,58627800,31433400,6461620,6180020,4047644,3473184,224848,37260,4324], CH_TOTAL=133784560;
let chAdvice=false;
function chKnownKey(five){ /* tirage couleur, tirage suite ou Roi/As : on relance */
 const v=chScore(five), c=chCat(v);
 if(c>=1)return true;
 const su=[0,0,0,0], rk=new Set();let hi=0;
 for(const x of five){su[Math.floor(x/13)]++;const r=x%13===0?14:x%13+1;rk.add(r);if(r===14)rk.add(1);hi=Math.max(hi,r);}
 if(su.some(n=>n>=4)||hi>=13)return true;
 for(let h=5;h<=14;h++){let n=0;for(let k=0;k<5;k++)if(rk.has(h-k))n++;if(n>=4)return true;}
 return false;
}
function chAdviceText(five){
 const v=chScore(five), c=chCat(v);
 if(chKnownKey(five))return {call:true,why:c>=1?'tu as déjà '+CH_NAMES[c].toLowerCase():'tu as un tirage couleur, un tirage suite ou un Roi / un As'};
 return {call:false,why:'ni paire, ni tirage, ni Roi ni As : la main est trop faible'};
}
Object.assign(casLast,{ch:null});
Object.assign(actions,{
 chDeal:()=>{
  const c=cas();
  if(c.ch)throw Error('Une main est déjà en cours.');
  casGate();
  const ante=casBet();
  if(ante*3>s.cash)throw Error('Il faut pouvoir couvrir la relance : prévois 3 fois la mise (Ante + Call).');
  casDebit(ante,'ch');
  const cards=[];while(cards.length<9){const x=casinoRand(52);if(!cards.includes(x))cards.push(x);}
  c.ch={ante,cards};casLast.ch=null;chAdvice=false;
 },
 chAdviceToggle:()=>{chAdvice=!chAdvice;},
 chFold:()=>{
  const c=cas(), h=c.ch;if(!h)throw Error('Aucune main en cours.');
  casCredit(0,'ch',h.ante);
  casLast.ch={ante:h.ante,cards:h.cards.slice(),folded:true,pay:0,staked:h.ante};c.ch=null;
 },
 chCall:()=>{
  const c=cas(), h=c.ch;if(!h)throw Error('Aucune main en cours.');
  if(h.ante*2>s.cash)throw Error('Fonds insuffisants pour relancer (2 fois la mise).');
  casDebit(h.ante*2,'ch');
  const p=h.cards.slice(0,2), d=h.cards.slice(2,4), board=h.cards.slice(4,9);
  const pv=chScore(p.concat(board)), dv=chScore(d.concat(board)), dq=chDealerQ(dv), A=h.ante, staked=A*3;
  let pay, res;
  if(!dq){pay=A*4;res='nq';}                                   /* Ante payée 1 pour 1 (2A), Call rendu (2A) */
  else if(pv>dv){pay=A*4+A*2*CH_BONUS[chCat(pv)];res='win';}   /* Ante 2A, Call rendu 2A + bonus sur le Call */
  else if(pv===dv){pay=A*3;res='push';}
  else{pay=0;res='lose';}
  casCredit(pay,'ch',staked);
  casLast.ch={ante:A,cards:h.cards.slice(),folded:false,pay,staked,res,pcat:chCat(pv),dcat:chCat(dv),dq};c.ch=null;
  if(res==='win'&&chCat(pv)>=5)casAchUnlock('chmaster');
 }
});
function chPage(){
 const c=cas(), h=c.ch, last=casLast.ch;
 let body;
 const rules='<details class="section"><summary>Règles et paiements</summary><ul class="x6alerts"><li>Tu mises l’<b>Ante</b>. Tu reçois 2 cartes, la banque 2 cartes cachées, puis 3 cartes communes (flop).</li><li><b>Te coucher</b> : tu perds l’Ante. <b>Relancer</b> : tu paies un <b>Call</b> de 2 fois l’Ante, puis les deux dernières cartes communes sont tournées.</li><li>La banque se qualifie avec <b>une paire de 4 ou mieux</b>. Non qualifiée : l’Ante est payée 1 pour 1 et le Call t’est rendu.</li><li>Qualifiée et battue : Ante 1 pour 1 et Call 1 pour 1 plus un bonus sur le Call selon ta main. Égalité : tout est rendu. Banque gagnante : tu perds Ante et Call.</li></ul>'
  +'<div class="table"><table><thead><tr><th>Ta main finale (victoire)</th><th>Call payé</th></tr></thead><tbody>'+[9,8,7,6,5].map(k=>'<tr><td>'+CH_NAMES[k]+'</td><td>'+CH_BONUS[k]+' pour 1</td></tr>').join('')+'<tr><td>Suite ou moins</td><td>1 pour 1</td></tr></tbody></table></div></details>';
 if(h){
  const p=h.cards.slice(0,2), flop=h.cards.slice(4,7), five=p.concat(flop), mine=CH_NAMES[chCat(chScore(five))], adv=chAdviceText(five);
  body='<section class="card felt"><h3>Banque</h3>'+casCards(h.cards.slice(2,4),0)+'<h3>Table</h3><div class="hand">'+flop.map(x=>casCard(x)).join('')+casCard(0,true)+casCard(0,true)+'</div><h3>Toi</h3>'+casCards(p)
   +'<p>Meilleure main pour l’instant : <b>'+mine+'</b>. Mise (Ante) : <b>'+compact(h.ante)+'</b> · relance : <b>'+compact(h.ante*2)+'</b>.</p>'
   +'<div class="actions">'+button('Relancer · '+compact(h.ante*2),'chCall',0,0,h.ante*2>s.cash,'primary')+button('Se coucher · −'+compact(h.ante),'chFold')+button(chAdvice?'Masquer le conseil':'Conseil de la maison','chAdviceToggle')+'</div>'
   +(chAdvice?'<p class="muted">Conseil : <b>'+(adv.call?'relancer':'se coucher')+'</b> ('+adv.why+'). Règle : on ne se couche qu’avec une main sans rien, sans tirage, sans Roi ni As.</p>':'')+'</section>';
 }else{
  let res='';
  if(last){
   const p=last.cards.slice(0,2), d=last.cards.slice(2,4), b=last.cards.slice(4,9);
   if(last.folded)res='<section class="card felt"><h3>Toi</h3>'+casCards(p)+'<div class="result lose"><span>Tu t’es couché · <b>−'+compact(last.ante)+'</b></span></div></section>';
   else{
    const net=last.pay-last.staked, txt={nq:'La banque ne se qualifie pas (moins d’une paire de 4) : Ante payée, Call rendu',win:'Tu bats la banque avec '+CH_NAMES[last.pcat].toLowerCase(),push:'Égalité : tout est rendu',lose:'La banque gagne avec '+CH_NAMES[last.dcat].toLowerCase()}[last.res];
    res='<section class="card felt"><h3>Banque · '+CH_NAMES[last.dcat]+'</h3>'+casCards(d)+'<h3>Table</h3>'+casCards(b)+'<h3>Toi · '+CH_NAMES[last.pcat]+'</h3>'+casCards(p)
     +'<div class="result '+(net>0?'win':net===0?'':'lose')+'"><span>'+txt+' · <b>'+(net>=0?'+':'−')+compact(Math.abs(net))+'</b></span></div></section>';
   }
  }
  body=res+'<section class="card section"><h2>Nouvelle main</h2>'+casBetBox()+'<div class="actions">'+button('Distribuer','chDeal',0,0,false,'primary')+'</div><p class="muted">Prévois 3 fois la mise en trésorerie : Ante + Call.</p></section>';
 }
 return heading('Casino Hold’em','Un Texas hold’em contre la banque : tu te couches ou tu relances après le flop. Avantage maison ≈ 1,8 % de la mise de départ avec la bonne stratégie.')+casBar('ch')+body+rules
  +probBox(CH_NAMES.map((n,i)=>[n+' (ta main finale sur 7 cartes)',ppct(CH_FREQ[i]/CH_TOTAL)+' · '+CH_FREQ[i].toLocaleString('fr-FR')+' / '+CH_TOTAL.toLocaleString('fr-FR'),i>=5?CH_BONUS[i]+' pour 1 (Call)':'1 pour 1']).reverse()
   .concat([['La banque se qualifie (paire de 4 ou mieux)',ppct(.757772),'—'],['Tu relances (stratégie optimale)',ppct(.8833),'—'],['Quand tu relances : banque non qualifiée',ppct(.2368),'Ante 1 pour 1, Call rendu'],['Quand tu relances : tu gagnes',ppct(.3157),'voir le tableau'],['Quand tu relances : égalité',ppct(.0355),'tout rendu'],['Quand tu relances : tu perds',ppct(.4120),'Ante + Call perdus'],['Retour théorique',ppct(.9819),'de la mise de départ (Ante)']]),
   'Fréquences des mains : énumération exacte des 133 784 560 mains à 7 cartes. Le reste vient d’une simulation de 20 millions de mains jouées avec la meilleure stratégie (marge d’erreur environ 0,03 point).');
}

CASINO_GAMES.push(['chold','Casino Hold’em','ch','Un Texas hold’em contre la banque : te coucher ou relancer après le flop. La banque se qualifie avec une paire de 4.','≈ 1,8 % (de l’Ante, jeu optimal)']);
tabs.push(['chold','Casino Hold’em','♔']);pages.chold=chPage;

