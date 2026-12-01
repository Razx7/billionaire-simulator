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

