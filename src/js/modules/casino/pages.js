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
 /* tapis vertical sur téléphone (css/99-mobile.css) : colonne horizontale → rangée, rangées 1-3 inversées → colonnes */
 const m=/grid-column:([^;]+);grid-row:([^;]+)/.exec(style);
 if(m){const vc=m[2].includes('/')?m[2]:(+m[2]<=3?4-m[2]:m[2]);style+=';--vr:'+m[1]+';--vc:'+vc;}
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

