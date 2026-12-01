/* === V5.1 : RIVAUX ACTIFS · MARCHÉS PUBLICS · DÉCOUVERT & LEVIER · SALLE DES VENTES · STUDIO MÉDIA ===
   État dans s.v4.x2 (non validé par validate(), assaini par ensureX2() à chaque chargement). Comme pour s.v4.ext, les tirages
   (attaques de rivaux, annonces, lots) sont des fonctions pures de (graine, période, rang) : rng() n'est jamais appelé. */
var x2Checked;
function defaultX2(){
 return {
  rivalry:{day:-1,seq:1,events:[],won:0,lost:0},
  tenders:{bucket:-1,pool:[],taken:[],contracts:[],grants:[-99999,-99999,-99999],done:0,failed:0,earned:0},
  margin:{positions:[],realized:0,closed:0,calls:0},
  art:{bucket:-1,cap:1500,taken:[],items:[],realized:0},
  media:{cap:300,channels:[],scandals:0,crisis:null}
 };
}
function ensureX2(){
 if(!x2Checked)x2Checked=new WeakSet();
 const v=s.v4;
 if(v.x2&&x2Checked.has(v.x2))return;
 const src=v.x2&&typeof v.x2==='object'?v.x2:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const txt=(x,n,def)=>String(x??def).replace(/[\u0000-\u001f<>&"']/g,'').slice(0,n)||def;
 const nb=companies.length-1, nr=s.rivals?s.rivals.length-1:0;
 const r=obj(src.rivalry), t=obj(src.tenders), m=obj(src.margin), a=obj(src.art), md=obj(src.media), e={};
 e.rivalry={day:int(r.day,-1,1e9,-1),seq:int(r.seq,1,1e9,1),won:int(r.won,0,1e9,0),lost:int(r.lost,0,1e9,0),
  events:arr(r.events,3).filter(o=>['war','poach','offer'].includes(o.kind)).map(o=>({id:int(o.id,0,1e9,0),kind:o.kind,rival:int(o.rival,0,nr,0),biz:int(o.biz,0,nb,0),
   sector:int(o.sector,0,7,0),born:int(o.born,0,1e10,0),until:int(o.until,0,1e10,0),amount:num(o.amount,0,1e15,0),emp:int(o.emp,0,24,0)}))};
 e.tenders={bucket:int(t.bucket,-1,1e9,-1),pool:[...new Set((Array.isArray(t.pool)?t.pool:[]).map(k=>int(k,0,7,-1)).filter(k=>k>=0))],taken:[...new Set((Array.isArray(t.taken)?t.taken:[]).map(k=>int(k,0,2,-1)).filter(k=>k>=0))],
  grants:[0,1,2].map(i=>int(Array.isArray(t.grants)?t.grants[i]:-99999,-99999,1e10,-99999)),
  done:int(t.done,0,1e9,0),failed:int(t.failed,0,1e9,0),earned:num(t.earned,0,1e18,0),
  contracts:arr(t.contracts,3).map(o=>({i:int(o.i,0,nb,0),sector:int(o.sector,0,7,0),start:int(o.start,0,1e10,0),end:int(o.end,0,1e10,0),
   reward:num(o.reward,0,1e15,0),penalty:num(o.penalty,0,1e15,0),bad:int(o.bad,0,9,0)}))};
 e.margin={realized:num(m.realized,-1e15,1e15,0),closed:int(m.closed,0,1e9,0),calls:int(m.calls,0,1e9,0),
  positions:arr(m.positions,8).filter(o=>['long','short'].includes(o.side)).map(o=>({side:o.side,i:int(o.i,0,assets.length-1,0),qty:num(o.qty,1e-4,1e13,1e-4),
   entry:num(o.entry,1e-6,1e13,1),collateral:num(o.collateral,0,1e15,0),debt:num(o.debt,0,1e15,0),fees:num(o.fees,0,1e15,0),start:int(o.start,0,1e10,0),warned:o.warned===true}))};
 e.art={bucket:int(a.bucket,-1,1e9,-1),cap:num(a.cap,100,1e15,1500),realized:num(a.realized,-1e15,1e15,0),
  taken:[...new Set((Array.isArray(a.taken)?a.taken:[]).map(k=>int(k,0,2,-1)).filter(k=>k>=0))],
  items:arr(a.items,12).map(o=>({name:txt(o.name,60,'Œuvre'),artist:txt(o.artist,40,'Artiste'),paid:num(o.paid,0,1e15,0),value0:num(o.value0,0,1e15,0),start:int(o.start,0,1e10,0)}))};
 const cr=md.crisis&&typeof md.crisis==='object'?md.crisis:null;
 e.media={cap:num(md.cap,100,1e15,300),scandals:int(md.scandals,0,1e9,0),
  crisis:cr?{until:int(cr.until,0,1e10,0),channel:int(cr.channel,0,3,0),before:num(cr.before,0,1e9,0),cost:num(cr.cost,0,1e15,0)}:null,
  channels:arr(md.channels,4).map(o=>({type:int(o.type,0,3,0),level:int(o.level,1,5,1),audience:num(o.audience,0,1e9,1),invested:num(o.invested,0,1e15,0),
   start:int(o.start,0,1e10,0),content:int(o.content,0,3,0),sponsor:int(o.sponsor,-1,2,-1),sponsorEnd:int(o.sponsorEnd,0,1e10,0),sponsorBad:int(o.sponsorBad,0,9,0)}))};
 v.x2=e;x2Checked.add(e);
}
const x2Salt=()=>s.v4.ext.salt;
const marginMetrics=p=>{
 const price=s.market[p.i].price, value=p.qty*price;
 const equity=p.side==='long'?value-p.debt-p.fees:p.collateral+p.qty*(p.entry-price)-p.fees;
 return {price,value,equity,ratio:p.collateral>0?equity/p.collateral:0,pnl:equity-p.collateral};
};
const artValue=it=>round(it.value0*(1+.00003*(s.t-it.start))*(.9+.1*macro()[1]));
const artNet=it=>round(artValue(it)*(1-.10));
const x2Worth=()=>{
 const x=s.v4.x2;
 return sum(x.media.channels,c=>c.invested)+sum(x.art.items,artNet)+sum(x.margin.positions,p=>Math.max(0,marginMetrics(p).equity));
};
/* Effets sur le reste du jeu : la guerre des prix réduit la demande d'un secteur, médias et art améliorent la réputation */
const mediaBonus=()=>{const x=s.v4&&s.v4.x2;return (x?Math.min(10,sum(x.media.channels,c=>Math.min(4,Math.log10(1+c.audience*1000)*.75))):0)+aiMediaBonus();};
function groupRepBonus(){const x=s.v4&&s.v4.x2;return x?mediaBonus()+Math.min(6,x.art.items.length*.6):0;}
function rivalDemandFactor(sector){
 const x=s.v4&&s.v4.x2;
 if(!x)return 1;
 let f=1;
 for(const ev of x.rivalry.events)if(ev.kind==='war'&&ev.sector===sector&&ev.until>s.t)f*=.88;
 return f;
}

/* ---------- Rivaux actifs ---------- */
const RIVAL_WAR_TIME=900, RIVAL_POACH_WINDOW=240, RIVAL_OFFER_WINDOW=300, RIVAL_MAX_EVENTS=3;
function rivalRanking(){
 return s.rivals.map((r,i)=>[i,rivalValue(r)]).filter(([i])=>!s.rivals[i].failed).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}
const licensedRivals=()=>[...new Set(s.v4.ext.patents.items.flatMap(it=>it.licences.filter(l=>l.tier===2&&l.end>s.t&&l.rival>=0).map(l=>l.rival)))];
function rivalSniper(bucket,k){
 const rank=rivalRanking();
 return rank.length?rank[Math.floor(hash32(x2Salt()+61,bucket,k)*Math.min(10,rank.length))]:-1;
}
/* Rénovation-revente : les rivaux visent les deux meilleures affaires de chaque période */
function renoHotSet(){
 const e=s.v4.ext.reno;
 const rows=[0,1,2,3,4].map(k=>{const l=renoListing(k);return [k,(l.mid-l.total)/l.total];}).sort((a,b)=>b[1]-a[1]);
 return rows.slice(0,2).map(r=>r[0]);
}
const renoHot=k=>renoHotSet().includes(k);
function renoSniped(k){
 const e=s.v4.ext.reno;
 if(!renoHotSet().includes(k))return null;
 const offset=150+Math.round(270*hash32(x2Salt()+67,e.bucket,k));
 if(s.t-e.bucket*RENO_BUCKET<offset)return null;
 const r=rivalSniper(e.bucket,k);
 return {by:r>=0?rivalName(r):'Un concurrent'};
}
function rivalLog(title,detail,tone){log(title,detail,tone);extNotice(title+' · '+detail,tone);}
function executePoach(ev,list){
 const b=s.businesses[ev.biz];
 list.splice(list.indexOf(ev),1);
 s.v4.x2.rivalry.lost++;
 if(!b||!b.staff.length)return;
 const gone=b.staff.splice(Math.min(ev.emp,b.staff.length-1),1)[0];
 const r=s.rivals[ev.rival];if(r&&!r.failed)r.biz=clip(r.biz*1.0015,0,LIMIT);
 rivalLog('Employé débauché',rivalName(ev.rival)+' a recruté '+gone.name+' chez '+businessName(b,ev.biz)+'.','bad');
}
function rivalDaily(){
 const e=s.v4.x2.rivalry, d=day();
 for(const ev of [...e.events]){
  if(ev.until>s.t)continue;
  if(ev.kind==='poach')executePoach(ev,e.events);
  else{e.events.splice(e.events.indexOf(ev),1);log(ev.kind==='war'?'Guerre des prix terminée':'Offre expirée',rivalName(ev.rival)+' · '+sectors[ev.sector]+'.','info');}
 }
 if(e.day===d)return;
 e.day=d;
 if(e.events.length>=RIVAL_MAX_EVENTS)return;
 const owned=s.businesses.map((b,i)=>b?i:-1).filter(i=>i>=0);
 if(!owned.length)return;
 const h=n=>hash32(x2Salt()+31,d,n);
 if(h(1)>=.03*modes().shock)return;
 const rank=rivalRanking();
 if(!rank.length)return;
 const lic=licensedRivals();
 let rival=rank[Math.floor(h(2)*Math.min(8,rank.length))];
 if(lic.length&&h(3)<.4)rival=lic[Math.floor(h(4)*lic.length)];
 const roll=h(5);
 let kind=roll<.4?'war':roll<.7?'poach':'offer', bi=owned[Math.floor(h(6)*owned.length)];
 if(kind==='poach'){
  const staffed=owned.filter(i=>s.businesses[i].staff.length>0);
  if(staffed.length)bi=staffed[Math.floor(h(6)*staffed.length)];else kind='war';
 }
 const b=s.businesses[bi], sector=companies[bi].sector;
 const ev={id:e.seq++,kind,rival,biz:bi,sector,born:s.t,until:0,amount:0,emp:0};
 if(kind==='war'){
  ev.until=s.t+RIVAL_WAR_TIME;
  ev.amount=round(Math.max(200,sum(owned.filter(i=>companies[i].sector===sector),i=>businessValue(s.businesses[i],i))*.015));
 }else if(kind==='poach'){
  ev.until=s.t+RIVAL_POACH_WINDOW;ev.emp=Math.floor(h(8)*b.staff.length);
  ev.amount=round(Math.max(300,businessValue(b,bi)*.012));
 }else{
  ev.until=s.t+RIVAL_OFFER_WINDOW;ev.amount=round(businessValue(b,bi)*(1.12+.25*h(8)));
 }
 e.events.push(ev);
 const who=rivalName(rival);
 if(kind==='war')rivalLog('Guerre des prix',who+' casse les prix en '+sectors[sector]+' (demande −12 % pendant '+secondsLabel(RIVAL_WAR_TIME)+').','bad');
 else if(kind==='poach')rivalLog('Débauchage en cours',who+' courtise un employé de '+businessName(b,bi)+'. Décide vite.','bad');
 else rivalLog('Offre de rachat',who+' propose '+compact(ev.amount)+' pour '+businessName(b,bi)+'.','info');
}

/* ---------- Marchés publics & subventions ---------- */
const TENDER_BUCKET=900, TENDER_COUNT=3, TENDER_MAX=3, GRANT_COOLDOWN=1800;
const tenderTitles=['Approvisionnement des collectivités','Délégation de service public','Fourniture d’équipements publics','Plateforme numérique d’État','Partenariat de financement public','Réseau énergétique territorial','Programme de transport régional','Marché hospitalier'];
function tenderOffer(k){
 const e=s.v4.x2.tenders, h=n=>hash32(x2Salt()+53,e.bucket,k*11+n);
 const pool=e.pool;
 return {k,sector:pool.length&&h(6)<.75?pool[Math.floor(h(1)*pool.length)]:Math.floor(h(1)*8),minLevel:2+Math.floor(h(2)*5),dur:Math.round(900+h(3)*1500),rewardPct:.10+.12*h(4),penPct:.06+.06*h(5)};
}
const tenderEligible=t=>s.businesses.map((b,i)=>b?i:-1).filter(i=>i>=0&&companies[i].sector===t.sector&&s.businesses[i].level>=t.minLevel&&!s.v4.x2.tenders.contracts.some(c=>c.i===i));
function grantStatus(i){
 const w=worth(), owned=s.businesses.filter(Boolean).length, techDone=s.tech.filter(Boolean).length, staff=employeeCount();
 const wait=Math.max(0,s.v4.x2.tenders.grants[i]+GRANT_COOLDOWN-s.t);
 if(i===0)return {name:'Subvention verte',need:'Score ESG de 70 et deux sociétés',have:Math.round(s.v4.esg)+' / 70 ESG · '+owned+' société(s)',ok:s.v4.esg>=70&&owned>=2,amount:round(Math.max(1500,w*.003)),wait};
 if(i===1)return {name:'Aide à l’innovation',need:'Cinq technologies terminées',have:techDone+' / 5',ok:techDone>=5,amount:round(Math.min(w*.01,Math.max(1500,sum(techs,(t,k)=>s.tech[k]?t[1]:0)*.02))),wait};
 return {name:'Aide à l’emploi',need:'Huit employés',have:staff+' / 8',ok:staff>=8,amount:round(staff*Math.max(200,w*.0002)),wait};
}
function tendersDaily(){
 const e=s.v4.x2.tenders, left=[];
 for(const c of e.contracts){
  const b=s.businesses[c.i], name=companies[c.i].name;
  let fail='';
  if(!b)fail='la société n’existe plus';
  else{
   if(businessFinance(b,c.i).net<0)c.bad++;
   if(c.bad>=3)fail='trois jours de pertes';
  }
  if(fail){
   if(!spend(c.penalty))s.taxDue=Math.min(LIMIT,s.taxDue+c.penalty);
   e.failed++;journal('Pénalité de marché public',-c.penalty,name);
   rivalLog('Marché public échoué',name+' : '+fail+', pénalité '+compact(c.penalty)+'.','bad');
  }else if(c.end<=s.t){
   transferIn(c.reward);s.stats.earned=Math.min(LIMIT,s.stats.earned+c.reward);
   e.done++;e.earned=Math.min(1e18,e.earned+c.reward);journal('Marché public',c.reward,name);
   extNotice('Marché public réussi · '+name+' : '+compact(c.reward)+'.','good');log('Marché public réussi',name+' · '+compact(c.reward)+'.','good');
  }else left.push(c);
 }
 e.contracts=left;
}

/* ---------- Découvert & levier ---------- */
const MARGIN_MAX=8, MARGIN_INT_DAY=.0006, MARGIN_BORROW_DAY=.0004, MARGIN_CALL=.2, MARGIN_WARN=.5, MARGIN_LIQ_FEE=.02;
function marginDaily(){
 const e=s.v4.x2.margin;
 for(let k=e.positions.length-1;k>=0;k--){
  const p=e.positions[k];
  const price=s.market[p.i].price;
  const drift=macro()[2];
  p.fees=round(p.fees+(p.side==='long'?p.debt*(MARGIN_INT_DAY+Math.max(0,drift)*.8):p.qty*price*(MARGIN_BORROW_DAY+Math.max(0,-drift)*.5)));
  const m=marginMetrics(p);
  if(m.ratio<MARGIN_CALL){
   const payout=Math.max(0,round(m.equity-m.value*MARGIN_LIQ_FEE)), pnl=round(payout-p.collateral);
   transferIn(payout);e.realized=round(e.realized+pnl);e.calls++;e.positions.splice(k,1);
   journal('Liquidation de position',payout,assetName(p.i));
   rivalLog('Appel de marge',assetName(p.i)+' liquidée : '+(pnl>=0?'+':'')+compact(pnl)+'.','bad');
  }else if(m.ratio<MARGIN_WARN&&!p.warned){
   p.warned=true;rivalLog('Marge faible',assetName(p.i)+' : '+Math.round(m.ratio*100)+' % de la garantie restante, liquidation sous 20 %.','bad');
  }else if(m.ratio>=MARGIN_WARN+.05)p.warned=false;
 }
}

/* ---------- Salle des ventes ---------- */
const ART_BUCKET=1200, ART_LOTS=3, ART_PREMIUM=.08, ART_SELL_FEE=.10, ART_HOLD=300, ART_MAX=12;
const artArtists=['Élise Marchetti','Tomás Valdivia','Hana Kuroda','Lucien Aubrac','Mira Okonkwo','Jonas Berg','Inès Carvalho','Pavel Sokolov','Claire Deshaies','Amadou Keïta'];
const artTitles=['Nocturne rouge','La grande baigneuse','Étude pour un horizon','Les toits de Lisbonne','Silence bleu','Autoportrait au chapeau','Marée haute','Composition n°7','Le grand salon','Jardin d’hiver','Fragments d’un été','Port de nuit'];
const artMedia=['Huile sur toile','Acrylique sur toile','Sculpture en bronze','Photographie, tirage unique','Encre sur papier','Technique mixte'];
const artInterest=['Peu d’amateurs','Intérêt modéré','Très disputée'];
function artLot(k){
 const e=s.v4.x2.art, h=n=>hash32(x2Salt()+97,e.bucket,k*19+n);
 const est=round(e.cap*(.5+1.5*h(1))), v=est*Math.exp((h(2)-.5)*1.1);
 const cls=h(3)<.35?0:h(3)<.75?1:2;
 const lim=v*[.55+.25*h(4),.75+.25*h(4),.95+.2*h(4)][cls];
 const sig=clip(Math.round(3+Math.log(v/est)*3+(h(5)-.5)*2.4),1,5);
 const shown=h(6)<.7?cls:clip(cls+(h(7)<.5?-1:1),0,2);
 return {k,est,v,lim,cls,shown,sig,artist:artArtists[Math.floor(h(8)*artArtists.length)],title:artTitles[Math.floor(h(9)*artTitles.length)],media:artMedia[Math.floor(h(10)*artMedia.length)]};
}

/* ---------- Studio média ---------- */
const mediaTypes=[['Podcast',1,1,60],['Magazine',1.6,.95,110],['Chaîne vidéo',2.5,.9,180],['Réseau social',4,.8,260]];
const mediaSponsors=[['Marque locale',1.25,20,35],['Marque nationale',1.6,100,50],['Groupe international',2.1,400,65]];
const mediaContentLabels=['Aucun programme','Programmes simples','Programmes soignés','Production premium'];
const MEDIA_MAX=4, SPONSOR_TERM=1500;
const mediaLaunchCost=t=>round(s.v4.x2.media.cap*mediaTypes[t][1]*3);
const mediaUpgradeCost=c=>round(s.v4.x2.media.cap*mediaTypes[c.type][1]*3*c.level*.8);
function groupRep(){
 const own=s.businesses.map((b,i)=>b?reputation(b):null).filter(v=>v!==null);
 return own.length?sum(own,v=>v)/own.length:35;
}
function mediaRevenueDay(c,rep=groupRep()){
 const sponsorOn=c.sponsor>=0&&c.sponsorEnd>s.t&&c.sponsorBad===0&&c.audience>=mediaSponsors[c.sponsor][2]&&rep>=mediaSponsors[c.sponsor][3];
 return round(c.audience*s.v4.x2.media.cap*.00016*mediaTypes[c.type][2]*(1+.15*(c.level-1))*(.7+rep/150)*macro()[1]*(sponsorOn?mediaSponsors[c.sponsor][1]:1));
}
function mediaDaily(){
 const e=s.v4.x2.media;
 e.cap=Math.max(300,round(worth()*.0015));
 const rep=groupRep(), d=day();
 e.channels.forEach((c,i)=>{
  if(c.content>0){
   const pay=round(c.content*e.cap*.003);
   if(!spend(pay)){c.content=0;log('Programmes suspendus',mediaTypes[c.type][0]+' : fonds insuffisants.','bad');}
  }
  const room=mediaTypes[c.type][3]*c.level;
  c.audience=Math.max(.5,c.audience*(1+.025*(1+c.content)*(.4+rep/100)*Math.max(0,1-c.audience/room))+.05*c.level);
  if(c.sponsor>=0){
   const sp=mediaSponsors[c.sponsor];
   if(c.sponsorEnd<=s.t){log('Contrat de sponsoring terminé',sp[0]+' · '+mediaTypes[c.type][0]+'.','info');c.sponsor=-1;}
   else if(c.audience<sp[2]||rep<sp[3]){c.sponsorBad++;if(c.sponsorBad>=3){log('Sponsor parti',sp[0]+' quitte '+mediaTypes[c.type][0]+' (audience ou réputation trop basses).','bad');c.sponsor=-1;c.sponsorBad=0;}}
   else c.sponsorBad=0;
  }
  const rev=mediaRevenueDay(c,rep);
  give(rev);journal('Revenus médias',rev,mediaTypes[c.type][0]);
  if(c.audience>=20&&hash32(x2Salt()+71,d,i)<.006){
   e.scandals++;
   e.crisis={until:s.t+240,channel:i,before:c.audience,cost:round(e.cap*.5)};
   c.audience*=.75;
   s.businesses.forEach(b=>{if(b)b.rep=Math.max(0,b.rep-4);});
   rivalLog('Polémique',mediaTypes[c.type][0]+' fait scandale : audience −25 %. Un communiqué de crise limite les dégâts.','bad');
  }
 });
 if(e.crisis&&e.crisis.until<=s.t)e.crisis=null;
}

function extrasDay2(){
 ensureX2();
 rivalDaily();tendersDaily();marginDaily();mediaDaily();
}

/* ---------- Actions ---------- */
Object.assign(actions,{
 rivalCounter:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id);
  if(k<0)throw Error('Cette attaque est déjà terminée.');
  const ev=e.events[k];
  if(ev.kind==='offer')throw Error('Une offre de rachat s’accepte ou se refuse.');
  requireCash(ev.amount);
  if(ev.kind==='poach'){
   const b=s.businesses[ev.biz];
   if(b&&b.staff.length){const em=b.staff[Math.min(ev.emp,b.staff.length-1)];em.raise=Math.min(5,em.raise+1);}
   log('Contre-offre acceptée','Ton employé reste, avec une augmentation.','good');
  }else{
   const r=s.rivals[ev.rival];if(r&&!r.failed)r.biz=Math.max(0,r.biz*.985);
   log('Riposte réussie','La campagne de riposte met fin à la guerre des prix.','good');
  }
  e.events.splice(k,1);e.won++;
 },
 rivalAccept:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id&&v.kind==='offer');
  if(k<0)throw Error('Cette offre n’est plus valable.');
  const ev=e.events[k], b=s.businesses[ev.biz];
  if(!b)throw Error('Cette société n’existe plus.');
  const gain=ev.amount-businessValue(b,ev.biz), net=round(ev.amount-b.office.loan);
  if(net>=0)transferIn(net);else if(!spend(-net))s.taxDue=Math.min(LIMIT,s.taxDue-net);
  if(gain>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+gain);
  const r=s.rivals[ev.rival];if(r&&!r.failed){r.biz=clip(r.biz+ev.amount*.9,0,LIMIT);r.cash=Math.max(0,r.cash-ev.amount*.5);}
  const label=businessName(b,ev.biz);
  s.businesses[ev.biz]=null;e.events.splice(k,1);
  journal('Cession de société',ev.amount,label);
  log('Société cédée',label+' est vendue '+compact(ev.amount)+' à '+rivalName(ev.rival)+'.','good');
 },
 rivalDismiss:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id&&v.kind==='offer');
  if(k>=0)e.events.splice(k,1);
 },
 tenderSign:(k,bucket)=>{
  x2Refresh();
  const e=s.v4.x2.tenders;
  if(bucket!==e.bucket)throw Error('Les appels d’offres viennent d’être renouvelés. Vérifie les nouveaux marchés.');
  if(!Number.isInteger(k)||k<0||k>=TENDER_COUNT)throw Error('Marché introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà répondu à ce marché.');
  if(e.contracts.length>=TENDER_MAX)throw Error('Tu exécutes déjà '+TENDER_MAX+' marchés publics.');
  const t=tenderOffer(k), i=Math.floor(Number(val('tenderCo'+k)));
  if(!tenderEligible(t).includes(i))throw Error('Choisis une société éligible.');
  const b=s.businesses[i], v=businessValue(b,i);
  e.contracts.push({i,sector:t.sector,start:s.t,end:s.t+t.dur,reward:round(v*t.rewardPct),penalty:round(v*t.penPct),bad:0});
  e.taken.push(k);
  log('Marché public signé',companies[i].name+' · '+tenderTitles[t.sector]+' · '+secondsLabel(t.dur)+'.','info');
 },
 grantClaim:i=>{
  x2Refresh();
  const g=grantStatus(i);
  if(!g.ok)throw Error('Conditions non remplies : '+g.need+'.');
  if(g.wait>0)throw Error('Prochaine demande possible dans '+secondsLabel(g.wait)+'.');
  transferIn(g.amount);s.stats.earned=Math.min(LIMIT,s.stats.earned+g.amount);
  s.v4.x2.tenders.grants[i]=s.t;
  journal('Subvention',g.amount,g.name);log('Subvention obtenue',g.name+' · '+compact(g.amount)+'.','good');
 },
 marginOpen:()=>{
  x2Refresh();
  const e=s.v4.x2.margin;
  const i=Math.floor(Number(val('marginAsset'))), side=val('marginSide'), amount=round(Number(val('marginAmount'))), lev=Number(val('marginLev'));
  if(!Number.isInteger(i)||i<0||i>=assets.length||assets[i].kind==='bond'||!projectAvailable(i))throw Error('Choisis un actif négociable.');
  if(!['long','short'].includes(side))throw Error('Choisis une direction.');
  if(!Number.isFinite(amount)||amount<100)throw Error('Garantie minimale : 100 €.');
  if(![2,3,5].includes(lev))throw Error('Levier invalide.');
  if(e.positions.length>=MARGIN_MAX)throw Error('Tu as déjà '+MARGIN_MAX+' positions ouvertes.');
  const notional=amount*lev;
  if(notional>Math.max(5000,worth()*.5))throw Error('Exposition trop élevée : '+compact(Math.max(5000,worth()*.5))+' au maximum par position.');
  const exposed=sum(e.positions,q=>q.qty*s.market[q.i].price);
  if(exposed+notional>Math.max(5000,worth()))throw Error('Exposition totale limitée à ton patrimoine : il te reste '+compact(Math.max(0,Math.max(5000,worth())-exposed))+' d’exposition.');
  const fee=round(notional*tradeFee(i)), price=s.market[i].price, qty=Math.round(notional/price*1e4)/1e4;
  if(qty<=0)throw Error('Position trop petite.');
  requireCash(amount+fee);
  e.positions.push({side,i,qty,entry:price,collateral:amount,debt:side==='long'?round(notional-amount):0,fees:0,start:s.t,warned:false});
  s.stats.trades++;
  log(side==='long'?'Position à l’achat':'Vente à découvert',assetName(i)+' · exposition '+compact(notional)+' (levier ×'+lev+').','info');
 },
 marginClose:idx=>{
  ensureX2();
  const e=s.v4.x2.margin, p=e.positions[idx];
  if(!p)throw Error('Position introuvable.');
  const m=marginMetrics(p), payout=Math.max(0,round(m.equity-m.value*tradeFee(p.i))), pnl=round(payout-p.collateral);
  transferIn(payout);if(pnl>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+pnl);
  e.realized=round(e.realized+pnl);e.closed++;e.positions.splice(idx,1);
  journal('Clôture de position',payout,assetName(p.i));
  log(pnl>=0?'Position clôturée':'Position clôturée à perte',assetName(p.i)+' · '+(pnl>=0?'+':'')+compact(pnl)+'.',pnl>=0?'good':'bad');
 },
 auctionBid:(k,bucket)=>{
  x2Refresh();
  const e=s.v4.x2.art;
  if(bucket!==e.bucket)throw Error('La vente vient de se terminer. Vérifie les nouveaux lots.');
  if(!Number.isInteger(k)||k<0||k>=ART_LOTS)throw Error('Lot introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà enchéri sur ce lot.');
  if(e.items.length>=ART_MAX)throw Error('Ta collection compte déjà '+ART_MAX+' œuvres. Vends-en une.');
  const maxBid=round(Number(val('bid'+k)));
  if(!Number.isFinite(maxBid)||maxBid<=0)throw Error('Saisis une enchère maximale.');
  const lot=artLot(k);
  if(maxBid<=lot.lim){
   e.taken.push(k);
   log('Lot perdu',lot.title+' est adjugé à un autre enchérisseur.','info');
   throw Error('Surenchéri : « '+lot.title+' » part à un autre enchérisseur.');
  }
  const price=Math.min(maxBid,round(lot.lim*1.05)), cost=round(price*(1+ART_PREMIUM));
  if(s.cash<cost)throw Error('Fonds insuffisants : prix d’adjudication '+compact(price)+' + frais de vente '+compact(cost-price)+'.');
  requireCash(cost);
  e.taken.push(k);
  e.items.push({name:lot.title,artist:lot.artist,paid:cost,value0:round(lot.v),start:s.t});
  log('Œuvre adjugée',lot.title+' · '+lot.artist+' · '+compact(cost)+' frais compris.','good');
 },
 artSell:i=>{
  ensureX2();
  const e=s.v4.x2.art, it=e.items[i];
  if(!it)throw Error('Œuvre introuvable.');
  if(s.t-it.start<ART_HOLD)throw Error('Période de détention : revends dans '+secondsLabel(ART_HOLD-(s.t-it.start))+'.');
  const net=artNet(it), pnl=round(net-it.paid);
  transferIn(net);if(pnl>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+pnl);
  e.realized=round(e.realized+pnl);e.items.splice(i,1);
  journal('Vente d’œuvre',net,it.name);log(pnl>=0?'Œuvre revendue':'Œuvre revendue à perte',it.name+' · '+(pnl>=0?'+':'')+compact(pnl)+'.',pnl>=0?'good':'bad');
 },
 mediaLaunch:t=>{
  ensureX2();x2Refresh();
  const e=s.v4.x2.media;
  if(!mediaTypes[t])throw Error('Type de média inconnu.');
  if(e.channels.length>=MEDIA_MAX)throw Error('Tu as déjà '+MEDIA_MAX+' médias.');
  const cost=mediaLaunchCost(t);
  requireCash(cost);
  e.channels.push({type:t,level:1,audience:3,invested:cost,start:s.t,content:1,sponsor:-1,sponsorEnd:0,sponsorBad:0});
  log('Média lancé',mediaTypes[t][0]+' · investissement '+compact(cost)+'.','info');
 },
 mediaUpgrade:i=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i];
  if(!c)throw Error('Média introuvable.');
  if(c.level>=5)throw Error('Niveau maximal atteint.');
  const cost=mediaUpgradeCost(c);
  requireCash(cost);c.level++;c.invested=round(c.invested+cost);
  log('Média amélioré',mediaTypes[c.type][0]+' passe au niveau '+c.level+'.','info');
 },
 mediaContent:i=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i];
  if(!c)throw Error('Média introuvable.');
  c.content=(c.content+1)%4;
 },
 mediaSponsor:(i,j)=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i], sp=mediaSponsors[j];
  if(!c||!sp)throw Error('Contrat introuvable.');
  if(c.sponsor>=0&&c.sponsorEnd>s.t)throw Error('Un sponsor est déjà engagé sur ce média.');
  const rep=groupRep();
  if(c.audience<sp[2])throw Error('Audience insuffisante : '+sp[2]+' k abonnés requis.');
  if(rep<sp[3])throw Error('Réputation insuffisante : '+sp[3]+' requise (actuelle '+Math.round(rep)+').');
  c.sponsor=j;c.sponsorEnd=s.t+SPONSOR_TERM;c.sponsorBad=0;
  const bonus=mediaRevenueDay(c,rep)*10;
  give(bonus);journal('Signature de sponsoring',bonus,sp[0]+' · '+mediaTypes[c.type][0]);
  log('Sponsor signé',sp[0]+' · '+mediaTypes[c.type][0]+' · prime '+compact(bonus)+'.','good');
 },
 mediaClose:i=>{
  ensureX2();
  const e=s.v4.x2.media, c=e.channels[i];
  if(!c)throw Error('Média introuvable.');
  if(!confirmOp('Fermer ce média ? Tu récupères 40 % de l’investissement.'))return;
  const back=round(c.invested*.4);
  transferIn(back);journal('Fermeture de média',back,mediaTypes[c.type][0]);
  e.channels.splice(i,1);
  if(e.crisis)e.crisis=null;
 },
 mediaCrisis:()=>{
  ensureX2();
  const e=s.v4.x2.media, cr=e.crisis;
  if(!cr||cr.until<=s.t)throw Error('Aucune crise à gérer.');
  const c=e.channels[cr.channel];
  if(!c){e.crisis=null;return;}
  requireCash(cr.cost);
  c.audience=Math.max(c.audience,cr.before*.92);e.crisis=null;
  log('Crise maîtrisée','Le communiqué limite la perte d’audience à 8 %.','good');
 }
});
function x2Refresh(){
 ensureExt();ensureX2();
 const x=s.v4.x2, tb=Math.floor(s.t/TENDER_BUCKET), ab=Math.floor(s.t/ART_BUCKET);
 if(x.tenders.bucket!==tb){x.tenders.bucket=tb;x.tenders.taken=[];x.tenders.pool=[...new Set(s.businesses.map((b,i)=>b?companies[i].sector:-1).filter(k=>k>=0))];}
 if(x.art.bucket!==ab){x.art.bucket=ab;x.art.taken=[];x.art.cap=Math.max(1500,worth()*.003);}
 x.media.cap=Math.max(300,round(worth()*.0015));
}

/* ---------- Pages ---------- */
const tleft=t=>secondsLabel(Math.max(0,t));
function rivalryPage(){
 x2Refresh();
 const e=s.v4.x2.rivalry, w=worth(), rank=s.rivals.filter(r=>rivalValue(r)>w).length+1;
 const near=s.rivals.map((r,i)=>[i,rivalValue(r)]).filter(([i])=>!s.rivals[i].failed).sort((a,b)=>Math.abs(a[1]-w)-Math.abs(b[1]-w)).slice(0,8).sort((a,b)=>b[1]-a[1]);
 const lic=licensedRivals();
 const events=e.events.map(ev=>{
  const b=s.businesses[ev.biz], who=esc(rivalName(ev.rival)), co=b?esc(businessName(b,ev.biz)):'société disparue';
  const left=tleft(ev.until-s.t);
  if(ev.kind==='war')return '<article class="card"><h3>Guerre des prix en '+esc(sectors[ev.sector])+'</h3><p>'+who+' casse les prix : la demande de tes sociétés du secteur baisse de 12 %.</p>'+metrics([['Se termine dans',left],['Coût de la riposte',exact(ev.amount)]])
   +'<div class="actions">'+button('Riposter · '+compact(ev.amount),'rivalCounter',ev.id,0,s.cash<ev.amount,'primary')+'</div></article>';
  if(ev.kind==='poach')return '<article class="card"><h3>Débauchage chez '+co+'</h3><p>'+who+' courtise un de tes employés. Sans réponse, il part.</p>'+metrics([['Décision dans',left],['Coût de la contre-offre',exact(ev.amount)]])
   +'<div class="actions">'+button('Contre-offre · '+compact(ev.amount),'rivalCounter',ev.id,0,s.cash<ev.amount,'primary')+'</div></article>';
  const gain=b?ev.amount-businessValue(b,ev.biz):0;
  return '<article class="card"><h3>Offre de rachat sur '+co+'</h3><p>'+who+' propose de reprendre ta société.</p>'+metrics([['Offre',exact(ev.amount)],['Écart avec la valeur estimée','<span class="'+(gain>=0?'good':'bad')+'">'+exact(round(gain))+'</span>'],['Valable',left]])
   +'<div class="actions">'+button('Accepter l’offre','rivalAccept',ev.id,0,!b,'primary')+button('Refuser','rivalDismiss',ev.id)+'</div></article>';
 });
 return heading('Rivalités','Les concurrents proches de ton patrimoine peuvent s’en prendre à toi : guerres des prix, débauchage d’employés, offres de rachat. Ils visent aussi les meilleures affaires de la rénovation-revente. Un rival que tu licencies (brevets) devient plus agressif.')
  +'<div class="tiles">'+tile('Rang mondial','n° '+rank)+tile('Menaces et offres',e.events.length+' / '+RIVAL_MAX_EVENTS,e.events.length?'bad':'')+tile('Attaques repoussées',e.won)+tile('Pertes subies',e.lost,e.lost?'bad':'')+'</div>'
  +rvOverview()
  +'<h2 class="section">En cours</h2>'+(events.length?cards(events):'<div class="card"><p>Aucune attaque pour le moment. Tes concurrents surveillent ton patrimoine.</p></div>')
  +'<h2 class="section">Concurrents proches</h2><div class="table"><table><thead><tr><th>Concurrent</th><th>Profil</th><th>Patrimoine</th><th>Écart avec toi</th><th>Lien</th></tr></thead><tbody>'
  +near.map(([i,v])=>'<tr><td>'+esc(rivalName(i))+'</td><td>'+esc(rivalProfile(i))+'</td><td>'+compact(v)+'</td><td class="'+(v>w?'bad':'good')+'">'+(v>w?'+':'')+Math.round((v/Math.max(1,w)-1)*100)+' %</td><td>'+(lic.includes(i)?'Licencié (brevet)':'')+'</td></tr>').join('')+'</tbody></table></div>';
}
function tendersPage(){
 x2Refresh();
 const e=s.v4.x2.tenders, nextIn=TENDER_BUCKET-(s.t%TENDER_BUCKET), offers=[...Array(TENDER_COUNT).keys()].map(tenderOffer);
 const contracts=e.contracts.length?'<h2 class="section">Marchés en cours</h2>'+cards(e.contracts.map(c=>{
  const b=s.businesses[c.i];
  return '<article class="card"><h3>'+esc(companies[c.i].name)+'</h3><p>'+esc(tenderTitles[c.sector])+'</p>'+metrics([['Termine dans',tleft(c.end-s.t)],['Jours de pertes',c.bad+' / 3'],['Gain à l’échéance',exact(c.reward)],['Pénalité en cas d’échec',exact(c.penalty)],['Résultat net / s',b?compact(businessFinance(b,c.i).net):'—']])+'</article>';
 })):'';
 const grants=[0,1,2].map(i=>{
  const g=grantStatus(i);
  return '<article class="card"><h3>'+g.name+'</h3><p class="muted">'+g.need+'</p>'+metrics([['Ta situation',g.have],['Montant',exact(g.amount)],['Prochaine demande',g.wait>0?tleft(g.wait):'Disponible']])
   +'<div class="actions">'+button('Demander · '+compact(g.amount),'grantClaim',i,0,!g.ok||g.wait>0,'primary')+'</div></article>';
 });
 return heading('Marchés publics & subventions','Réponds à des appels d’offres avec l’une de tes sociétés : le gain est versé à l’échéance si elle reste rentable, sinon tu paies une pénalité. Les subventions récompensent tes efforts sur l’ESG, la recherche et l’emploi.')
  +'<div class="tiles">'+tile('Marchés en cours',e.contracts.length+' / '+TENDER_MAX)+tile('Marchés réussis',e.done)+tile('Marchés échoués',e.failed,e.failed?'bad':'')+tile('Gains cumulés',compact(e.earned),'good')+tile('Nouveaux appels dans',tleft(nextIn))+'</div>'
  +contracts+'<h2 class="section">Appels d’offres du moment</h2>'
  +cards(offers.map(t=>{
   const taken=e.taken.includes(t.k), elig=tenderEligible(t);
   const opts=elig.map(i=>[i,companies[i].name+' (niv. '+s.businesses[i].level+') · gain '+compact(round(businessValue(s.businesses[i],i)*t.rewardPct))]);
   return '<article class="card"><small>'+esc(sectors[t.sector])+'</small><h3>'+esc(tenderTitles[t.sector])+'</h3>'+metrics([['Société requise','secteur '+esc(sectors[t.sector])+', niveau '+t.minLevel+' ou plus'],['Durée',tleft(t.dur)],['Gain',percent(t.rewardPct)+' de la valeur de la société'],['Pénalité',percent(t.penPct)+' de la valeur']])
    +(elig.length&&!taken?'<div class="section">'+select('Société','tenderCo'+t.k,opts,elig[0])+'</div>':'<p class="muted section">'+(taken?'Marché déjà traité.':'Aucune de tes sociétés ne correspond.')+'</p>')
    +'<div class="actions">'+button(taken?'Dossier traité':'Répondre à l’appel d’offres','tenderSign',t.k,e.bucket,taken||!elig.length||e.contracts.length>=TENDER_MAX,'primary')+'</div></article>';
  }))
  +'<h2 class="section">Subventions</h2>'+cards(grants);
}
function marginPage(){
 x2Refresh();
 const e=s.v4.x2.margin, w=worth(), pos=e.positions;
 const list=assets.map((a,i)=>i).filter(i=>assets[i].kind!=='bond'&&projectAvailable(i)).map(i=>[i,assetName(i)+' · '+(assets[i].ticker||'')+' · '+exact(s.market[i].price)]);
 const equity=sum(pos,p=>Math.max(0,marginMetrics(p).equity)), pnl=sum(pos,p=>marginMetrics(p).pnl);
 const rows=pos.map((p,i)=>{
  const m=marginMetrics(p), danger=m.ratio<MARGIN_WARN;
  return '<tr><td>'+esc(assetName(p.i))+'</td><td>'+(p.side==='long'?'Achat':'Vente à découvert')+'</td><td>'+exact(p.entry)+' → '+exact(m.price)+'</td><td>'+compact(m.value)+'</td><td class="'+(m.pnl>=0?'good':'bad')+'">'+(m.pnl>=0?'+':'')+compact(m.pnl)+'</td><td class="'+(danger?'bad':'')+'">'+Math.max(0,Math.round(m.ratio*100))+' %</td><td>'+button('Clôturer','marginClose',i)+'</td></tr>';
 }).join('');
 return heading('Découvert & levier','Parie à la hausse avec un levier de ×2 à ×5, ou à la baisse en vendant à découvert. Tu déposes une garantie ; ta perte est plafonnée à cette garantie, mais une position dont la garantie restante passe sous 20 % est liquidée d’office. Les intérêts et frais d’emprunt courent chaque jour et grimpent quand le marché s’emballe (intérêts) ou s’effondre (frais d’emprunt des ventes à découvert). L’exposition totale est plafonnée à ton patrimoine.')
  +'<div class="tiles">'+tile('Positions',pos.length+' / '+MARGIN_MAX)+tile('Valeur nette engagée',compact(equity))+tile('Résultat latent',compact(pnl),pnl<0?'bad':'good')+tile('Résultat réalisé',compact(e.realized),e.realized<0?'bad':'good')+tile('Appels de marge',e.calls,e.calls?'bad':'')+'</div>'
  +'<section class="card section"><h2>Ouvrir une position</h2><div class="form-row">'
  +select('Actif','marginAsset',list,list.length?list[0][0]:0)+select('Direction','marginSide',[['long','Achat (hausse)'],['short','Vente à découvert (baisse)']],'long')
  +select('Levier','marginLev',[[2,'×2'],[3,'×3'],[5,'×5']],2)+entry('Garantie (€)','marginAmount',1000,'number','min="100" step="100"')
  +'</div><p class="muted section">Exposition maximale par position : '+compact(Math.max(5000,w*.5))+'. Frais de transaction à l’ouverture et à la clôture.</p>'
  +'<div class="actions">'+button('Ouvrir la position','marginOpen',0,0,pos.length>=MARGIN_MAX,'primary')+'</div></section>'
  +(pos.length?'<h2 class="section">Positions ouvertes</h2><div class="table"><table><thead><tr><th>Actif</th><th>Type</th><th>Entrée → cours</th><th>Exposition</th><th>Résultat</th><th>Garantie restante</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="card section"><p>Aucune position ouverte.</p></div>');
}
function auctionPage(){
 x2Refresh();
 const e=s.v4.x2.art, nextIn=ART_BUCKET-(s.t%ART_BUCKET), lots=[...Array(ART_LOTS).keys()].map(artLot);
 const coll=e.items.length?'<h2 class="section">Ta collection</h2><div class="table"><table><thead><tr><th>Œuvre</th><th>Artiste</th><th>Payé</th><th>Valeur actuelle</th><th>Résultat net si revendue</th><th></th></tr></thead><tbody>'
  +e.items.map((it,i)=>{const net=artNet(it),pnl=net-it.paid,hold=ART_HOLD-(s.t-it.start);
   return '<tr><td>'+esc(it.name)+'</td><td>'+esc(it.artist)+'</td><td>'+exact(it.paid)+'</td><td>'+exact(artValue(it))+'</td><td class="'+(pnl>=0?'good':'bad')+'">'+(pnl>=0?'+':'')+exact(round(pnl))+'</td><td>'+button(hold>0?'Détention '+tleft(hold):'Revendre','artSell',i,0,hold>0)+'</td></tr>';}).join('')+'</tbody></table></div>':'';
 return heading('Salle des ventes','Trois lots d’art sont mis aux enchères à chaque vente. Tu fixes une enchère maximale : si elle dépasse ce que les autres acheteurs sont prêts à payer, tu remportes le lot au prix qui l’emporte, plus 8 % de frais. L’estimation et l’avis des experts ne sont que des indices.')
  +'<div class="tiles">'+tile('Œuvres détenues',e.items.length+' / '+ART_MAX)+tile('Valeur nette de la collection',compact(sum(e.items,artNet)))+tile('Résultat réalisé',compact(e.realized),e.realized<0?'bad':'good')+tile('Prochaine vente dans',tleft(nextIn))+'</div>'
  +coll+'<h2 class="section">Lots de la vente</h2>'
  +cards(lots.map(l=>{
   const taken=e.taken.includes(l.k);
   return '<article class="card"><small>'+esc(l.media)+'</small><h3>'+esc(l.title)+'</h3><p class="muted">'+esc(l.artist)+'</p>'+metrics([
    ['Estimation',exact(round(l.est*.8))+' à '+exact(round(l.est*1.2))],['Avis des experts','<span class="stars">'+stars(l.sig)+'</span>'],['Salle',artInterest[l.shown]],['Frais de vente','8 % du prix']])
    +(taken?'<p class="muted section">Lot traité.</p>':'<div class="section">'+entry('Enchère maximale (€)','bid'+l.k,l.est,'number','min="1" step="100"')+'</div>')
    +'<div class="actions">'+button(taken?'Lot traité':'Enchérir','auctionBid',l.k,e.bucket,taken||e.items.length>=ART_MAX,'primary')+'</div></article>';
  }));
}
function mediaPage(){
 x2Refresh();
 const e=s.v4.x2.media, rep=groupRep(), rev=sum(e.channels,c=>mediaRevenueDay(c,rep));
 const crisis=e.crisis&&e.crisis.until>s.t?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Polémique en cours :</strong> '+esc(mediaTypes[e.channels[e.crisis.channel]?.type??0][0])+' perd de l’audience. Un communiqué de crise limite la perte à 8 %, il reste '+tleft(e.crisis.until-s.t)+'. '+button('Publier un communiqué · '+compact(e.crisis.cost),'mediaCrisis',0,0,s.cash<e.crisis.cost,'primary')+'</div>':'';
 const channels=e.channels.map((c,i)=>{
  const t=mediaTypes[c.type], sp=c.sponsor>=0&&c.sponsorEnd>s.t?mediaSponsors[c.sponsor]:null;
  return '<article class="card"><h3>'+t[0]+' · niveau '+c.level+'</h3>'+metrics([['Audience',Math.round(c.audience*10)/10+' k abonnés'],['Plafond d’audience',t[3]*c.level+' k'],['Revenus / jour',exact(mediaRevenueDay(c,rep))],
   ['Programmes',mediaContentLabels[c.content]+(c.content?' · '+exact(round(c.content*e.cap*.003))+' / jour':'')],['Sponsor',sp?esc(sp[0])+' · '+tleft(c.sponsorEnd-s.t)+(c.sponsorBad?' (conditions non remplies)':''):'Aucun']])
   +'<div class="actions">'+button('Programmes : '+mediaContentLabels[(c.content+1)%4],'mediaContent',i)+button(c.level>=5?'Niveau maximal':'Améliorer · '+compact(mediaUpgradeCost(c)),'mediaUpgrade',i,0,c.level>=5||s.cash<mediaUpgradeCost(c))
   +button('Fermer','mediaClose',i)+'</div>'
   +(sp?'':'<div class="actions">'+mediaSponsors.map((m,j)=>button(m[0],'mediaSponsor',i,j,c.audience<m[2]||rep<m[3])).join('')+'</div><small class="muted">Sponsors : audience de '+mediaSponsors.map(m=>m[2]).join(' / ')+' k et réputation de '+mediaSponsors.map(m=>m[3]).join(' / ')+' minimum.</small>')+'</article>';
 });
 return heading('Studio média','Lance des médias qui gagnent des abonnés grâce à la réputation de ton groupe, financent leurs programmes et attirent des sponsors. En retour, leur audience améliore la réputation de tes sociétés. Une polémique peut éclater : réagis vite.')
  +'<div class="tiles">'+tile('Médias',e.channels.length+' / '+MEDIA_MAX)+tile('Audience totale',Math.round(sum(e.channels,c=>c.audience))+' k')+tile('Revenus / jour',compact(rev),'good')+tile('Réputation du groupe',Math.round(rep)+' / 100')+tile('Polémiques',e.scandals,e.scandals?'bad':'')+'</div>'
  +crisis+(channels.length?'<h2 class="section">Tes médias</h2>'+cards(channels):'')
  +'<h2 class="section">Lancer un média</h2>'+cards(mediaTypes.map((t,i)=>'<article class="card"><h3>'+t[0]+'</h3>'+metrics([['Investissement',exact(mediaLaunchCost(i))],['Audience maximale (niveau 1)',t[3]+' k'],['Revenus par abonné',t[2]>=.95?'élevés':t[2]>=.88?'moyens':'modestes']])
   +'<div class="actions">'+button('Lancer','mediaLaunch',i,0,e.channels.length>=MEDIA_MAX||s.cash<mediaLaunchCost(i),'primary')+'</div></article>'));
}
Object.assign(NAV_ICONS,{
 rivalry:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',
 tenders:'<path d="M5 20.5h14"/><path d="M6.5 20.5v-9M12 20.5v-9M17.5 20.5v-9"/><path d="M4 11.5 12 7l8 4.5"/><path d="M12 7V3.5l4 1.3-4 1.3"/>',
 margin:'<path d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5"/><path d="M16 20V4M16 20l-3.5-3.5M16 20l3.5-3.5"/>',
 auction:'<path d="m13 4.5 6.5 6.5-3 3L10 7.5z"/><path d="m10 11-6 6.5 2 2L12.5 13"/><path d="M13.5 20.5h7"/>',
 media:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M9 21h6"/>'
});
tabs.push(['rivalry','Rivalités','◎'],['tenders','Marchés publics','▤'],['margin','Découvert & levier','⇅'],['auction','Salle des ventes','✦'],['media','Studio média','◉']);
pages.rivalry=rivalryPage;pages.tenders=tendersPage;pages.margin=marginPage;pages.auction=auctionPage;pages.media=mediaPage;
navGroups[1][1].splice(navGroups[1][1].indexOf('logistics')+1,0,'tenders','media');
navGroups[2][1].splice(navGroups[2][1].indexOf('stock')+1,0,'margin');
navGroups[3][1].splice(navGroups[3][1].indexOf('rank')+1,0,'rivalry');
navGroups[3][1].splice(navGroups[3][1].indexOf('luxury')+1,0,'auction');


