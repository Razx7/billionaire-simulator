/* ================= Succès du casino (honorifiques : aucune récompense en argent) ================= */
const CAS_ACH=[
 ['first','Première mise','Jouer une première partie',c=>c.life.rounds>=1],
 ['reg50','Habitué','Jouer 50 parties',c=>c.life.rounds>=50],
 ['reg500','Joueur invétéré','Jouer 500 parties',c=>c.life.rounds>=500],
 ['hv1','Gros joueur','Miser 1 M € au total',c=>c.life.wagered>=1e6],
 ['hv2','High roller','Miser 1 Md € au total',c=>c.life.wagered>=1e9],
 ['all','Touche-à-tout','Jouer aux sept jeux du casino',c=>Object.values(c.per).every(a=>a[0]>0)],
 ['x50','Coup de maître','Gagner au moins 50 fois sa mise en un seul coup (gain d’au moins 100 k €)',null],
 ['x100','Jackpot','Gagner au moins 100 fois sa mise en un seul coup (gain d’au moins 1 M €)',null],
 ['ruin','Tout perdre','Perdre toute sa trésorerie au casino',null],
 ['cool','Sang-froid','Terminer une session d’au moins 50 parties avec 1 M € de gain net',c=>c.session.rounds>=50&&c.session.paid-c.session.stakes>=1e6],
 ['chmaster','Main de maître','Gagner au Casino Hold’em avec une couleur ou mieux',null],
 ['edge','Contre toute attente','Avoir un retour à vie supérieur à 100 % après 1 000 parties',c=>c.life.rounds>=1000&&c.life.paid>=c.life.wagered]
];
function casAchUnlock(id){
 const c=cas();
 if(c.ach.includes(id))return;
 const a=CAS_ACH.find(x=>x[0]===id);if(!a)return;
 c.ach.push(id);log('Succès du casino',a[1]+' : '+a[2]+'.','good');
}
function casAchCheck(pay,staked){
 const c=cas();
 for(const a of CAS_ACH)if(a[3]&&!c.ach.includes(a[0])&&a[3](c))casAchUnlock(a[0]);
 const net=pay-staked;
 if(staked>0&&net>=1e5&&pay>=50*staked)casAchUnlock('x50');
 if(staked>0&&net>=1e6&&pay>=100*staked)casAchUnlock('x100');
 if(pay===0&&s.cash<1)casAchUnlock('ruin');
}
function casAchCard(){
 const c=cas();
 return '<section class="card section"><h2>Succès du casino · '+c.ach.length+' / '+CAS_ACH.length+'</h2><div class="grid">'
  +CAS_ACH.map(a=>{const ok=c.ach.includes(a[0]);return '<article class="card'+(ok?'':' locked')+'" style="'+(ok?'border-color:var(--gold)':'opacity:.55')+'"><h3>'+(ok?'★ ':'☆ ')+esc(a[1])+'</h3><p class="muted">'+esc(a[2])+'</p></article>';}).join('')
  +'</div><p class="muted">Ces succès sont honorifiques : le casino ne verse aucune récompense, et à long terme la maison gagne toujours.</p></section>';
}

const _handleChangeX4=handleChange;
handleChange=function(target){
 if(target.id==='casinoTable'){
  if(!canWrite())return;
  cas().table=clip(Math.round(Number(target.value))||0,0,CASINO_TABLES.length-1);casinoBet=0;rouBets=[];save();render(true);return;
 }
 if(target.id==='casStop'){
  if(!canWrite())return;
  const c=cas().session, pct=Number(target.value);
  c.pct=[0,.01,.05,.1].includes(pct)?pct:0;c.stop=c.pct?round(Math.max(1000,worth()*c.pct)):0;save();render(true);return;
 }
 if(target.id==='casinoBet'){casinoBet=Math.max(0,Math.floor(Number(target.value))||0);render(true);return;}
 _handleChangeX4(target);
};
NAV_ICONS.casino='<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/>';
tabs.push(['casino','Salon du casino','♦'],['roulette','Roulette','◎'],['blackjack','Blackjack','♠'],['slots','Machine à sous','7'],['baccarat','Baccara','♥'],['vpoker','Vidéo poker','♣'],['craps','Craps','⚄']);
pages.casino=casinoPage;pages.roulette=roulettePage;pages.blackjack=blackjackPage;pages.slots=slotsPage;pages.baccarat=baccaratPage;pages.vpoker=vpokerPage;pages.craps=crapsPage;
HUBS.splice(HUBS.length-1,0,['casino','Casino','casino',[['casino','Salon'],['roulette','Roulette'],['blackjack','Blackjack'],['slots','Machine à sous'],['baccarat','Baccara'],['vpoker','Vidéo poker'],['craps','Craps'],['chold','Casino Hold’em']]]);


