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


