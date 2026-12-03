/* ===== Bourse des amis : investir dans l'empire des joueurs de ta salle =====
   - Une part = un millionième de l'empire d'un ami : prix = sa fortune / 1 000 000 (BX_SHARES). Le prix suit la fortune envoyée par l'ami
     (multijoueur.js, ≈ 1 fois par minute) ; entre deux nouvelles, il reste au dernier prix connu.
   - Achat : par tranches de 1, 5 ou 10 % de ta fortune ; au plus 20 % de ta fortune sur un même ami (BX_MAX_WORTH) et 10 % de son empire (BX_MAX_OWN).
   - Vente : à tout moment, frais de 2 % (BX_FEE). Ami sans nouvelles depuis 7 jours (réels) : position gelée (vente seule, pas de dividende).
   - Dividende : 0,05 % de la valeur de la position par jour de jeu (BX_DIV), si l'ami est actif.
   - Social : la liste de tes positions (id de l'ami, part de son empire) est envoyée à la salle (champ inv) ; chacun voit ses investisseurs
     et gagne +1 % de chiffre d'affaires par investisseur actif, au plus +5 % (facteur bxBoost() dans businessFinance, mis en cache).
   - Encarts : « Tes parts de Léa ont pris +20 % », « Karim a investi dans ton empire » (première observation silencieuse).
   - Trophée « Business angel » : un ami dans lequel tu as investi a vu son prix multiplié par 10 depuis ton premier achat.
   État : s.v4.bx = {pos:{id:{name,sh,cost,px,ts,first,ref,div,hist:[[ms,px]]}}, div}, assaini par ensureBx. Aucun rng().
   Inactif en x6Legacy (aucune position possible, bxWorth() = 0, bxBoost() = 1, pas de dividende). */
const BX_SHARES=1e6, BX_FEE=.02, BX_DIV=.0005, BX_MAX_WORTH=.2, BX_MAX_OWN=.1, BX_STALE=7*864e5, BX_MAX_POS=12, BX_HIST=40;
const BX_ID=/^[A-Za-z0-9_-]{1,36}$/;
function ensureBx(){
 /* sur place (objets conservés) : worth() rappelle ensureV4, y compris au milieu d'une action */
 const b=s.v4.bx&&typeof s.v4.bx==='object'?s.v4.bx:(s.v4.bx={});
 if(!b.pos||typeof b.pos!=='object'||Array.isArray(b.pos))b.pos={};
 const P=b.pos;let n=0;
 Object.keys(P).forEach(k=>{
  const p=P[k];
  if(!BX_ID.test(k)||!p||typeof p!=='object'||Array.isArray(p)||n>=BX_MAX_POS){delete P[k];return;}
  const sh=SAN.num(p.sh,0,BX_SHARES*BX_MAX_OWN,0);if(!(sh>0)){delete P[k];return;}
  const px=SAN.num(p.px,0,1e12,0);
  p.name=SAN.txt(p.name,24,'Ami');p.sh=sh;p.cost=SAN.num(p.cost,0,1e18,0);p.px=px;p.ts=SAN.num(p.ts,0,4e12,0);
  p.first=SAN.num(p.first,0,1e12,px);p.ref=SAN.num(p.ref,0,1e12,px);p.div=SAN.num(p.div,0,1e18,0);
  p.hist=(Array.isArray(p.hist)?p.hist:[]).filter(h=>Array.isArray(h)&&h.length===2).slice(-BX_HIST).map(h=>[SAN.num(h[0],0,4e12,0),SAN.num(h[1],0,1e12,0)]);
  n++;
 });
 b.div=SAN.num(b.div,0,1e18,0);
}
const bxPos=()=>(s.v4&&s.v4.bx&&s.v4.bx.pos)||{};
const bxVal=p=>p.sh*p.px;
function bxWorth(){if(x6Legacy)return 0;let t=0;const P=bxPos();for(const k in P)t+=bxVal(P[k]);return t;}
const bxPlayer=id=>typeof mp!=='undefined'&&mp.room?mp.players.find(p=>p&&p.id===id&&p.id!==mp.id):null;
const bxPrice=p=>Math.max(0,+p.worth||0)/BX_SHARES;
/* ami actif : vu par le serveur il y a moins de 7 jours */
const bxActive=(id,P)=>{const pl=bxPlayer(id),ts=pl?+pl.ts||0:(P?P.ts:0);return ts>0&&Date.now()-ts<BX_STALE;};
/* ---------- investisseurs (champ inv des autres joueurs) ---------- */
let bxBoostVal=1,bxInvSeen=null;
function bxInvestors(){
 if(typeof mp==='undefined'||!mp.room)return [];
 return mpOthers().filter(p=>Array.isArray(p.inv)&&Date.now()-(+p.ts||0)<BX_STALE).map(p=>{
  const e=p.inv.find(x=>x&&x.id===mp.id);return e&&+e.pct>0?{id:p.id,name:String(p.name||'Joueur'),pct:Math.min(BX_MAX_OWN,+e.pct)}:null;}).filter(Boolean);
}
function bxBoost(){return x6Legacy?1:bxBoostVal;}
/* ---------- mise à jour des prix (toutes les 5 s, sans réseau) ---------- */
function bxRefresh(){
 if(!s||!s.v4||!s.v4.bx||x6Legacy)return false;
 let changed=false;const P=bxPos(),now=Date.now();
 for(const id in P){
  const pl=bxPlayer(id),q=P[id];if(!pl)continue;
  const ts=+pl.ts||now,px=bxPrice(pl);
  if(ts<=q.ts&&px===q.px)continue;
  q.px=px;q.ts=ts;q.name=String(pl.name||q.name).slice(0,24);changed=true;
  const h=q.hist,l=h[h.length-1];
  if(l&&now-l[0]<5*60e3)l[1]=px;else{h.push([now,px]);if(h.length>BX_HIST)h.splice(0,h.length-BX_HIST);}
  if(q.ref>0&&px>=q.ref*1.2){
   if(typeof session!=='undefined'&&session&&!offlineRunning&&s.notifications!==false)notice('Tes parts de '+q.name+' ont pris +'+Math.round((px/q.ref-1)*100)+' % !','good');
   q.ref=px;
  }else if(q.ref>0&&px<q.ref*.8)q.ref=px;   /* repère abaissé : le prochain encart part du nouveau niveau */
 }
 /* investisseurs : bonus mis en cache + encart à l'arrivée d'un nouvel investisseur */
 const inv=bxInvestors(),n=inv.length;bxBoostVal=1+Math.min(.05,.01*n);
 const ids=inv.map(x=>x.id);
 if(bxInvSeen&&typeof session!=='undefined'&&session&&!offlineRunning&&s.notifications!==false)
  inv.filter(x=>!bxInvSeen.includes(x.id)).forEach(x=>notice(x.name+' a investi dans ton empire ('+percent(x.pct)+').','good'));
 if(typeof mp!=='undefined'&&mp.room&&mp.last)bxInvSeen=ids;
 return changed;
}
setInterval(()=>{
 if(typeof session==='undefined'||!session||!s)return;
 const ch=bxRefresh();
 if(tab==='bourse'&&!document.hidden){
  if(typeof mp!=='undefined'&&mp.room&&!mp.busy&&Date.now()-(mp.last||0)>20e3)mpSync(false);
  if(ch)render(true);
 }
},5000);
/* ---------- partage : positions envoyées à la salle ---------- */
{const _st=mpStats;mpStats=function(){
 const o=_st.apply(this,arguments),P=bxPos();
 o.inv=x6Legacy?[]:Object.keys(P).slice(0,BX_MAX_POS).map(id=>({id,pct:Math.round(P[id].sh/BX_SHARES*1e5)/1e5}));
 return o;
};}
/* ---------- dividendes (chaque jour de jeu) ---------- */
function bxDay(){
 if(x6Legacy||!s.v4||!s.v4.bx)return;
 const P=bxPos();let t=0;
 for(const id in P){const q=P[id];if(!bxActive(id,q))continue;const d=Math.round(bxVal(q)*BX_DIV);if(d>0){q.div+=d;t+=d;}}
 if(t>0){give(t);s.v4.bx.div+=t;}
}
/* ---------- actions ---------- */
let bxView=[],bxHeld=[];   /* instantanés du dernier rendu : les boutons désignent un ami par son rang dans ces listes */
function bxCap(pl){
 const w=Math.max(0,worth()),q=bxPos()[pl.id],px=bxPrice(pl),held=q?q.sh:0;
 const byWorth=Math.max(0,w*BX_MAX_WORTH-held*px),byOwn=Math.max(0,(BX_SHARES*BX_MAX_OWN-held)*px);
 return Math.min(byWorth,byOwn,Math.max(0,s.cash));
}
Object.assign(actions,{
 bxBuy:(i,j)=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const pl=bxView[i];if(!pl||!bxPlayer(pl.id))throw Error('Cet ami n’est plus dans la salle.');
  if(!bxActive(pl.id))throw Error(pl.name+' n’a pas joué depuis 7 jours : investissement impossible.');
  const px=bxPrice(pl);if(!(px>0))throw Error('Fortune de '+pl.name+' inconnue.');
  ensureBx();const P=bxPos();
  if(!P[pl.id]&&Object.keys(P).length>=BX_MAX_POS)throw Error('Au plus '+BX_MAX_POS+' amis en portefeuille.');
  const want=Math.max(0,worth())*([.01,.05,.1][j]||.01),amt=Math.floor(Math.min(want,bxCap(pl)));
  if(amt<1)throw Error('Plafond atteint : au plus '+percent(BX_MAX_WORTH)+' de ta fortune et '+percent(BX_MAX_OWN)+' de l’empire de '+pl.name+'.');
  requireCash(amt);
  const q=P[pl.id]||(P[pl.id]={name:String(pl.name).slice(0,24),sh:0,cost:0,px,ts:+pl.ts||Date.now(),first:px,ref:px,div:0,hist:[[Date.now(),px]]});
  q.sh+=amt/px;q.cost+=amt;q.px=px;
  journal('Bourse des amis',-amt,'Parts de '+q.name);
  log('Bourse des amis','Tu investis '+compact(amt)+' dans l’empire de '+q.name+' ('+percent(q.sh/BX_SHARES)+' de son empire).','good');
  if(typeof mpSync==='function'&&mp.room)mpSync(true);
 },
 bxSell:(i,j)=>{
  ensureBx();const id=bxHeld[i],P=bxPos(),q=id&&P[id];if(!q)throw Error('Position introuvable.');
  const part=j===1?1:.5,sh=q.sh*part,gross=sh*q.px,net=Math.floor(gross*(1-BX_FEE));
  if(net>0){give(net);journal('Bourse des amis',net,'Vente de parts de '+q.name);}
  log('Bourse des amis','Tu vends '+(part===1?'toutes tes':'la moitié de tes')+' parts de '+q.name+' : '+compact(net)+' (frais '+compact(gross-net)+').',net>=q.cost*part?'good':'info');
  q.cost*=1-part;q.sh-=sh;if(part===1||q.sh*q.px<1)delete P[id];
  if(typeof mpSync==='function'&&mp.room)mpSync(true);
 }
});
/* ---------- page ---------- */
function bxSpark(h){
 if(!h||h.length<2)return '<span class="muted">—</span>';
 const W=110,H=28,v=h.map(x=>x[1]),lo=Math.min(...v),hi=Math.max(...v),r=hi-lo||1;
 const pts=v.map((y,k)=>[k/(v.length-1)*W,H-2-(y-lo)/r*(H-4)]);
 return '<svg class="bx-spark '+(v[v.length-1]>=v[0]?'up':'down')+'" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><path d="'+chPath(pts)+'"/></svg>';
}
function bxPct(a,b){if(!(b>0))return '—';const r=a/b-1;return '<span class="'+(r>=0?'good':'bad')+'">'+(r>=0?'+':'−')+percent(Math.abs(r))+'</span>';}
function boursePage(){
 const head=heading('Bourse des amis','Investis dans l’empire des joueurs de ta salle : la valeur de tes parts suit leur fortune, tu touches un dividende chaque jour, et chacun de tes investisseurs te rapporte +1 % de chiffre d’affaires.');
 if(x6Legacy)return head+'<section class="card section"><p class="muted">La Bourse des amis est désactivée dans ce mode de jeu.</p></section>';
 ensureBx();const P=bxPos();bxHeld=Object.keys(P);
 const tot=bxWorth(),cost=sum(bxHeld,id=>P[id].cost),inv=bxInvestors();
 let h=head+'<div class="tiles">'+tile('Portefeuille',compact(tot))+tile('Plus-value',cost>0?bxPct(tot,cost):'—')+tile('Dividendes reçus',compact(s.v4.bx.div))
  +tile('Tes investisseurs',inv.length+(inv.length?' · +'+percent(bxBoost()-1)+' de CA':''),inv.length?'good':'')+'</div>';
 /* positions */
 h+='<section class="card section"><h2>Mes positions</h2>';
 if(!bxHeld.length)h+='<p class="muted">Aucune position pour l’instant.</p>';
 else h+='<div class="table"><table class="bx-table"><thead><tr><th>Ami</th><th>Part de son empire</th><th>Valeur</th><th>Plus-value</th><th>Dividendes</th><th>Cours</th><th>Vendre</th></tr></thead><tbody>'
  +bxHeld.map((id,k)=>{const q=P[id],act=bxActive(id,q);
   return '<tr><td><strong>'+esc(q.name)+'</strong>'+(act?'':' <span class="pill bad">gelée</span>')+'</td><td>'+percent(q.sh/BX_SHARES)+'</td><td>'+compact(bxVal(q))+'</td><td>'+bxPct(bxVal(q),q.cost)+'</td><td>'+compact(q.div)+'</td><td>'+bxSpark(q.hist)+'</td>'
    +'<td><div class="actions">'+button('Moitié','bxSell',k,0)+button('Tout','bxSell',k,1)+'</div></td></tr>';}).join('')+'</tbody></table></div>';
 h+='<p class="muted">Vente au dernier cours connu, frais de '+percent(BX_FEE)+'. Une position est gelée quand l’ami n’a pas joué depuis 7 jours : plus de dividende, vente seule.</p></section>';
 /* investir */
 h+='<section class="card section"><h2>Investir</h2>';
 if(typeof mp==='undefined'||!mp.room){bxView=[];h+='<p class="muted">Rejoins une salle d’amis pour investir dans leurs empires.</p><div class="actions">'+jump('Salle d’amis','friends',true)+'</div></section>';}
 else{
  bxView=mpOthers().filter(p=>+p.worth>0).sort((a,b)=>b.worth-a.worth);
  if(!bxView.length)h+='<p class="muted">Personne d’autre dans la salle '+esc(mp.room)+' pour l’instant.</p>';
  else h+='<div class="table"><table class="bx-table"><thead><tr><th>Ami</th><th>Fortune</th><th>Prix d’une part</th><th>Tu détiens</th><th>Investir (de ta fortune)</th></tr></thead><tbody>'
   +bxView.map((p,k)=>{const act=bxActive(p.id),cap=bxCap(p),q=P[p.id],no=!act||cap<1;
    return '<tr><td><strong>'+esc(p.name)+'</strong>'+(act?'':' <span class="pill">inactif</span>')+'</td><td>'+compact(p.worth)+'</td><td>'+money(bxPrice(p))+'</td><td>'+(q?percent(q.sh/BX_SHARES):'—')+'</td>'
     +'<td><div class="actions">'+button('1 %','bxBuy',k,0,no)+button('5 %','bxBuy',k,1,no)+button('10 %','bxBuy',k,2,no)+'</div></td></tr>';}).join('')+'</tbody></table></div>';
  h+='<p class="muted">Une part vaut un millionième de l’empire de l’ami. Au plus '+percent(BX_MAX_WORTH)+' de ta fortune sur un même ami et '+percent(BX_MAX_OWN)+' de son empire. Dividende : '+percent(BX_DIV)+' de la valeur par jour de jeu.</p></section>';
 }
 /* investisseurs */
 h+='<section class="card section"><h2>Mes investisseurs</h2>'
  +(inv.length?'<ul class="bx-inv">'+inv.map(x=>'<li><strong>'+esc(x.name)+'</strong> détient '+percent(x.pct)+' de ton empire</li>').join('')+'</ul>'
   :'<p class="muted">Personne n’a encore investi dans ton empire.</p>')
  +'<p class="muted">Chaque investisseur actif te donne +1 % de chiffre d’affaires (au plus +5 %).</p></section>';
 return h;
}
pages.bourse=boursePage;tabs.push(['bourse','Bourse des amis','◆']);
{const hub=HUBS.find(h=>h[0]==='friends');if(hub)hub[3].push(['bourse','Bourse des amis']);}
onEnsure(ensureBx);onDay(bxDay);onWorth(bxWorth);
/* trophée « Business angel » : prix d'un ami ×10 depuis ton premier achat */
function bxAngel(){const P=bxPos();return !x6Legacy&&Object.keys(P).some(id=>P[id].first>0&&P[id].px>=P[id].first*10);}
if(typeof TAB_ICON!=='undefined')TAB_ICON.bourse='coin';
