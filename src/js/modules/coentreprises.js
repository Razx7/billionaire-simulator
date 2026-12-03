/* ===== Coentreprises entre amis de la salle =====
   Deux joueurs fondent une société commune : nom, secteur, même apport de départ (1, 5 ou 10 % de la fortune de l'auteur).
   - Revenu : chaque jour de jeu, chacun touche apport × JV_RATE × (0,5 + 0,5 × synergie) × (1 si l'associé a joué depuis moins de 24 h, sinon 0,5).
     Synergie = petit apport / grand apport (des apports équilibrés rapportent le plus). Calculé par chacun sur sa propre horloge (onDay(jvDay),
     aussi au rattrapage), à partir de l'apport de l'associé tel qu'il le publie.
   - Renforcer : ajouter 1 ou 5 % de sa fortune, au plus 25 % de sa fortune dans une même coentreprise (JV_MAX_SHARE).
   - Quitter : tu récupères 90 % de ton apport ; ton associé récupère 100 % du sien (il voit la dissolution).
   - Proposition valable 24 h ; auteur et associé actifs (vus il y a moins de 10 min) pour proposer et accepter ; au plus 2 coentreprises.
   - Partage : champ jv de mpStats (id, op, by, name, sector, cap, st, tc, ta) ; le serveur l'assainit.
   - Apports bloqués comptés dans la fortune (onWorth(jvWorth)) ; revenus versés en liquidités.
   État : s.v4.jv = {list:[…], earned} assaini sur place par ensureJv. Aucun rng() ; neutre en x6Legacy. Trophée « Associés prospères ». */
const JV_RATE=.003, JV_PCT=[.01,.05,.1], JV_ADD=[.01,.05], JV_MAX_SHARE=.25, JV_MAX=2, JV_PROP_MS=24*3600e3, JV_FRESH=10*60e3, JV_ACTIVE=24*3600e3, JV_LEAVE=.9, JV_MIN=10000, JV_KEEP=8;
const JV_SECT=[['Technologie','#6aa8ff'],['Immobilier','#e3b35a'],['Industrie','#9aa7b4'],['Finance','#5fd0a0'],['Médias','#d07ad0'],['Énergie','#f08a4b']];
const JV_ID=/^[A-Za-z0-9_-]{1,36}$/;
const jvNm=v=>SAN.txt(v,24,'').replace(/\s+/g,' ').trim()||'Coentreprise';   /* « & » < > " ' sont retirés : espaces resserrés */
function ensureJv(){
 const v=s.v4.jv&&typeof s.v4.jv==='object'&&!Array.isArray(s.v4.jv)?s.v4.jv:(s.v4.jv={});
 if(!Array.isArray(v.list))v.list=[];
 const L=v.list;
 for(let k=L.length-1;k>=0;k--){
  const x=L[k];
  if(!x||typeof x!=='object'||Array.isArray(x)||!JV_ID.test(String(x.id))||!JV_ID.test(String(x.op))){L.splice(k,1);continue;}
  x.id=String(x.id);x.op=String(x.op);x.opName=SAN.txt(x.opName,24,'Ami');x.mine=x.mine===true;
  x.name=jvNm(x.name);x.sector=SAN.int(x.sector,0,JV_SECT.length-1,0);
  x.cap=SAN.num(x.cap,0,1e18,0);x.ocap=SAN.num(x.ocap,0,1e18,0);x.st=SAN.int(x.st,0,3,2);
  x.tc=SAN.num(x.tc,0,4e12,0);x.ta=SAN.num(x.ta,0,4e12,0);x.ots=SAN.num(x.ots,0,4e12,0);
  x.earned=SAN.num(x.earned,0,1e18,0);x.locked=x.locked===true;
 }
 if(L.length>JV_KEEP){const keep=L.filter(x=>x.locked),rest=L.filter(x=>!x.locked);L.length=0;L.push(...keep.slice(-JV_KEEP),...rest.slice(-Math.max(0,JV_KEEP-keep.length)));}
 v.earned=SAN.num(v.earned,0,1e18,0);
}
const jvList=()=>(s.v4&&s.v4.jv&&Array.isArray(s.v4.jv.list))?s.v4.jv.list:[];
function jvWorth(){if(x6Legacy)return 0;let t=0;for(const x of jvList())if(x.locked)t+=x.cap;return t;}
const jvOpen=x=>x.st===0||x.st===1;
const jvPlayer=id=>typeof mp!=='undefined'&&mp.room?mp.players.find(p=>p&&p.id===id&&p.id!==mp.id):null;
const jvFresh=p=>p&&Date.now()-(+p.ts||0)<JV_FRESH;
const jvSyn=x=>x.cap>0&&x.ocap>0?Math.min(x.cap,x.ocap)/Math.max(x.cap,x.ocap):0;
const jvPartnerActive=x=>{const p=jvPlayer(x.op),ts=p?+p.ts||0:x.ots;return ts>0&&Date.now()-ts<JV_ACTIVE;};
/* revenu d'un jour de jeu pour moi */
const jvDaily=x=>x.st===1&&x.locked&&x.ocap>0?Math.round(x.cap*JV_RATE*(.5+.5*jvSyn(x))*(jvPartnerActive(x)?1:.5)):0;
function jvDay(){
 if(x6Legacy||!s.v4||!s.v4.jv)return;
 let t=0;for(const x of jvList()){const d=jvDaily(x);if(d>0){x.earned+=d;t+=d;}}
 if(t>0){give(t);s.v4.jv.earned+=t;}
}
function jvRelease(x,part,why,tone){
 if(!x.locked)return;
 const back=Math.floor(x.cap*part);x.locked=false;
 if(back>0){give(back);journal('Coentreprise',back,'Apport récupéré : '+x.name);}
 log('Coentreprise',x.name+' : '+why+' — '+compact(back)+' récupérés.',tone||'info');
 if(typeof session!=='undefined'&&session&&!offlineRunning&&s.notifications!==false)notice(x.name+' : '+why+'.',tone||'info');
}
/* ---------- synchronisation (toutes les 5 s) ---------- */
function jvTick(){
 if(typeof session==='undefined'||!session||!s||!s.v4||!s.v4.jv||x6Legacy||offlineRunning)return false;
 const now=Date.now(),L=jvList();let ch=false;
 const say=(t,k)=>{if(s.notifications!==false)notice(t,k);};
 if(typeof mp!=='undefined'&&mp.room)for(const p of mpOthers()){
  for(const r of (Array.isArray(p.jv)?p.jv:[])){
   if(!r||r.op!==mp.id||!JV_ID.test(String(r.id)))continue;
   let x=L.find(y=>y.id===r.id&&y.op===p.id);
   if(!x){
    if(r.by===p.id&&r.st===0&&now-(+r.tc||0)<JV_PROP_MS&&+r.cap>0){
     L.push({id:r.id,op:p.id,opName:String(p.name||'Joueur').slice(0,24),mine:false,name:jvNm(r.name),sector:SAN.int(r.sector,0,JV_SECT.length-1,0),
      cap:0,ocap:+r.cap,st:0,tc:+r.tc,ta:0,ots:+p.ts||now,earned:0,locked:false});
     say(String(p.name||'Un ami')+' te propose une coentreprise : « '+jvNm(r.name)+' », apport de '+compact(+r.cap)+' chacun.','info');ch=true;
    }
    continue;
   }
   x.ots=Math.max(x.ots,+p.ts||0);
   if(x.mine&&x.st===0&&r.st===1){x.st=1;x.ta=+r.ta||now;x.ocap=+r.cap||0;say(x.opName+' rejoint ta coentreprise « '+x.name+' » !','good');ch=true;}
   else if(x.mine&&x.st===0&&r.st===2){x.st=2;jvRelease(x,1,'proposition refusée par '+x.opName);ch=true;}
   else if(!x.mine&&x.st===0&&r.st===2){x.st=2;ch=true;}
   else if(x.st===1&&r.st===2){x.st=3;jvRelease(x,1,x.opName+' a quitté la coentreprise, ton apport t’est rendu');ch=true;}
   else if(x.st===1&&r.st===1&&+r.cap>0&&+r.cap!==x.ocap){x.ocap=+r.cap;ch=true;}
  }
 }
 for(const x of L)if(x.st===0&&now-x.tc>JV_PROP_MS){x.st=2;if(x.mine)jvRelease(x,1,'proposition expirée');ch=true;}
 return ch;
}
setInterval(()=>{
 const ch=jvTick();
 if(typeof session==='undefined'||!session)return;
 if((tab==='jv'||tab==='dashboard')&&!document.hidden){
  if(tab==='jv'&&typeof mp!=='undefined'&&mp.room&&!mp.busy&&Date.now()-(mp.last||0)>20e3)mpSync(false);
  if(ch)render(true);
 }
 if(ch&&typeof mpSync==='function'&&mp.room)mpSync(true);
},5000);
/* ---------- partage ---------- */
{const _st=mpStats;mpStats=function(){
 const o=_st.apply(this,arguments),now=Date.now();
 o.jv=x6Legacy?[]:jvList().filter(x=>jvOpen(x)||now-Math.max(x.ta,x.tc)<3*864e5).slice(-4).map(x=>({id:x.id,op:x.op,by:x.mine?mp.id:x.op,name:x.name,sector:x.sector,
  cap:x.mine||x.st>=1?x.cap:0,st:x.st===3?2:x.st,tc:x.tc,ta:x.ta}));
 return o;
};}
/* ---------- actions ---------- */
let jvView=[],jvIn=[],jvRun=[],jvOut=[];
const jvSel=(id,list,def)=>{const v=Number((byId(id)||{}).value);return list.includes(v)?v:def;};
Object.assign(actions,{
 jvPropose:i=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const p=jvView[i];if(!p||!jvPlayer(p.id))throw Error('Cet ami n’est plus dans la salle.');
  if(!jvFresh(jvPlayer(p.id)))throw Error(p.name+' doit être en train de jouer (vu il y a moins de 10 minutes).');
  ensureJv();const L=jvList();
  if(L.some(x=>jvOpen(x)&&x.op===p.id))throw Error('Tu as déjà une coentreprise avec '+p.name+'.');
  if(L.filter(jvOpen).length>=JV_MAX)throw Error('Au plus '+JV_MAX+' coentreprises à la fois.');
  const name=jvNm(aiClean((byId('jvName')||{}).value||'',24)||'Coentreprise '+p.name);
  const sector=jvSel('jvSector',JV_SECT.map((_,k)=>k),0),pct=jvSel('jvCap',JV_PCT.map(x=>x*100),5)/100,cap=Math.floor(Math.max(0,worth())*pct);
  if(cap<JV_MIN)throw Error('Apport trop faible (au moins '+compact(JV_MIN)+').');
  requireCash(cap);
  L.push({id:mp.id.slice(0,6)+'j'+Date.now().toString(36),op:p.id,opName:String(p.name).slice(0,24),mine:true,name,sector,cap,ocap:0,st:0,tc:Date.now(),ta:0,ots:+jvPlayer(p.id).ts||0,earned:0,locked:true});
  journal('Coentreprise',-cap,'Apport : '+name);
  log('Coentreprise','Tu proposes à '+p.name+' de fonder « '+name+' » ('+JV_SECT[sector][0]+'), apport de '+compact(cap)+' chacun.','info');
  if(mp.room)mpSync(true);
 },
 jvAccept:i=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const x=jvIn[i];if(!x||x.st!==0||x.mine)throw Error('Cette proposition n’est plus disponible.');
  if(Date.now()-x.tc>JV_PROP_MS)throw Error('Cette proposition a expiré.');
  if(!jvFresh(jvPlayer(x.op)))throw Error(x.opName+' doit être en train de jouer (vu il y a moins de 10 minutes).');
  if(jvList().filter(y=>y.st===1).length>=JV_MAX)throw Error('Au plus '+JV_MAX+' coentreprises à la fois.');
  requireCash(x.ocap);
  x.cap=x.ocap;x.locked=true;x.st=1;x.ta=Date.now();
  journal('Coentreprise',-x.cap,'Apport : '+x.name);
  log('Coentreprise','Tu rejoins « '+x.name+' » avec '+x.opName+' : apport de '+compact(x.cap)+'.','good');
  if(mp.room)mpSync(true);
 },
 jvDecline:i=>{const x=jvIn[i];if(!x||x.st!==0)throw Error('Cette proposition n’est plus disponible.');x.st=2;if(mp.room)mpSync(true);},
 jvCancel:i=>{const x=jvOut[i];if(!x||x.st!==0||!x.mine)throw Error('Cette proposition ne peut plus être annulée.');x.st=2;jvRelease(x,1,'proposition annulée');if(mp.room)mpSync(true);},
 jvAdd:(i,j)=>{
  if(x6Legacy)throw Error('Indisponible dans ce mode.');
  const x=jvRun[i];if(!x||x.st!==1)throw Error('Coentreprise introuvable.');
  const w=Math.max(0,worth()),amt=Math.floor(Math.min(w*(JV_ADD[j]||JV_ADD[0]),w*JV_MAX_SHARE-x.cap));
  if(amt<JV_MIN)throw Error('Plafond atteint : au plus '+percent(JV_MAX_SHARE)+' de ta fortune dans une même coentreprise.');
  requireCash(amt);x.cap+=amt;
  journal('Coentreprise',-amt,'Apport : '+x.name);
  log('Coentreprise','Tu renforces « '+x.name+' » de '+compact(amt)+'.','good');
  if(mp.room)mpSync(true);
 },
 jvLeave:i=>{
  const x=jvRun[i];if(!x||x.st!==1)throw Error('Coentreprise introuvable.');
  if(!confirmOp('Quitter « '+x.name+' » ? Tu récupères '+percent(JV_LEAVE)+' de ton apport ('+compact(Math.floor(x.cap*JV_LEAVE))+') ; '+x.opName+' récupère le sien.'))return;
  x.st=3;jvRelease(x,JV_LEAVE,'tu quittes la coentreprise');
  if(mp.room)mpSync(true);
 }
});
/* ---------- page ---------- */
const jvSw=x=>'<span class="jv-sw" style="background:'+JV_SECT[x.sector][1]+'"></span>';
function jvPage(){
 const head=heading('Coentreprises','Fonde une société avec un ami de ta salle : chacun apporte du capital et touche un revenu chaque jour de jeu. Plus vos apports sont équilibrés et plus vous jouez tous les deux, plus elle rapporte.');
 if(x6Legacy)return head+'<section class="card section"><p class="muted">Les coentreprises sont désactivées dans ce mode de jeu.</p></section>';
 ensureJv();const L=jvList(),now=Date.now();
 jvIn=L.filter(x=>!x.mine&&x.st===0);jvOut=L.filter(x=>x.mine&&x.st===0);jvRun=L.filter(x=>x.st===1);
 const daily=sum(jvRun,jvDaily);
 let h=head+'<div class="tiles">'+tile('Coentreprises',String(jvRun.length))+tile('Apports',compact(jvWorth()))+tile('Revenu par jour',compact(daily),daily?'good':'')+tile('Revenus cumulés',compact(s.v4.jv.earned))+'</div>';
 if(jvIn.length)h+='<section class="card section"><h2>Propositions reçues</h2><div class="table"><table><thead><tr><th>De</th><th>Société</th><th>Apport</th><th>Expire dans</th><th></th></tr></thead><tbody>'
  +jvIn.map((x,k)=>'<tr><td><strong>'+esc(x.opName)+'</strong></td><td>'+jvSw(x)+esc(x.name)+' · '+JV_SECT[x.sector][0]+'</td><td>'+compact(x.ocap)+'</td><td>'+duLeftJv(x.tc+JV_PROP_MS-now)+'</td><td><div class="actions">'
   +button('Accepter','jvAccept',k,0,x.ocap>s.cash,'primary')+button('Refuser','jvDecline',k)+'</div></td></tr>').join('')+'</tbody></table></div><p class="muted">Pour accepter, tu apportes la même somme que ton ami.</p></section>';
 h+='<section class="card section"><h2>Mes coentreprises</h2>';
 if(!jvRun.length&&!jvOut.length)h+='<p class="muted">Aucune coentreprise pour l’instant.</p>';
 h+=jvRun.map((x,k)=>{const syn=jvSyn(x),act=jvPartnerActive(x),tot=x.cap+x.ocap;
  return '<div class="jv-co"><div class="row"><strong>'+jvSw(x)+esc(x.name)+'</strong><small class="muted">'+JV_SECT[x.sector][0]+' · avec '+esc(x.opName)+'</small></div>'
   +'<div class="jv-split"><i style="width:'+(tot?Math.round(x.cap/tot*100):50)+'%"></i></div>'
   +'<div class="jv-grid"><span>Ton apport <b>'+compact(x.cap)+'</b></span><span>'+esc(x.opName)+' <b>'+(x.ocap?compact(x.ocap):'—')+'</b></span><span>Synergie <b>'+percent(syn)+'</b></span>'
   +'<span>Associé <b class="'+(act?'good':'bad')+'">'+(act?'actif':'absent (revenu ÷ 2)')+'</b></span><span>Revenu/jour <b>'+compact(jvDaily(x))+'</b></span><span>Gagné <b>'+compact(x.earned)+'</b></span></div>'
   +'<div class="actions">'+button('Renforcer 1 %','jvAdd',k,0)+button('Renforcer 5 %','jvAdd',k,1)+button('Quitter','jvLeave',k)+'</div></div>';}).join('');
 if(jvOut.length)h+='<div class="table"><table data-plain><thead><tr><th>Proposée à</th><th>Société</th><th>Apport</th><th></th></tr></thead><tbody>'
  +jvOut.map((x,k)=>'<tr><td>'+esc(x.opName)+' <span class="pill">en attente</span></td><td>'+jvSw(x)+esc(x.name)+'</td><td>'+compact(x.cap)+'</td><td>'+button('Annuler','jvCancel',k)+'</td></tr>').join('')+'</tbody></table></div>';
 h+='<p class="muted">Revenu : '+percent(JV_RATE)+' de ton apport par jour de jeu, ×(0,5 + 0,5 × synergie), divisé par 2 si ton associé n’a pas joué depuis 24 h. Quitter : tu récupères '+percent(JV_LEAVE)+' de ton apport, ton associé tout le sien.</p></section>';
 h+='<section class="card section"><h2>Fonder une coentreprise</h2>';
 if(typeof mp==='undefined'||!mp.room){jvView=[];h+='<p class="muted">Rejoins une salle d’amis pour fonder une coentreprise.</p><div class="actions">'+jump('Salle d’amis','friends',true)+'</div></section>';return h;}
 jvView=mpOthers().filter(p=>+p.worth>0).sort((a,b)=>b.worth-a.worth);
 const w=Math.max(0,worth());
 h+='<div class="form-row">'+entry('Nom de la société','jvName','','text','maxlength="24" placeholder="Ex. Atlas Énergie"')
  +'<label class="du-sel">Secteur <select id="jvSector">'+JV_SECT.map((v,k)=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label>'
  +'<label class="du-sel">Apport <select id="jvCap">'+JV_PCT.map(v=>'<option value="'+v*100+'"'+(v===.05?' selected':'')+'>'+percent(v)+' de ta fortune ('+compact(Math.floor(w*v))+')</option>').join('')+'</select></label></div>';
 if(!jvView.length)h+='<p class="muted">Personne d’autre dans la salle '+esc(mp.room)+' pour l’instant.</p>';
 else h+='<div class="table"><table><thead><tr><th>Ami</th><th>Fortune</th><th>Statut</th><th></th></tr></thead><tbody>'
  +jvView.map((p,k)=>{const f=jvFresh(p),busy=L.some(x=>jvOpen(x)&&x.op===p.id);
   return '<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+compact(p.worth)+'</td><td>'+(busy?'<span class="pill">déjà associés</span>':f?'<span class="good">en ligne</span>':'<span class="muted">absent</span>')+'</td><td><div class="actions">'+button('Proposer','jvPropose',k,0,!f||busy,'primary')+'</div></td></tr>';}).join('')+'</tbody></table></div>';
 h+='<p class="muted">L’ami doit être en train de jouer pour recevoir la proposition ; il a 24 h pour l’accepter. Ton apport est bloqué (il compte toujours dans ta fortune) et rendu en cas de refus ou d’expiration.</p></section>';
 return h;
}
function duLeftJv(ms){ms=Math.max(0,ms);const h=Math.floor(ms/3600e3);return h+' h '+Math.floor(ms%3600e3/60e3)+' min';}
/* carte du tableau de bord */
function jvCard(){
 if(x6Legacy||!s.v4||!s.v4.jv)return '';
 const L=jvList(),inc=L.filter(x=>!x.mine&&x.st===0&&Date.now()-x.tc<JV_PROP_MS),run=L.filter(x=>x.st===1);
 if(!inc.length&&!run.length)return '';
 const lines=inc.map(x=>'<li><strong>'+esc(x.opName)+'</strong> te propose « '+esc(x.name)+' » ('+compact(x.ocap)+')</li>')
  .concat(run.map(x=>'<li>'+jvSw(x)+'<strong>'+esc(x.name)+'</strong> avec '+esc(x.opName)+' : +'+compact(jvDaily(x))+' / jour'+(jvPartnerActive(x)?'':' <small class="bad">(associé absent)</small>')+'</li>'));
 return '<section class="card du-card"><div class="row"><h3>Coentreprises</h3></div><ul>'+lines.join('')+'</ul><div class="actions">'+jump(inc.length?'Voir la proposition':'Voir mes coentreprises','jv',!!inc.length)+'</div></section>';
}
/* trophée « Associés prospères » : une coentreprise qui a rapporté autant que ton apport */
function jvProsper(){return !x6Legacy&&jvList().some(x=>x.cap>0&&x.earned>=x.cap);}
pages.jv=jvPage;tabs.push(['jv','Coentreprises','⬢']);
{const hub=HUBS.find(h=>h[0]==='friends');if(hub)hub[3].push(['jv','Coentreprises']);}
if(typeof TAB_ICON!=='undefined')TAB_ICON.jv='trade';
onEnsure(ensureJv);onDay(jvDay);onWorth(jvWorth);
