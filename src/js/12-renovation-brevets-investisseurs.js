/* === V4.9 : RÉNOVATION-REVENTE · BREVETS & LICENCES · INVESTISSEUR PROVIDENTIEL ===
   Les trois systèmes vivent dans s.v4.ext (non validé par validate(), donc assaini par ensureExt() à chaque chargement/import).
   Les annonces et les destins des start-ups sont des fonctions pures de (graine du joueur, période, rang) : pas de tirage dans
   rng(), donc aucun effet sur le reste de la simulation. Tout est traité une fois par « jour » (extrasDay, appelée par step()). */
var extChecked;
function defaultExt(){
 return {salt:((s.seed>>>0)%999983)+17,
  reno:{bucket:-1,cap:60000,taken:[],projects:[],sold:0,profit:0},
  patents:{items:[],earned:0},
  angel:{bucket:-1,cap:500,taken:[],stakes:[],realized:0,wins:0,losses:0}};
}
function ensureExt(){
 if(!extChecked)extChecked=new WeakSet();
 const v=s.v4;
 if(v.ext&&extChecked.has(v.ext))return;
 const d=defaultExt(), src=v.ext&&typeof v.ext==='object'?v.ext:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n):[];
 const takenList=(x,max)=>[...new Set(arr(x,max).map(k=>int(k,0,max-1,-1)).filter(k=>k>=0))];
 const e={salt:int(src.salt,1,2147483647,d.salt)};
 const r=obj(src.reno);
 e.reno={bucket:int(r.bucket,-1,1e9,-1),cap:num(r.cap,1000,1e15,60000),taken:takenList(r.taken,10),
  projects:arr(r.projects,6).filter(p=>p&&typeof p==='object').map(p=>({
   type:int(p.type,0,estateCatalog.length-1,0),paid:num(p.paid,0,1e15,0),works:num(p.works,0,1e15,0),
   start:int(p.start,0,1e10,0),end:int(p.end,0,1e10,0),cond:int(p.cond,1,3,1),luck:num(p.luck,.5,1.2,1),carry:num(p.carry,0,1e15,0)})),
  sold:int(r.sold,0,1e9,0),profit:num(r.profit,-1e15,1e15,0)};
 const pt=obj(src.patents),seen=new Set();
 e.patents={earned:num(pt.earned,0,1e18,0),items:arr(pt.items,80).filter(it=>it&&typeof it==='object').map(it=>{
  const tech=int(it.tech,0,techs.length-1,-1);
  if(tech<0||seen.has(tech))return null;
  seen.add(tech);
  const tiers=new Set();
  return {tech,ready:int(it.ready,0,1e10,0),expires:int(it.expires,0,1e10,0),licences:arr(it.licences,3).filter(l=>l&&typeof l==='object').map(l=>({
   tier:int(l.tier,0,2,0),rival:int(l.rival,-1,s.rivals?s.rivals.length-1:-1,-1),end:int(l.end,0,1e10,0)})).filter(l=>!tiers.has(l.tier)&&tiers.add(l.tier))};
 }).filter(Boolean)};
 const an=obj(src.angel),kinds=['fail','zombie','acq','ipo','mega'];
 e.angel={bucket:int(an.bucket,-1,1e9,-1),cap:num(an.cap,100,1e15,500),taken:takenList(an.taken,8),
  stakes:arr(an.stakes,20).filter(k=>k&&typeof k==='object'&&kinds.includes(k.kind)).map(k=>({
   name:String(k.name??'Start-up').replace(/[\u0000-\u001f<>&"']/g,'').slice(0,40)||'Start-up',sector:int(k.sector,0,7,0),
   amount:num(k.amount,0,1e15,0),equity:int(k.equity,1,40,10),start:int(k.start,0,1e10,0),end:int(k.end,0,1e10,0),
   mult:num(k.mult,0,200,0),kind:k.kind})),
  realized:num(an.realized,-1e15,1e15,0),wins:int(an.wins,0,1e9,0),losses:int(an.losses,0,1e9,0)};
 v.ext=e;extChecked.add(e);
}
const extWorth=()=>{const x=s.v4.ext;return sum(x.reno.projects,p=>p.paid+p.works)+sum(x.angel.stakes,k=>k.amount);};
const hash32=(a,b,c)=>{
 let h=Math.imul(a|0,0x9E3779B1)^Math.imul((b|0)+0x7F4A7C15,0x85EBCA6B)^Math.imul((c|0)+0x165667B1,0xC2B2AE35);
 h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);h^=h>>>15;
 return (h>>>0)/4294967296;
};
const RENO_BUCKET=600, RENO_SLOTS=3, RENO_LISTINGS=5, RENO_BUY_FEE=.06, RENO_SELL_FEE=.05, RENO_GAIN=[0,.12,.20,.29];
const PATENT_FEE=.12, PATENT_REVIEW=240, PATENT_TERM=7200, PATENT_RENEW=.5, LICENCE_TERM=1500, LICENCE_MIN_LEFT=300;
const ANGEL_BUCKET=900, ANGEL_PITCHES=4, ANGEL_MAX=12;
const licenceTiers=[['PME régionale',1],['Groupe industriel',2.6],['Rival concurrent',4]];
const angelPrefix=['Nova','Kali','Orbi','Vita','Terra','Flux','Lumi','Zeno','Axi','Pico','Verda','Sola','Neuro','Mobi','Agri','Cryo','Opti','Hydra','Astra','Syn'];
const angelSuffix=['tech','ly','io','ware','labs','gen','scope','ia','nova','works','mind','grid'];
const angelSpans={fail:[300,900],zombie:[900,1800],acq:[900,2400],ipo:[1500,3600],mega:[2400,4800]};

function extRefresh(){
 ensureExt();
 const e=s.v4.ext, rb=Math.floor(s.t/RENO_BUCKET), ab=Math.floor(s.t/ANGEL_BUCKET);
 if(e.reno.bucket!==rb){e.reno.bucket=rb;e.reno.taken=[];e.reno.cap=Math.max(60000,worth()*.3);}
 if(e.angel.bucket!==ab){e.angel.bucket=ab;e.angel.taken=[];e.angel.cap=Math.max(500,worth()*.004);}
}
const extNotice=(message,tone='info')=>{if(session&&!offlineRunning)notice(message,tone);};

/* ---------- Rénovation-revente ---------- */
const renoRef=type=>properties[type][1]*macro()[3]*(activeEvent()?.[6]||1);
function renoListing(k){
 const e=s.v4.ext, h=n=>hash32(e.salt,e.reno.bucket,k*13+n);
 const pool=estateCatalog.map((_,i)=>i).filter(i=>properties[i][1]<=e.reno.cap&&properties[i][1]>=e.reno.cap*.003).sort((a,b)=>properties[a][1]-properties[b][1]);
 const list=pool.length?pool:[0];
 const type=list[Math.min(list.length-1,Math.floor(Math.pow(h(1),.6)*list.length))];
 const ref=renoRef(type), disc=.62+.22*h(2), cond=1+Math.floor(h(3)*3), lemon=h(4)<.15;
 const luck=lemon?.82+.06*h(5):.97+.09*h(5);
 const ask=round(ref*disc), fee=round(ask*RENO_BUY_FEE), works=round(ref*(.07+.05*cond));
 const dur=Math.round((300+240*cond)*(1+Math.log10(Math.max(1,properties[type][1]/20000))*.2));
 const mid=round(ref*(1+RENO_GAIN[cond])*.99*(1-RENO_SELL_FEE));
 return {k,type,ref,disc,cond,luck,ask,fee,works,dur,total:ask+fee+works,mid};
}
const renoSalePrice=p=>round(renoRef(p.type)*(1+RENO_GAIN[p.cond])*p.luck);
const renoNet=p=>round(renoSalePrice(p)*(1-RENO_SELL_FEE));

/* ---------- Brevets & licences ---------- */
const patentItem=t=>s.v4.ext.patents.items.find(x=>x.tech===t);
const patentStatus=it=>!it?'none':it.ready>s.t?'review':it.expires>s.t?'granted':'expired';
const royaltyDay=(tech,tier)=>round(techs[tech][1]*.0003*licenceTiers[tier][1]*macro()[1]);
const patentLeader=()=>{
 let best=-1;
 s.rivals.forEach((r,i)=>{if(!r.failed&&(best<0||rivalValue(r)>rivalValue(s.rivals[best])))best=i;});
 return best;
};
const licenceActive=l=>l.end>s.t;
const patentPerDay=()=>sum(s.v4.ext.patents.items,it=>patentStatus(it)==='granted'?sum(it.licences.filter(licenceActive),l=>royaltyDay(it.tech,l.tier)):0);

/* ---------- Investisseur providentiel ---------- */
function angelFate(q,r,u){
 const pZ=.15,pA=.07+.13*q,pU=.012+.05*q,pM=.003+.007*q;
 let c=0;
 if(r<(c+=pM))return ['mega',25+45*u];
 if(r<(c+=pU))return ['ipo',6+10*u];
 if(r<(c+=pA))return ['acq',1.4+1.6*u];
 if(r<(c+=pZ))return ['zombie',.4+.7*u];
 return ['fail',u<.25?u*.4:0];
}
function angelPitch(k){
 const e=s.v4.ext, h=n=>hash32(e.salt+7919,e.angel.bucket,k*17+n);
 const q=h(1), sector=Math.floor(h(2)*8);
 const raw=angelPrefix[Math.floor(h(3)*angelPrefix.length)]+angelSuffix[Math.floor(h(4)*angelSuffix.length)];
 const ask=round(e.angel.cap*(.6+.9*h(5))), equity=Math.round(8+17*h(6));
 const signal=n=>clip(Math.round(1+4*clip(q+(h(7+n)-.5)*.5,0,1)),1,5);
 const [kind,mult]=angelFate(q,h(11),h(12));
 const [lo,hi]=angelSpans[kind];
 return {k,sector,name:raw[0].toUpperCase()+raw.slice(1),ask,equity,valuation:round(ask*100/equity),
  team:signal(0),market:signal(1),product:signal(2),kind,mult:Math.round(mult*100)/100,span:Math.round(lo+(hi-lo)*h(13))};
}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const angelStage=k=>{const t=s.t-k.start;return t<600?'Amorçage':t<1500?'Série A':t<2700?'Série B':'Pré-introduction';};

/* ---------- Traitement quotidien ---------- */
function extrasDay(){
 extRefresh();
 const e=s.v4.ext;
 for(const p of e.reno.projects){
  const c=round(renoRef(p.type)*.0006);
  p.carry=round(p.carry+c);
  if(!spend(c))s.taxDue=Math.min(LIMIT,s.taxDue+c);
 }
 for(const it of e.patents.items){
  if(patentStatus(it)==='expired'&&it.licences.length){
   it.licences=[];log('Brevet expiré',techs[it.tech][0]+' tombe dans le domaine public : les licences prennent fin.','info');
  }
  it.licences=it.licences.filter(l=>{
   if(!licenceActive(l)){log('Licence terminée',techs[it.tech][0]+' · '+licenceTiers[l.tier][0]+'. Tu peux la renégocier.','info');return false;}
   if(l.tier===2){
    const r=s.rivals[l.rival];
    if(!r||r.failed){log('Licence résiliée',techs[it.tech][0]+' : le concurrent licencié a disparu.','info');return false;}
   }
   return true;
  });
  if(patentStatus(it)!=='granted')continue;
  for(const l of it.licences){
   const pay=royaltyDay(it.tech,l.tier);
   give(pay);e.patents.earned=Math.min(1e18,e.patents.earned+pay);
   journal('Royalties',pay,techs[it.tech][0]+' · '+licenceTiers[l.tier][0]);
   if(l.tier===2){const r=s.rivals[l.rival];r.biz=clip(r.biz*1.0012+pay*3,0,LIMIT);} /* le licencié concurrent progresse de ~0,12 % par jour */
  }
 }
 const left=[];
 for(const k of e.angel.stakes){
  if(k.end>s.t){left.push(k);continue;}
  const payout=round(k.amount*k.mult), gain=round(payout-k.amount);
  transferIn(payout);
  if(gain>0){s.stats.earned=Math.min(LIMIT,s.stats.earned+gain);e.angel.wins++;}else e.angel.losses++;
  e.angel.realized=round(e.angel.realized+gain);
  journal('Sortie de participation',payout,k.name);
  const text={fail:['Start-up en faillite',k.name+' dépose le bilan : '+compact(k.amount)+' perdus.','bad'],
   zombie:['Sortie décevante',k.name+' est revendue '+compact(payout)+' (×'+k.mult.toFixed(2)+').','info'],
   acq:['Rachat de participation',k.name+' est rachetée : '+compact(payout)+' (×'+k.mult.toFixed(1)+').','good'],
   ipo:['Introduction en bourse',k.name+' entre en Bourse : '+compact(payout)+' (×'+k.mult.toFixed(1)+').','good'],
   mega:['Licorne',k.name+' devient une licorne : '+compact(payout)+' (×'+k.mult.toFixed(0)+').','good']}[k.kind];
  log(text[0]+' · '+k.name,text[1],text[2]);
  extNotice(text[0]+' · '+text[1],text[2]);
 }
 e.angel.stakes=left;
}

/* ---------- Actions ---------- */
Object.assign(actions,{
 renoBuy:(k,bucket)=>{
  extRefresh();
  const e=s.v4.ext.reno;
  if(bucket!==e.bucket)throw Error('Les annonces viennent d’être renouvelées. Vérifie les nouvelles offres.');
  if(!Number.isInteger(k)||k<0||k>=RENO_LISTINGS)throw Error('Annonce introuvable.');
  if(e.taken.includes(k))throw Error('Cette annonce n’est plus disponible.');
  const sn=renoSniped(k);if(sn)throw Error(sn.by+' vient d’acheter ce bien.');
  if(e.projects.length>=RENO_SLOTS)throw Error('Tous tes chantiers sont occupés ('+RENO_SLOTS+' maximum). Revends un bien terminé.');
  const l=renoListing(k);
  requireCash(l.total);
  e.taken.push(k);
  e.projects.push({type:l.type,paid:l.ask+l.fee,works:l.works,start:s.t,end:s.t+l.dur,cond:l.cond,luck:Math.round(l.luck*1e4)/1e4,carry:0});
  log('Chantier lancé',properties[l.type][0]+' acheté '+compact(l.ask)+' · travaux '+compact(l.works)+' · '+secondsLabel(l.dur)+'.','info');
 },
 renoSell:i=>{
  ensureExt();
  const e=s.v4.ext.reno,p=e.projects[i];
  if(!p)throw Error('Chantier introuvable.');
  if(p.end>s.t)throw Error('Les travaux ne sont pas terminés.');
  const net=renoNet(p), profit=round(net-(p.paid+p.works+p.carry));
  transferIn(net);
  if(profit>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+profit);
  e.sold++;e.profit=round(e.profit+profit);e.projects.splice(i,1);
  journal('Revente immobilière',net,properties[p.type][0]);
  log(profit>=0?'Revente réussie':'Revente à perte',properties[p.type][0]+' · '+(profit>=0?'+':'')+compact(profit)+(p.luck<.9?' (vices cachés)':'')+'.',profit>=0?'good':'bad');
 },
 patentFile:i=>{
  extRefresh();
  if(!Number.isInteger(i)||i<0||i>=techs.length||!s.tech[i])throw Error('Termine d’abord cette recherche.');
  const it=patentItem(i),st=patentStatus(it);
  if(st==='review'||st==='granted')throw Error('Ce brevet est déjà déposé.');
  const fee=round(techs[i][1]*PATENT_FEE*(it?PATENT_RENEW:1));
  requireCash(fee);
  const next={tech:i,ready:s.t+(it?0:PATENT_REVIEW),expires:s.t+(it?0:PATENT_REVIEW)+PATENT_TERM,licences:[]};
  if(it)Object.assign(it,next);else s.v4.ext.patents.items.push(next);
  log(it?'Brevet renouvelé':'Brevet déposé',techs[i][0]+(it?' · protégé '+secondsLabel(PATENT_TERM)+'.':' · examen en cours ('+secondsLabel(PATENT_REVIEW)+').'),'info');
 },
 patentLicense:(i,j)=>{
  extRefresh();
  const it=patentItem(i);
  if(patentStatus(it)!=='granted')throw Error('Le brevet n’est pas encore délivré.');
  if(!licenceTiers[j])throw Error('Licencié inconnu.');
  if(it.licences.some(l=>l.tier===j&&licenceActive(l)))throw Error('Cette licence est déjà active.');
  if(it.expires-s.t<LICENCE_MIN_LEFT)throw Error('Le brevet expire trop tôt : renouvelle-le d’abord.');
  let rival=-1;
  if(j===2){rival=patentLeader();if(rival<0)throw Error('Aucun concurrent disponible.');}
  const bonus=royaltyDay(i,j)*10;
  give(bonus);journal('Signature de licence',bonus,techs[i][0]+' · '+licenceTiers[j][0]);
  it.licences=it.licences.filter(l=>l.tier!==j);
  it.licences.push({tier:j,rival,end:Math.min(it.expires,s.t+LICENCE_TERM)});
  log('Licence signée',techs[i][0]+' · '+licenceTiers[j][0]+(rival>=0?' ('+rivalName(rival)+')':'')+' · prime '+compact(bonus)+'.','good');
 },
 angelInvest:(k,bucket)=>{
  extRefresh();
  const e=s.v4.ext.angel;
  if(bucket!==e.bucket)throw Error('Les dossiers viennent d’être renouvelés. Vérifie les nouveaux projets.');
  if(!Number.isInteger(k)||k<0||k>=ANGEL_PITCHES)throw Error('Dossier introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà tranché sur ce dossier.');
  if(e.stakes.length>=ANGEL_MAX)throw Error('Tu suis déjà '+ANGEL_MAX+' participations. Attends une sortie.');
  const p=angelPitch(k);
  requireCash(p.ask);
  e.taken.push(k);
  e.stakes.push({name:p.name,sector:p.sector,amount:p.ask,equity:p.equity,start:s.t,end:s.t+p.span,mult:p.mult,kind:p.kind});
  log('Participation acquise',p.name+' · '+compact(p.ask)+' pour '+p.equity+' % du capital.','info');
 }
});

/* ---------- Pages ---------- */
function flipPage(){
 extRefresh();
 const e=s.v4.ext.reno, nextIn=RENO_BUCKET-(s.t%RENO_BUCKET);
 const listings=[...Array(RENO_LISTINGS).keys()].map(renoListing);
 const full=e.projects.length>=RENO_SLOTS;
 const projects=e.projects.length?'<h2 class="section">Chantiers en cours</h2>'+cards(e.projects.map((p,i)=>{
  const done=p.end<=s.t, ref=renoRef(p.type), top=ref*(1+RENO_GAIN[p.cond]), basis=p.paid+p.works+p.carry;
  const estimate=done?exact(renoNet(p)):exact(round(top*.82*(1-RENO_SELL_FEE)))+' à '+exact(round(top*1.06*(1-RENO_SELL_FEE)));
  return '<article class="card catalog-card estate-card">'+estateImage(p.type,properties[p.type][0])+'<div class="estate-card-content"><h3>'+esc(properties[p.type][0])+'</h3>'+metrics([
   ['Statut',done?'Travaux terminés':'Travaux · '+secondsLabel(p.end-s.t)+' restantes'],['Inspection',done?(p.luck<.9?'<span class="bad">Vices cachés détectés</span>':'<span class="good">Bon état</span>'):'Après les travaux'],
   ['Coût de revient',exact(round(basis))],['Dont frais de portage',exact(round(p.carry))],['Revente nette estimée',estimate],
   ['Résultat estimé',done?'<span class="'+(renoNet(p)>=basis?'good':'bad')+'">'+exact(round(renoNet(p)-basis))+'</span>':'À l’issue des travaux']])
   +'<div class="actions">'+button('Revendre','renoSell',i,0,!done,'primary')+'</div></div></article>';
 }))+'':'';
 return heading('Rénovation-revente','Achète un bien décoté, fais les travaux, puis revends au bon moment. Le prix suit le cycle immobilier, tu paies des frais de portage tant que le bien n’est pas vendu, et environ une annonce sur sept cache des vices que l’on ne découvre qu’à la fin du chantier.')
  +'<div class="tiles">'+tile('Chantiers',e.projects.length+' / '+RENO_SLOTS)+tile('Reventes réalisées',e.sold)+tile('Résultat cumulé',compact(e.profit),e.profit<0?'bad':'good')+tile('Nouvelles annonces dans',secondsLabel(nextIn))+'</div>'
  +projects+'<h2 class="section">Biens décotés disponibles</h2>'
  +cards(listings.map(l=>{
   const taken=e.taken.includes(l.k), sn=renoSniped(l.k), margin=l.mid-l.total;
   return '<article class="card catalog-card estate-card">'+estateImage(l.type,properties[l.type][0])+'<div class="estate-card-content"><h3>'+esc(properties[l.type][0])+'</h3>'+metrics([
    ['Prix demandé',exact(l.ask)],['Décote sur le marché','<span class="good">'+Math.round((1-l.disc)*100)+' %</span>'],['Frais d’acquisition',exact(l.fee)],
    ['Travaux',exact(l.works)+' · niveau '+l.cond+' / 3'],['Durée du chantier',secondsLabel(l.dur)],['Mise totale',exact(l.total)],
    ...(renoHot(l.k)?[['Concurrence','<span class="bad">Très convoité</span>']]:[]),['Revente nette estimée',exact(l.mid)],['Marge estimée','<span class="'+(margin>=0?'good':'bad')+'">'+exact(round(margin))+'</span>']])
    +'<div class="actions">'+button(taken?'Déjà acheté':sn?'Pris par '+sn.by:'Acheter et lancer les travaux','renoBuy',l.k,e.bucket,taken||!!sn||full||s.cash<l.total,'primary')+'</div></div></article>';
  }));
}
function angelPage(){
 extRefresh();
 const e=s.v4.ext.angel, nextIn=ANGEL_BUCKET-(s.t%ANGEL_BUCKET);
 const pitches=[...Array(ANGEL_PITCHES).keys()].map(angelPitch);
 const open=e.stakes.length?'<h2 class="section">Participations en cours</h2><div class="table"><table><thead><tr><th>Start-up</th><th>Secteur</th><th>Mise</th><th>Capital</th><th>Stade</th></tr></thead><tbody>'
  +e.stakes.map(k=>'<tr><td>'+esc(k.name)+'</td><td>'+esc(sectors[k.sector])+'</td><td>'+exact(k.amount)+'</td><td>'+k.equity+' %</td><td>'+angelStage(k)+'</td></tr>').join('')+'</tbody></table></div>':'';
 return heading('Investisseur providentiel','Finance de jeunes entreprises avant tout le monde. La plupart échouent, quelques-unes sont rachetées ou entrent en Bourse, de très rares licornes multiplient la mise. Juge l’équipe, le marché et le produit : les notes sont des indices, pas des certitudes.')
  +'<div class="tiles">'+tile('Participations',e.stakes.length+' / '+ANGEL_MAX)+tile('Capital engagé',compact(sum(e.stakes,k=>k.amount)))
  +tile('Résultat réalisé',compact(e.realized),e.realized<0?'bad':'good')+tile('Sorties gagnantes',e.wins+' / '+(e.wins+e.losses))+tile('Nouveaux dossiers dans',secondsLabel(nextIn))+'</div>'
  +open+'<h2 class="section">Dossiers du moment</h2>'
  +cards(pitches.map(p=>{
   const taken=e.taken.includes(p.k);
   return '<article class="card catalog-card"><small>'+esc(sectors[p.sector])+'</small><h3>'+esc(p.name)+'</h3>'+metrics([
    ['Équipe','<span class="stars">'+stars(p.team)+'</span>'],['Marché','<span class="stars">'+stars(p.market)+'</span>'],['Produit','<span class="stars">'+stars(p.product)+'</span>'],
    ['Ticket demandé',exact(p.ask)],['Part du capital',p.equity+' %'],['Valorisation implicite',compact(p.valuation)]])
    +'<div class="actions">'+button(taken?'Dossier traité':'Investir','angelInvest',p.k,e.bucket,taken||e.stakes.length>=ANGEL_MAX||s.cash<p.ask,'primary')+'</div></article>';
  }));
}
function patentsPage(){
 extRefresh();
 const e=s.v4.ext.patents, done=techs.map((_,i)=>i).filter(i=>s.tech[i]), own=listingMode==='owned';
 const active=e.items.filter(it=>patentStatus(it)==='granted'), contracts=sum(active,it=>it.licences.filter(licenceActive).length);
 const [rows,pager]=filterList(own?done.filter(i=>patentItem(i)):done,i=>techs[i][0]);
 const rival=patentLeader();
 return heading('Brevets & licences','Dépose un brevet sur tes technologies terminées, puis concède des licences pour toucher des royalties chaque jour. Les royalties suivent la conjoncture. Licencier ton plus grand rival rapporte plus, mais le renforce (environ +0,12 % de ses activités par jour).')
  +'<div class="tiles">'+tile('Brevets en vigueur',active.length)+tile('Licences actives',contracts)+tile('Royalties / jour',compact(patentPerDay()))+tile('Royalties cumulées',compact(e.earned))+'</div>'
  +filters([['owned','Mes brevets']])
  +(done.length?'':'<div class="card section"><p>Termine une recherche dans le laboratoire pour pouvoir la breveter.</p>'+jump('Laboratoire','research')+'</div>')
  +'<div class="section">'+cards(rows.map(i=>{
   const it=patentItem(i), st=patentStatus(it);
   const label={none:'Non breveté',review:'Examen · '+(it?secondsLabel(it.ready-s.t):''),granted:'Délivré · '+(it?secondsLabel(it.expires-s.t):'')+' restantes',expired:'Expiré'}[st];
   const fee=round(techs[i][1]*PATENT_FEE*(st==='expired'?PATENT_RENEW:1));
   const tiers=st==='granted'?licenceTiers.map(([name],j)=>{
    const l=it.licences.find(x=>x.tier===j&&licenceActive(x));
    const who=j===2&&rival>=0?' ('+esc(rivalName(l?l.rival:rival))+')':'';
    return '<p>'+esc(name)+who+' · <span class="good">'+compact(royaltyDay(i,j))+' / jour</span> '
     +(l?'<small class="muted">actif · '+secondsLabel(l.end-s.t)+'</small>':button('Concéder','patentLicense',i,j,it.expires-s.t<LICENCE_MIN_LEFT||(j===2&&rival<0)))+'</p>';
   }).join(''):'';
   return '<article class="card catalog-card"><h3>'+esc(techs[i][0])+'</h3>'+metrics([['Statut',label],['Coût du '+(st==='expired'?'renouvellement':'dépôt'),exact(fee)],['Royalties de base / jour',compact(royaltyDay(i,0))]])
    +tiers+'<div class="actions">'+(st==='none'||st==='expired'?button((st==='expired'?'Renouveler':'Déposer un brevet')+' · '+compact(fee),'patentFile',i,0,s.cash<fee,'primary'):'')+'</div></article>';
  }))+'</div>'+pager;
}
tabs.push(['flip','Rénovation-revente','⌂'],['angel','Investisseur providentiel','✦'],['patents','Brevets & licences','§']);
pages.flip=flipPage;pages.angel=angelPage;pages.patents=patentsPage;
navGroups[1][1].splice(navGroups[1][1].indexOf('sidehustle')+1,0,'flip');
navGroups[2][1].splice(navGroups[2][1].indexOf('crypto')+1,0,'angel');
navGroups[3][1].splice(navGroups[3][1].indexOf('research')+1,0,'patents');

/* Les pages de ces trois systèmes se rafraîchissent toutes les ~5 s simulées (fin de chantier, nouvelles annonces, brevets délivrés) */
let lastExtPaint=-99;
const _refreshLive=refreshLive;
refreshLive=function(){
 if(['flip','angel','patents','rivalry','tenders','margin','auction','media','distress','trade','studio'].includes(tab)&&s.t-lastExtPaint>=5){lastExtPaint=s.t;render(true);return;}
 _refreshLive();
};

/* Icônes du menu : un trait de 1,7 px, mêmes proportions, couleur héritée du texte. */
const NAV_ICONS={
 home:'<path d="M4 11 12 4l8 7"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
 dashboard:'<rect x="4" y="4" width="7" height="8" rx="1"/><rect x="13" y="4" width="7" height="5" rx="1"/><rect x="13" y="11" width="7" height="9" rx="1"/><rect x="4" y="14" width="7" height="6" rx="1"/>',
 empire:'<path d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16 9 4.5 9-4.5"/>',
 alerts:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 work:'<rect x="3.5" y="8" width="17" height="11.5" rx="1.5"/><path d="M9 8V6.2c0-.9.7-1.7 1.7-1.7h2.6c1 0 1.7.8 1.7 1.7V8"/><path d="M3.5 13.5h17"/>',
 sidehustle:'<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
 flip:'<path d="M4 12 12 5l8 7"/><path d="M6 11v8h5"/><path d="M16.5 14v6M13.5 17h6"/>',
 business:'<rect x="5" y="4" width="10" height="16.5" rx="1"/><path d="M15 9.5h4v11h-4"/><path d="M8 8.5h4M8 12.5h4M8 16.5h4"/>',
 owned:'<rect x="4" y="5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16"/><path d="m9 14.8 2 2 4-4"/>',
 staff:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="10" r="2.3"/><path d="M16 14.5a4.5 4.5 0 0 1 5 4.5"/>',
 logistics:'<path d="M3 7h11v9.5H3z"/><path d="M14 10h4l3 3v3.5h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 stock:'<path d="M3.5 20h17"/><path d="m5 16 4-5 3 3 6-8"/><path d="M14.5 6H19v4.5"/>',
 crypto:'<path d="M12 3.5 19.5 8v8L12 20.5 4.5 16V8z"/><path d="M12 8.5v7M9 12h6"/>',
 angel:'<path d="M12 20.5v-8"/><path d="M12 12.5c0-4 3-6.5 7.5-6.5 0 4.2-2.5 6.5-7.5 6.5z"/><path d="M12 16c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
 estate:'<rect x="4" y="9" width="6" height="11.5"/><rect x="12" y="4" width="8" height="16.5"/><path d="M15 8h2M15 12h2M15 16h2M7 13v0"/>',
 bank:'<path d="M3.5 9 12 4l8.5 5z"/><path d="M6 11v6.5M10 11v6.5M14 11v6.5M18 11v6.5"/><path d="M4 20h16"/>',
 accounts:'<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
 world:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c3.2 3 3.2 14 0 17M12 3.5c-3.2 3-3.2 14 0 17"/>',
 holding:'<rect x="9" y="3.5" width="6" height="4" rx=".8"/><rect x="3.5" y="16.5" width="6" height="4" rx=".8"/><rect x="14.5" y="16.5" width="6" height="4" rx=".8"/><path d="M12 7.5v4.5M6.5 16.5V12h11v4.5"/>',
 research:'<path d="M9.5 3.5h5"/><path d="M10.5 3.5v6L5 19a1.3 1.3 0 0 0 1.1 2h11.8A1.3 1.3 0 0 0 19 19l-5.5-9.5v-6"/><path d="M8 15h8"/>',
 patents:'<path d="M6 3.5h9l3.5 3.5v10.5H6z"/><path d="M15 3.5V7h3.5"/><path d="M9 11h6M9 14h4"/><circle cx="17" cy="19" r="2.2"/>',
 luxury:'<path d="M6.5 4.5h11l3.5 5-9 10.5L3 9.5z"/><path d="M3 9.5h18M9.5 4.5 8 9.5l4 10.5M14.5 4.5 16 9.5 12 20"/>',
 rank:'<path d="M4 20.5h16"/><rect x="4.5" y="12" width="4.5" height="8.5"/><rect x="9.8" y="6" width="4.5" height="14.5"/><rect x="15.1" y="14" width="4.5" height="6.5"/>',
 news:'<path d="M4 6.5h13v13H6a2 2 0 0 1-2-2z"/><path d="M17 9.5h3v8a2 2 0 0 1-2 2"/><path d="M7.5 10h6M7.5 13.5h6"/>',
 achievements:'<path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8z"/>',
 settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
const svgIcon=(paths,size=18)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
const navIcon=(key,fallback='')=>NAV_ICONS[key]?svgIcon(NAV_ICONS[key]):esc(fallback);
const ICON_PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>';


