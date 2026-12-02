/* === Rangement interne de trois pages ===
   Mes sociétés : liste à gauche, détail de la société choisie à droite (au lieu du panneau d'abord, de la liste ensuite).
   Production : une section par étape de la chaîne, au lieu de quatre colonnes dont trois vides.
   Recherche : filtres par catégorie, résultats en deux colonnes. */
/* Production, Vue Empire et alertes ouvraient le Catalogue : elles ouvrent maintenant la société choisie dans Mes sociétés */
actions.focusFirm=i=>{activeCompany=i;companyTab='overview';navigate(tabIndex('owned'));};
actions.companyPanel=(i)=>{
 activeCompany=i;companyTab='overview';render(true);
 if(matchMedia('(max-width:950px)').matches)$('company-panel')?.scrollIntoView({behavior:'smooth'});
};
function ownedCompaniesPage(){
 const owned=v3Owned();
 if(!owned.length)return heading('Mes sociétés','Aucune société créée pour le moment.')+jump('Ouvrir le catalogue','business',true);
 if(!s.businesses[activeCompany])activeCompany=owned[0];
 const fin=owned.map(i=>[i,businessFinance(s.businesses[i],i)]);
 const net=sum(fin,([,f])=>f.net), revenue=sum(fin,([,f])=>f.revenue), deficits=fin.filter(([,f])=>f.net<0).length;
 const staff=sum(owned,i=>s.businesses[i].staff.length), seats=sum(owned,i=>maxTeam(s.businesses[i]));
 const q=catalogFilter.trim().toLocaleLowerCase('fr');
 const rows=fin.filter(([i,f])=>{
  const b=s.businesses[i];
  if(q&&!(businessName(b,i)+' '+place(b.office.country).name+' '+sectors[companies[i].sector]).toLocaleLowerCase('fr').includes(q))return false;
  if(fleetFilter==='profit'&&f.net<=0)return false;
  if(fleetFilter==='loss'&&f.net>=0)return false;
  if(fleetFilter==='debt'&&b.office.loan<=0)return false;
  if(fleetFilter==='hiring'&&b.staff.length>=maxTeam(b))return false;
  return true;
 });
 return heading('Mes sociétés','Choisis une société dans la liste pour la gérer : développement, prix, investissements, finances et salariés.')
  +'<div class="tiles">'+tile('Sociétés',owned.length)+tile('Chiffre d’affaires / s',compact(revenue))+tile('Résultat net / s',compact(net),net<0?'bad':'good')+tile('Salariés',staff+' / '+seats)+tile('En déficit',deficits,deficits?'bad':'')+'</div>'
  +coOverview(owned)
  +'<div class="filterbar">'+entry('Rechercher','catalogSearch',catalogFilter,'search')
  +select('Filtre','fleetFilter',[['all','Toutes'],['profit','Rentables'],['loss','En déficit'],['debt','Avec crédit'],['hiring','Postes ouverts']],fleetFilter)+'<small>'+rows.length+' sur '+owned.length+'</small></div>'
  +'<div class="master-detail"><section class="card md-list" aria-label="Liste des sociétés">'
  +(rows.length?rows.map(([i,f])=>{
   const b=s.businesses[i];
   return '<button class="md-row'+(i===activeCompany?' selected':'')+'" data-action="companyPanel" data-i="'+i+'" data-j="0"'+(i===activeCompany?' aria-current="true"':'')+'>'
    +'<span class="md-name"><strong>'+esc(businessName(b,i))+'</strong><small>'+esc(place(b.office.country).name)+' · niveau '+b.level+' · '+b.staff.length+' / '+maxTeam(b)+' salariés</small></span>'
    +'<span class="md-fig '+(f.net<0?'bad':'good')+'">'+compact(f.net)+' / s</span>'
    +'<progress max="100" value="'+Math.round(b.stress)+'" aria-label="Stress"></progress></button>';
  }).join(''):'<p class="muted">Aucune société ne correspond à ce filtre.</p>')
  +'</section><div class="md-detail">'+companyDetailPanel(activeCompany)+'</div></div>';
}
function supplyPage(){
 ensureV4();
 const chains=s.businesses.map((b,i)=>b?[b,i]:null).filter(Boolean);
 const disrupt=activeDisruption();
 const stageNames=['Stade 0 · Extraction & Agriculture','Stade 1 · Composants & Transformation','Stade 2 · Industrie & Énergie','Stade 3 · Distribution & Services'];
 const info=chains.map(([b,i])=>{
  const linked=supplyLink(b,i), f=businessFinance(b,i);
  return {b,i,f,linked,hasSupplier:b.office.supplier>=0,bottleneck:(industrial(i)&&!linked)||f.blockedSupply||b.office.inventory>=4800,st:stage(i)};
 });
 const empty=[0,1,2,3].filter(st=>!info.some(n=>n.st===st));
 const node=n=>{
  const {b,i,f}=n;
  return '<article class="flow-node '+(n.bottleneck?'bottleneck':n.linked?'healthy':'')+'"><div class="flow-node-head"><strong>'+esc(businessName(b,i))+'</strong><small>'+countryLabel(b.office.country)+' · niveau '+b.level+'</small></div>'
   +metrics([['Stock',b.office.inventory+' / 5000'],['Débit / s',compact(f.revenue)]])
   +'<div class="flow-pipe">'+(n.linked?ico('ok')+'Alimenté par '+esc(businessName(s.businesses[b.office.supplier],b.office.supplier)):n.hasSupplier?ico('distress')+'Rupture de stock amont':industrial(i)?ico('bolt')+'Approvisionnement externe (+coût)':ico('ok')+'Flux autonome')+'</div>'
   +(f.blockedSupply?'<div class="flow-pipe bad">⛔ Blocus régional</div>':'')
   +'<div class="actions">'+button('Configurer','focusFirm',i)+'</div></article>';
 };
 return heading('Production & chaîne de valeur','Suis tes flux logistiques, repère les goulots d’étranglement et relie tes sociétés industrielles à des fournisseurs internes pour réduire leurs coûts.')
  +(disrupt?'<div class="card" style="border-color:var(--red);margin-bottom:14px"><strong class="bad">Incident logistique mondial :</strong> '+esc(disrupt.label)+' — '+Math.max(0,disrupt.until-s.t)+' s restantes. Les chaînes passant par cette région subissent une pénalité de débit.</div>':'')
  +(chains.length?'<div class="tiles">'+tile('Sociétés en chaîne',chains.length)+tile('Débit total / s',compact(sum(info,n=>n.f.revenue)))+tile('Flux sains',info.filter(n=>!n.bottleneck).length,'good')+tile('Goulots',info.filter(n=>n.bottleneck).length,info.some(n=>n.bottleneck)?'bad':'')+tile('Stades couverts',(4-empty.length)+' / 4')+'</div>'
   +'<div class="flow-stages section">'+[0,1,2,3].filter(st=>info.some(n=>n.st===st)).map(st=>{
    const nodes=info.filter(n=>n.st===st);
    return '<section class="flow-stage"><div class="flow-stage-head"><h2>'+stageNames[st]+'</h2><span class="pill">'+nodes.length+' société'+(nodes.length>1?'s':'')+'</span>'+(nodes.some(n=>n.bottleneck)?'<span class="pill bad">'+nodes.filter(n=>n.bottleneck).length+' goulot(s)</span>':'')+'</div><div class="flow-grid">'+nodes.map(node).join('')+'</div></section>';
   }).join('')+'</div>'
   +(empty.length?'<p class="muted section">Aucune société au'+(empty.length>1?'x':'')+' '+(empty.length>1?'stades':'stade')+' '+empty.join(', ')+'. Une chaîne complète, de l’extraction à la distribution, permet de relier tes sociétés industrielles à un fournisseur interne.</p>':'')
  :'<div class="card"><p class="muted">Aucune société opérationnelle. Crée des entreprises d’extraction (stade 0) et de transformation (stades 1 et 2) pour bâtir ta chaîne de valeur.</p>'+jump('Créer une entreprise','business',true)+'</div>')
  +'<h2 class="section">Répertoire détaillé des flux</h2>'
  +(chains.length?'<div class="table"><table><thead><tr><th>Entreprise</th><th>Stade</th><th>Stock</th><th>Fournisseur</th><th>Exportation</th><th></th></tr></thead><tbody>'
   +chains.map(([b,i])=>'<tr><td>'+esc(businessName(b,i))+'</td><td>'+stage(i)+'</td><td>'+b.office.inventory+'</td><td>'
    +(b.office.supplier>=0&&s.businesses[b.office.supplier]?esc(businessName(s.businesses[b.office.supplier],b.office.supplier)):'Marché externe')+'</td><td>'
    +(b.office.exportTo>=0?countryLabel(b.office.exportTo):'National')+'</td><td>'+button('Gérer','focusFirm',i)+'</td></tr>').join('')+'</tbody></table></div>':'');
}
let searchCat=0;
const SEARCH_CATS=['Tout','Pages','Sociétés','Immobilier','Titres','Technologies','Métiers','Luxe'];
function searchKind(it){
 const [,meta,act]=it;
 if(meta==='Menu')return 1;
 if(act==='navigateAsset')return 4;
 if(meta==='Immobilier')return 3;
 if(meta==='Technologie')return 5;
 if(meta==='Carrière & Freelance')return 6;
 if(meta==='Luxe')return 7;
 return 2;
}
actions.searchCat=i=>{searchCat=i;searchPage=0;render();};
function searchCenter(){
 const q=searchQuery.trim().toLocaleLowerCase('fr');
 const all=globalItems().filter(([name,meta])=>name&&(!q||(name+' '+meta).toLocaleLowerCase('fr').includes(q)));
 const counts=SEARCH_CATS.map((_,k)=>k===0?all.length:all.filter(it=>searchKind(it)===k).length);
 const items=searchCat?all.filter(it=>searchKind(it)===searchCat):all;
 const size=24, total=Math.max(1,Math.ceil(items.length/size));
 searchPage=clip(searchPage,0,total-1);
 const rows=items.slice(searchPage*size,(searchPage+1)*size).map(it=>{
  const [name,meta,act,a,b]=it;
  const label=searchKind(it)===1?'Page · '+(hubOfTab(tabs[a][0])?.[1]||''):meta;
  return '<button class="result-row" data-action="'+act+'" data-i="'+a+'" data-j="'+(b||0)+'"><strong>'+esc(name)+'</strong><small>'+esc(label)+'</small></button>';
 });
 return heading('Recherche globale','Accès direct aux pages, sociétés, biens immobiliers, titres, technologies, métiers et objets de luxe.')
  +'<div class="search-box">'+entry('Rechercher dans tout le jeu','globalSearchInput',searchQuery,'search','placeholder="Boulangerie, ETF, villa, robotique…" autocomplete="off"')+'</div>'
  +'<div class="chips" role="group" aria-label="Catégories">'+SEARCH_CATS.map((c,k)=>'<button class="chip'+(k===searchCat?' on':'')+'" data-action="searchCat" data-i="'+k+'" data-j="0">'+c+'<small>'+counts[k]+'</small></button>').join('')+'</div>'
  +(rows.length?'<div class="results">'+rows.join('')+'</div>':'<div class="card"><p>Aucun résultat pour « '+esc(searchQuery)+' ».</p></div>')
  +(total>1?'<div class="filterbar">'+button('Précédent','searchPage',-1,0,searchPage===0)+'<small>Page '+(searchPage+1)+' / '+total+' · '+items.length+' résultats</small>'+button('Suivant','searchPage',1,0,searchPage+1>=total)+'</div>':'');
}


