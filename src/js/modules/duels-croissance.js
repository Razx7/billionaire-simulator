/* ===== Duels de croissance entre amis de la salle =====
   Un joueur en défie un autre : même mise pour chacun, durée en JOURS DE JEU (5, 15 ou 30), mesurés par chacun sur sa propre horloge
   (la vitesse de jeu et le rattrapage hors connexion ne donnent aucun avantage). Gagne celui dont la fortune a le plus progressé (en %)
   pendant ses N jours : il empoche les deux mises. Égalité, refus, annulation ou défi expiré : mise rendue.
   - Proposition : valable 24 h (réelles) ; l'adversaire doit être actif (vu il y a moins de 10 min) ; mise = 1, 5 ou 10 % de ta fortune.
   - Acceptation : l'auteur du défi doit être actif ; chacun commence ses N jours quand il voit le défi accepté.
   - Échéance : 3 jours réels après l'acceptation ; qui n'a pas fini (ou finit après) perd par forfait ; personne n'a fini : mises rendues.
   - Partage : champ duel de mpStats (jusqu'à 6 duels : id, op, by, stake, days, tc, ta, st, g, dd, cg) ; le serveur l'assainit.
   - Mises bloquées comptées dans la fortune (onWorth(duelWorth)) : miser ne change pas la fortune de départ.
   État : s.v4.du = {list:[…], won, lost, net} assaini par ensureDu (sur place). Mesure de fin dans onDay(duelDay) (aussi au rattrapage).
   Aucun rng() ; inactif en x6Legacy (duelWorth() = 0, aucune action). Trophée « Duelliste » (3 duels gagnés). */
const DU_DAYS=[5,15,30], DU_PCT=[.01,.05,.1], DU_PROP_MS=24*3600e3, DU_DEADLINE=3*864e5, DU_GRACE=3600e3, DU_FRESH=10*60e3, DU_MAX=3, DU_KEEP=12;
const DU_ID=/^[A-Za-z0-9_-]{1,36}$/;
function ensureDu(){
 const d=s.v4.du&&typeof s.v4.du==='object'&&!Array.isArray(s.v4.du)?s.v4.du:(s.v4.du={});
 if(!Array.isArray(d.list))d.list=[];
 const L=d.list;
 for(let k=L.length-1;k>=0;k--){
  const x=L[k];
  if(!x||typeof x!=='object'||Array.isArray(x)||!DU_ID.test(String(x.id))||!DU_ID.test(String(x.op))){L.splice(k,1);continue;}
  x.id=String(x.id);x.op=String(x.op);x.by=DU_ID.test(String(x.by))?String(x.by):x.op;x.opName=SAN.txt(x.opName,24,'Ami');
  x.mine=x.mine===true;x.stake=SAN.num(x.stake,0,1e18,0);x.days=DU_DAYS.includes(x.days)?x.days:DU_DAYS[0];
  x.tc=SAN.num(x.tc,0,4e12,0);x.ta=SAN.num(x.ta,0,4e12,0);x.st=SAN.int(x.st,0,3,2);
  x.s0=SAN.num(x.s0,-1,1e12,-1);x.w0=SAN.num(x.w0,0,1e18,0);x.w1=SAN.num(x.w1,0,1e18,0);x.g=SAN.num(x.g,0,1e6,0);x.fin=SAN.num(x.fin,0,4e12,0);
  x.og=SAN.num(x.og,0,1e6,0);x.odd=SAN.num(x.odd,0,60,0);x.ocg=SAN.num(x.ocg,0,1e6,0);
  x.res=SAN.int(x.res,-1,2,0);x.escrow=x.escrow===true;x.paid=x.paid===true;
 }
 if(L.length>DU_KEEP){   /* on garde d'abord les duels non soldés */
  const keep=L.filter(x=>x.escrow&&!x.paid),rest=L.filter(x=>!(x.escrow&&!x.paid));
  L.length=0;L.push(...keep.slice(-DU_KEEP),...rest.slice(-Math.max(0,DU_KEEP-keep.length)));
 }
 d.won=SAN.int(d.won,0,1e6,0);d.lost=SAN.int(d.lost,0,1e6,0);d.net=SAN.num(d.net,-1e18,1e18,0);
}
const duList=()=>(s.v4&&s.v4.du&&Array.isArray(s.v4.du.list))?s.v4.du.list:[];
function duelWorth(){if(x6Legacy)return 0;let t=0;for(const x of duList())if(x.escrow&&!x.paid)t+=x.stake;return t;}
const duActive=x=>x.st===0||(x.st===1&&!x.res);
const duDeadline=x=>x.ta+DU_DEADLINE;
const duFresh=p=>p&&Date.now()-(+p.ts||0)<DU_FRESH;
const duPlayer=id=>typeof mp!=='undefined'&&mp.room?mp.players.find(p=>p&&p.id===id&&p.id!==mp.id):null;
/* jours faits et croissance du moment, pour moi */
const duDone=x=>x.s0<0?0:Math.min(x.days,Math.max(0,(s.t-x.s0)/DAY));
/* fortune mesurée pour un duel : les parts détenues chez l'adversaire (Bourse des amis) comptent à leur prix d'achat, pas à leur cours,
   pour que la croissance de l'adversaire ne gonfle pas la tienne (achat/vente bloqués pendant le duel : multijoueur-coherence.js) */
const duW=x=>{let w=worth();try{const q=typeof bxPos==='function'&&bxPos()[x.op];if(q)w+=-bxVal(q)+(+q.cost||0);}catch(e){}return Math.max(0,w);};
const duGrowth=x=>x.g>0?x.g:(x.w0>0?duW(x)/x.w0:1);
/* ---------- fin de mesure : chaque jour de jeu (aussi pendant le rattrapage) ---------- */
function duelDay(){
 if(x6Legacy||!s.v4||!s.v4.du)return;
 for(const x of duList())if(x.st===1&&!x.res&&x.s0>=0&&!(x.g>0)&&s.t>=x.s0+x.days*DAY){
  x.w1=duW(x);x.g=Math.min(1e6,x.w1/Math.max(1,x.w0));x.fin=Date.now();
 }
}
/* ---------- règlement ---------- */
function duSettle(x,res,why){
 if(x.paid)return;
 x.res=res;if(x.st!==2)x.st=3;x.paid=true;
 const d=s.v4.du,pay=!x.escrow?0:res===1?2*x.stake:res===2?x.stake:0;
 if(pay>0){give(pay);journal('Duel de croissance',pay,'Contre '+x.opName);}
 if(res===1){d.won++;d.net+=x.stake;}else if(res===-1){d.lost++;d.net-=x.stake;}
 const msg=res===1?'Tu remportes le duel contre '+x.opName+' : +'+compact(x.stake)+' !':res===-1?'Duel perdu contre '+x.opName+' ('+compact(x.stake)+').':'Duel contre '+x.opName+' : '+(why||'mise rendue')+'.';
 log('Duel de croissance',msg+(why&&res!==2?' ('+why+')':''),res===-1?'bad':res===1?'good':'info');
 if(typeof session!=='undefined'&&session&&!offlineRunning&&s.notifications!==false){notice(msg,res===1?'good':res===-1?'bad':'info');if(res===1&&typeof sfx!=='undefined')try{sfx.play('win');}catch(e){}}
}
function duRefund(x,why){duSettle(x,2,why);}
/* ---------- synchronisation avec la salle (toutes les 5 s) ---------- */
function duelTick(){
 if(typeof session==='undefined'||!session||!s||!s.v4||!s.v4.du||x6Legacy||offlineRunning)return false;
 const now=Date.now(),L=duList();let ch=false;
 const say=(t,k)=>{if(s.notifications!==false)notice(t,k);};
 if(typeof mp!=='undefined'&&mp.room)for(const p of mpOthers()){
  for(const r of (Array.isArray(p.duel)?p.duel:[])){
   if(!r||r.op!==mp.id||!DU_ID.test(String(r.id)))continue;
   let x=L.find(y=>y.id===r.id&&y.op===p.id);
   if(!x){
    if(r.by===p.id&&r.st===0&&now-(+r.tc||0)<DU_PROP_MS&&DU_DAYS.includes(r.days)&&+r.stake>0){
     L.push({id:r.id,op:p.id,by:p.id,opName:String(p.name||'Joueur').slice(0,24),mine:false,stake:+r.stake,days:r.days,tc:+r.tc,ta:0,st:0,s0:-1,w0:0,w1:0,g:0,fin:0,og:0,odd:0,ocg:0,res:0,escrow:false,paid:false});
     say(String(p.name||'Un ami')+' te défie en duel de croissance : '+compact(+r.stake)+' sur '+r.days+' jours de jeu.','info');ch=true;
    }
    continue;
   }
   if(x.mine&&x.st===0&&r.st===1){x.st=1;x.ta=+r.ta||now;x.s0=s.t;x.w0=Math.max(1,duW(x));say(x.opName+' accepte ton duel : c’est parti pour '+x.days+' jours de jeu !','good');ch=true;}
   else if(x.mine&&x.st===0&&r.st===2){x.st=2;duRefund(x,'défi refusé');ch=true;}
   else if(!x.mine&&x.st===0&&r.st===2){x.st=2;x.res=2;x.paid=true;ch=true;}                       /* annulé avant acceptation */
   else if(!x.mine&&x.st===1&&!x.res&&r.st===2){duRefund(x,'défi annulé par '+x.opName);ch=true;}   /* annulé pendant l'acceptation */
   if(x.st===1){const og=+r.g||0,odd=+r.dd||0,ocg=+r.cg||0;if(og!==x.og||odd!==x.odd||ocg!==x.ocg){x.og=Math.min(1e6,og);x.odd=Math.min(60,odd);x.ocg=Math.min(1e6,ocg);ch=true;}}
  }
 }
 for(const x of L){
  if(x.st===0&&now-x.tc>DU_PROP_MS){if(x.mine)duRefund(x,'défi expiré');else{x.st=2;x.res=2;x.paid=true;}ch=true;continue;}
  if(x.st!==1||x.res)continue;
  const dl=duDeadline(x),mineOk=x.g>0&&x.fin<=dl,theirsOk=x.og>0;
  if(mineOk&&theirsOk){const d=x.g-x.og;duSettle(x,Math.abs(d)<1e-9?2:d>0?1:-1,Math.abs(d)<1e-9?'égalité, mise rendue':'');ch=true;}
  else if(now>dl+DU_GRACE){
   if(mineOk)duSettle(x,1,x.opName+' n’a pas fini à temps');
   else if(theirsOk)duSettle(x,-1,'pas fini à temps');
   else duRefund(x,'personne n’a fini à temps');
   ch=true;
  }
 }
 return ch;
}
setInterval(()=>{
 const ch=duelTick();
 if(typeof session==='undefined'||!session)return;
 if((tab==='duels'||tab==='dashboard')&&!document.hidden){
  if(tab==='duels'&&typeof mp!=='undefined'&&mp.room&&!mp.busy&&Date.now()-(mp.last||0)>20e3)mpSync(false);
  if(ch)render(true);
 }
 if(ch&&typeof mpSync==='function'&&mp.room)mpSync(true);
},5000);
/* ---------- partage ---------- */
{const _st=mpStats;mpStats=function(){
 const o=_st.apply(this,arguments),now=Date.now();
 o.duel=x6Legacy?[]:duList().filter(x=>x.st<2||now-Math.max(x.fin,x.ta,x.tc)<DU_DEADLINE).slice(-6).map(x=>{
  const ok=x.g>0&&(!x.ta||x.fin<=duDeadline(x));
  return {id:x.id,op:x.op,by:x.mine?mp.id:x.op,stake:x.stake,days:x.days,tc:x.tc,ta:x.ta,st:x.st===3?(x.ta>0?1:2):x.st,g:ok?Math.round(x.g*1e6)/1e6:0,
   dd:x.st===1?Math.round(duDone(x)*10)/10:0,cg:x.st===1?Math.round(duGrowth(x)*1e6)/1e6:0};
 });
 return o;
};}
/* ---------- actions ---------- */
let duView=[],duIn=[],duMine=[];
const duSel=(id,list,def)=>{const v=Number((byId(id)||{}).value);return list.includes(v)?v:def;};
Object.assign(actions,{
 duPropose:i=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const p=duView[i];if(!p||!duPlayer(p.id))throw Error('Cet ami n’est plus dans la salle.');
  if(!duFresh(duPlayer(p.id)))throw Error(p.name+' doit être en train de jouer (vu il y a moins de 10 minutes).');
  ensureDu();const L=duList();
  if(L.some(x=>duActive(x)&&x.op===p.id))throw Error('Un duel avec '+p.name+' est déjà en cours.');
  if(L.filter(duActive).length>=DU_MAX)throw Error('Au plus '+DU_MAX+' duels à la fois.');
  const days=duSel('duDays',DU_DAYS,15),pct=duSel('duStake',DU_PCT.map(x=>x*100),5)/100,stake=Math.floor(Math.max(0,worth())*pct);
  if(stake<1000)throw Error('Mise trop faible (au moins 1 000 €).');
  requireCash(stake);
  const id=mp.id.slice(0,6)+Date.now().toString(36);
  L.push({id,op:p.id,by:mp.id,opName:String(p.name).slice(0,24),mine:true,stake,days,tc:Date.now(),ta:0,st:0,s0:-1,w0:0,w1:0,g:0,fin:0,og:0,odd:0,ocg:0,res:0,escrow:true,paid:false});
  journal('Duel de croissance',-stake,'Mise contre '+p.name);
  log('Duel de croissance','Tu défies '+p.name+' : '+compact(stake)+' sur '+days+' jours de jeu.','info');
  if(mp.room)mpSync(true);
 },
 duAccept:i=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const x=duIn[i];if(!x||x.st!==0||x.mine)throw Error('Ce défi n’est plus disponible.');
  if(Date.now()-x.tc>DU_PROP_MS)throw Error('Ce défi a expiré.');
  if(!duFresh(duPlayer(x.op)))throw Error(x.opName+' doit être en train de jouer pour lancer le duel (vu il y a moins de 10 minutes).');
  if(duList().filter(y=>duActive(y)&&y.st===1).length>=DU_MAX)throw Error('Au plus '+DU_MAX+' duels à la fois.');
  requireCash(x.stake);
  x.escrow=true;x.st=1;x.ta=Date.now();x.s0=s.t;x.w0=Math.max(1,duW(x));
  journal('Duel de croissance',-x.stake,'Mise contre '+x.opName);
  log('Duel de croissance','Duel accepté contre '+x.opName+' : '+compact(x.stake)+' sur '+x.days+' jours de jeu.','info');
  if(mp.room)mpSync(true);
 },
 duDecline:i=>{const x=duIn[i];if(!x||x.st!==0)throw Error('Ce défi n’est plus disponible.');x.st=2;x.res=2;x.paid=true;if(mp.room)mpSync(true);},
 duCancel:i=>{const x=duMine[i];if(!x||x.st!==0||!x.mine)throw Error('Ce défi ne peut plus être annulé.');x.st=2;duRefund(x,'défi annulé');if(mp.room)mpSync(true);}
});
/* ---------- page ---------- */
const duPct=g=>{const r=g-1;return '<span class="'+(r>=0?'good':'bad')+'">'+(r>=0?'+':'−')+percent(Math.abs(r))+'</span>';};
const duLeft=ms=>{ms=Math.max(0,ms);const h=Math.floor(ms/3600e3);return h>=24?Math.floor(h/24)+' j '+(h%24)+' h':h+' h '+Math.floor(ms%3600e3/60e3)+' min';};
function duelsPage(){
 const head=heading('Duels de croissance','Défie un ami : même mise pour chacun, et celui dont la fortune progresse le plus (en %) pendant ses jours de jeu empoche tout. La durée se compte en jours de jeu, sur l’horloge de chacun : la vitesse de jeu ne donne aucun avantage.');
 if(x6Legacy)return head+'<section class="card section"><p class="muted">Les duels sont désactivés dans ce mode de jeu.</p></section>';
 ensureDu();const d=s.v4.du,L=duList(),now=Date.now();
 duIn=L.filter(x=>!x.mine&&x.st===0);duMine=L.filter(x=>x.mine&&x.st===0);
 let h=head+'<div class="tiles">'+tile('Duels gagnés',String(d.won),d.won?'good':'')+tile('Duels perdus',String(d.lost))+tile('Bilan',(d.net>=0?'+':'−')+compact(Math.abs(d.net)),d.net>0?'good':d.net<0?'bad':'')+tile('Mises en jeu',compact(duelWorth()))+'</div>';
 /* défis reçus */
 if(duIn.length)h+='<section class="card section du-in"><h2>Défis reçus</h2><div class="table"><table><thead><tr><th>De</th><th>Mise</th><th>Durée</th><th>Expire dans</th><th></th></tr></thead><tbody>'
  +duIn.map((x,k)=>'<tr><td><strong>'+esc(x.opName)+'</strong></td><td>'+compact(x.stake)+'</td><td>'+x.days+' jours de jeu</td><td>'+duLeft(x.tc+DU_PROP_MS-now)+'</td><td><div class="actions">'
   +button('Accepter','duAccept',k,0,x.stake>s.cash,'primary')+button('Refuser','duDecline',k)+'</div></td></tr>').join('')+'</tbody></table></div>'
  +'<p class="muted">L’auteur du défi doit être en train de jouer pour que le duel commence.</p></section>';
 /* en cours */
 const run=L.filter(x=>x.st===1&&!x.res);
 h+='<section class="card section"><h2>Duels en cours</h2>';
 if(!run.length&&!duMine.length)h+='<p class="muted">Aucun duel en cours.</p>';
 run.forEach(x=>{
  const me=duDone(x),mg=duGrowth(x),og=x.og>0?x.og:(x.ocg||1),odd=x.og>0?x.days:x.odd;
  const bar=(v,cls)=>'<span class="du-bar"><i class="'+cls+'" style="width:'+Math.round(v/x.days*100)+'%"></i></span>';
  h+='<div class="du-run"><div class="row"><strong>Contre '+esc(x.opName)+' · '+compact(2*x.stake)+' en jeu</strong><small class="muted">échéance dans '+duLeft(duDeadline(x)-now)+'</small></div>'
   +'<div class="du-side"><span>Toi</span>'+bar(me,'me')+'<small>'+fmtFr(me,1)+' / '+x.days+' j</small><b>'+duPct(mg)+'</b>'+(x.g>0?' <span class="pill">fini</span>':'')+'</div>'
   +'<div class="du-side"><span>'+esc(x.opName)+'</span>'+bar(odd,'op')+'<small>'+fmtFr(odd,1)+' / '+x.days+' j</small><b>'+duPct(og)+'</b>'+(x.og>0?' <span class="pill">fini</span>':'')+'</div></div>';
 });
 if(duMine.length)h+='<div class="table"><table><thead><tr><th>Défi envoyé à</th><th>Mise</th><th>Durée</th><th>Expire dans</th><th></th></tr></thead><tbody>'
  +duMine.map((x,k)=>'<tr><td>'+esc(x.opName)+' <span class="pill">en attente</span></td><td>'+compact(x.stake)+'</td><td>'+x.days+' jours</td><td>'+duLeft(x.tc+DU_PROP_MS-now)+'</td><td><div class="actions">'+button('Annuler','duCancel',k)+'</div></td></tr>').join('')+'</tbody></table></div>';
 h+='<p class="muted">Chacun a 3 jours réels après l’acceptation pour jouer ses jours de jeu ; qui n’a pas fini à temps perd par forfait.</p></section>';
 /* lancer un défi */
 h+='<section class="card section"><h2>Lancer un défi</h2>';
 if(typeof mp==='undefined'||!mp.room){duView=[];h+='<p class="muted">Rejoins une salle d’amis pour lancer des duels.</p><div class="actions">'+jump('Salle d’amis','friends',true)+'</div></section>';}
 else{
  duView=mpOthers().filter(p=>+p.worth>0).sort((a,b)=>b.worth-a.worth);
  const opt=(id,vals,lab,def)=>'<label class="du-sel">'+lab+' <select id="'+id+'">'+vals.map(v=>'<option value="'+v[0]+'"'+(v[0]===def?' selected':'')+'>'+v[1]+'</option>').join('')+'</select></label>';
  const w=Math.max(0,worth());
  h+='<div class="form-row">'+opt('duDays',DU_DAYS.map(v=>[v,v+' jours de jeu']),'Durée',15)+opt('duStake',DU_PCT.map(v=>[v*100,percent(v)+' de ta fortune ('+compact(Math.floor(w*v))+')']),'Mise',5)+'</div>';
  if(!duView.length)h+='<p class="muted">Personne d’autre dans la salle '+esc(mp.room)+' pour l’instant.</p>';
  else h+='<div class="table"><table><thead><tr><th>Ami</th><th>Fortune</th><th>Statut</th><th></th></tr></thead><tbody>'
   +duView.map((p,k)=>{const f=duFresh(p),busy=L.some(x=>duActive(x)&&x.op===p.id);
    return '<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+compact(p.worth)+'</td><td>'+(busy?'<span class="pill">duel en cours</span>':f?'<span class="good">en ligne</span>':'<span class="muted">absent</span>')+'</td><td><div class="actions">'+button('Défier','duPropose',k,0,!f||busy,'primary')+'</div></td></tr>';}).join('')+'</tbody></table></div>';
  h+='<p class="muted">L’ami doit être en train de jouer pour recevoir le défi ; il a 24 h pour l’accepter. Ta mise est bloquée (elle compte toujours dans ta fortune) et rendue en cas de refus, d’égalité ou d’expiration.</p></section>';
 }
 /* historique */
 const done=L.filter(x=>x.st===3&&x.escrow).slice(-8).reverse();
 if(done.length)h+='<section class="card section"><h2>Historique</h2><div class="table"><table data-plain><thead><tr><th>Contre</th><th>Toi</th><th>Lui / elle</th><th>Résultat</th></tr></thead><tbody>'
  +done.map(x=>'<tr><td>'+esc(x.opName)+'</td><td>'+(x.g>0?duPct(x.g):'—')+'</td><td>'+(x.og>0?duPct(x.og):'—')+'</td><td>'+(x.res===1?'<span class="good">Gagné +'+compact(x.stake)+'</span>':x.res===-1?'<span class="bad">Perdu −'+compact(x.stake)+'</span>':'Mise rendue')+'</td></tr>').join('')+'</tbody></table></div></section>';
 return h;
}
/* carte du tableau de bord : défi reçu ou duel en cours */
function duelCard(){
 if(x6Legacy||!s.v4||!s.v4.du)return '';
 const L=duList(),inc=L.filter(x=>!x.mine&&x.st===0&&Date.now()-x.tc<DU_PROP_MS),run=L.filter(x=>x.st===1&&!x.res);
 if(!inc.length&&!run.length)return '';
 const lines=inc.map(x=>'<li><strong>'+esc(x.opName)+'</strong> te défie : '+compact(x.stake)+' sur '+x.days+' jours</li>')
  .concat(run.map(x=>'<li>Contre <strong>'+esc(x.opName)+'</strong> : toi '+duPct(duGrowth(x))+' · '+esc(x.opName)+' '+duPct(x.og>0?x.og:(x.ocg||1))+' <small class="muted">('+fmtFr(duDone(x),1)+' / '+x.days+' j)</small></li>'));
 return '<section class="card du-card"><div class="row"><h3>Duels de croissance</h3></div><ul>'+lines.join('')+'</ul><div class="actions">'+jump(inc.length?'Voir le défi':'Voir les duels','duels',!!inc.length)+'</div></section>';
}
pages.duels=duelsPage;tabs.push(['duels','Duels','⚔']);
{const hub=HUBS.find(h=>h[0]==='friends');if(hub)hub[3].push(['duels','Duels de croissance']);}
if(typeof TAB_ICON!=='undefined')TAB_ICON.duels='rivalry';
onEnsure(ensureDu);onDay(duelDay);onWorth(duelWorth);
