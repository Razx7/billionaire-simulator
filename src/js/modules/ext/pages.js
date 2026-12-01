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

