/* === Rangement interne, suite : Employés, Catalogue des entreprises, Recherche (technologies), Banque, relevé des opérations ===
   Les listes de 80 à 106 cartes hautes deviennent des tableaux de 20 lignes ; la page Employés montre l'équipe avant le recrutement ;
   la page Banque range ses blocs sous deux titres (épargne, crédit) et ne répète plus le relevé, déjà présent dans Comptabilité. */
const tabLabel=id=>{const t=tabs.find(x=>x[0]===id);return t?t[1]:id;};
function statement(){
 return '<section class="card section"><h2>Relevé des opérations</h2>'+(s.ledger.length?'<div class="table"><table><thead><tr><th>Jour</th><th>Opération</th><th>Montant</th><th>Détail</th></tr></thead><tbody>'+
   [...s.ledger].reverse().slice(0,24).map(([t,k,a,d])=>'<tr><td>'+(Math.floor(t/DAY)+1)+'</td><td>'+esc(k)+'</td><td class="'+(a<0?'bad':'good')+'">'+compact(a)+'</td><td>'+esc(tabLabel(d))+'</td></tr>').join('')+'</tbody></table></div>':
   '<p>Les opérations apparaîtront après le premier encaissement ou paiement.</p>')+'</section>';
}
function employeePageV3(){
 const owned=v3Owned();
 if(!owned.length)return heading('Ressources humaines','Crée une société pour recruter des salariés.')+jump('Catalogue des entreprises','business',true);
 if(!s.businesses[staffIndex])staffIndex=owned[0];
 const i=staffIndex, b=s.businesses[i], o=b.office, base=companies[i].price;
 const salaryFor=e=>base/2300*roles[e.role].pay*(1+(e.premium?.22:0)+Math.min(e.xp,1000)/8500)*workerRate(e)*place(o.country).wage;
 const n=b.staff.length, payroll=sum(b.staff,salaryFor);
 const q=catalogFilter.trim().toLocaleLowerCase('fr');
 const filtered=b.staff.map((e,j)=>[e,j]).filter(([e])=>!q||(e.name+' '+roles[e.role].name+' '+e.division).toLocaleLowerCase('fr').includes(q));
 const active=hrOpen>=0&&b.staff[hrOpen]?b.staff[hrOpen]:null;
 const count=Math.max(1,Math.min(recruitMulti,maxTeam(b)-n));
 return heading('Ressources humaines','Gère l’équipe de chaque société, puis recrute pour la renforcer.')
  +'<div class="tiles">'+tile('Effectif',n+' / '+maxTeam(b))+tile('Masse salariale / s',exact(payroll))+tile('Productivité moyenne',n?percent(sum(b.staff,staffEfficiency)/n):'—')+tile('Moral moyen',n?Math.round(sum(b.staff,e=>e.happy)/n)+' / 100':'—')+'</div>'
  +'<section class="card row section">'+select('Société','staffIndex',owned.map(k=>[k,businessName(s.businesses[k],k)]),i)+select('Département principal','division',presets.map(x=>[x,x]),o.division)+button('Affecter','department',i)+button(o.autoHR?'Primes automatiques actives':'Automatiser les primes','officeHR',i,0,!hasRole(b,4))+'</section>'
  +hrCard(i,b)
  +(active?'<section class="card section panel-v3"><div class="row"><h2>'+esc(active.name)+' · '+roles[active.role].name+'</h2>'+button('Fermer','hrClose')+'</div>'+metrics([['Salaire / s',exact(salaryFor(active))],['Productivité',percent(staffEfficiency(active))],['Qualification',active.skill+' / 5'],['Augmentations',active.raise+' / 5']])+select('Action individuelle','employeeOp',[['train','Former'],['raise','Augmenter'],['promote','Promouvoir']],'train')+'<div class="actions">'+button('Appliquer','employee',i,hrOpen,'primary')+button(active.premium?'Retirer la prime':'Accorder une prime','premium',i,hrOpen)+button('Licencier','fire',i,hrOpen)+'</div></section>':'')
  +'<section class="card section"><div class="row"><h2>Équipe ('+n+' / '+maxTeam(b)+')</h2>'+(n?entry('Filtrer','catalogSearch',catalogFilter,'search')+button('Tout sélectionner','hrSelectAll')+button('Vider la sélection','hrClear'):'')+'</div>'
  +(n?'<div class="actions"><small>Sélection : '+hrSelection.size+'</small>'+button('Former la sélection','hrBatch',i,0,!hrSelection.size)+button('Augmenter la sélection','hrBatch',i,1,!hrSelection.size)+button('Licencier la sélection','hrBatch',i,2,!hrSelection.size)+'</div>'
   +'<div class="table"><table><thead><tr><th></th><th>Nom</th><th>Poste</th><th>Département</th><th>Salaire / s</th><th>Productivité</th><th>Moral</th><th></th></tr></thead><tbody>'
   +filtered.map(([e,j])=>'<tr><td><input type="checkbox" data-hr="'+j+'"'+(hrSelection.has(j)?' checked':'')+'></td><td>'+esc(e.name)+'</td><td>'+roles[e.role].name+'</td><td>'+esc(e.division)+'</td><td>'+exact(salaryFor(e))+'</td><td>'+percent(staffEfficiency(e))+'</td><td>'+Math.round(e.happy)+'</td><td>'+button('Détail','hrFocus',j)+'</td></tr>').join('')+'</tbody></table></div>'
   :'<p class="muted">Cette société n’a encore aucun salarié. Recrute dans le tableau ci-dessous.</p>')+'</section>'
  +'<section class="card section"><div class="row"><h2>Recruter</h2>'+[1,3,5].map(k=>button('×'+k,'recruitQty',k,0,false,recruitMulti===k?'primary':'')).join('')+'</div>'
  +'<div class="table"><table><thead><tr><th>Poste</th><th>Salaire / s</th><th>Coût ×'+count+'</th><th>Solde après embauche</th><th>Niveau requis</th><th></th></tr></thead><tbody>'
  +roles.map(([name,,sal,level],j)=>{
   const price=round(hireCost(i,j)*count), places=maxTeam(b)-n;
   return '<tr><td><strong>'+name+'</strong></td><td>'+exact(base/2300*sal*place(o.country).wage)+'</td><td>'+exact(price)+'</td><td>'+exact(round(s.cash-price))+'</td><td>'+Math.max(level,1)+'</td><td>'+button('Embaucher '+count,'recruitToggle',i,j,places<=0||b.level<level,'primary')+'</td></tr>';
  }).join('')+'</tbody></table></div></section>';
}
function businessCatalogV3(){
 const owned=v3Owned(), [rows,pager]=filterList(companyCatalog.map((_,i)=>i),i=>companies[i].name+' '+sectors[companies[i].sector],20);
 const bar=filters().replace(/<\/div>$/,chooseCountry('firmCountry',selectedCountry,'Pays d’implantation')+'</div>');
 return heading('Catalogue des entreprises',companyCatalog.length+' activités réparties sur huit secteurs. Chaque activité est limitable à quatre filiales. Les estimations tiennent compte du pays choisi.')
  +'<div class="tiles">'+tile('Activités',companyCatalog.length)+tile('Sociétés détenues',owned.length)+tile('Trésorerie',compact(s.cash))+'</div>'
  +bar
  +'<div class="table"><table><thead><tr><th>Activité</th><th>Création</th><th>Résultat initial / s</th><th>Amortissement</th><th>Prérequis</th><th>Détenues</th><th></th></tr></thead><tbody>'
  +rows.map(i=>{
   const [name,base,sector,tech]=companies[i], open=freeCompany(i)!==undefined, cost=companyCost(i,selectedCountry), preview=businessFinance({level:1,rep:0,stress:0,staff:[],automation:false,office:{...newOffice(selectedCountry),cost}},i);
   const locked=!open||s.t<permitSeconds(base)||tech!==undefined&&!s.tech[tech];
   return '<tr><td>'+sectorIco(sector)+'<span class="sec-txt"><strong>'+esc(name)+'</strong><small class="muted">'+esc(sectors[sector])+'</small></span></td><td>'+exact(cost)+'</td><td>'+exact(preview.net)+'</td><td>'+(preview.net>0?secondsLabel(cost/preview.net):'Indéterminé')+'</td>'
    +'<td class="wrap"><span data-permit="'+base+'"'+(s.t<permitSeconds(base)?' data-unlock-at="'+permitSeconds(base)+'"':'')+'>'+esc(permitLabel(base))+'</span>'+(tech!==undefined?'<small>Recherche : '+esc(techs[tech][0])+'</small>':'')+'</td><td>'+s.businesses.filter((x,k)=>x&&k%companyCatalog.length===i).length+' / 4</td>'
    +'<td><div class="actions">'+button('Créer','firm',i,1,locked||s.cash<cost,'primary')+button('Créer 2','firm',i,2,locked||s.cash<round(cost*2)||companies.filter((_,j)=>j%companyCatalog.length===i&&!s.businesses[j]).length<2)+'</div></td></tr>';
  }).join('')+'</tbody></table></div>'+pager;
}
function labV2(){
 const [rows,pager]=filterList(techs.map((_,i)=>i).filter(i=>listingMode!=='ready'||!s.tech[i]&&techs[i][2].every(k=>s.tech[k])),i=>techs[i][0]+' '+(techs[i][7]||'Fondamentaux'),20);
 const done=s.tech.filter(Boolean).length;
 return heading('Recherche','Chaque technologie améliore tes sociétés. Les départements Recherche augmentent le nombre de projets simultanés.')
  +'<div class="tiles">'+tile('Technologies actives',done+' / '+techs.length)+tile('Projets en cours',s.lab.length)+tile('Trésorerie',compact(s.cash))+'</div>'
  +(s.lab.length||s.prestige?'<div class="card section"><h2>Projets en cours</h2>'+(s.lab.length?s.lab.map(r=>'<p>'+esc(techs[r.i][0])+' · '+(r.end-s.t)+' s restantes</p>').join(''):'')
   +(s.prestige?button(s.prestigeTech?'Technologie de dynastie active':'Financer la technologie de dynastie · 2 500 €','legacyTech',0,0,s.prestigeTech):'')+'</div>':'')
  +filters([['ready','Accessibles']])
  +'<div class="table"><table><thead><tr><th>Technologie</th><th>Effet</th><th>Budget</th><th>Durée</th><th>Prérequis</th><th></th></tr></thead><tbody>'
  +rows.map(i=>{
   const [name,cost,deps,desc,time]=techs[i], queued=s.lab.some(r=>r.i===i);
   return '<tr><td><strong>'+esc(name)+'</strong><small class="muted">'+esc(techs[i][7]||'Fondamentaux')+'</small></td><td class="wrap">'+esc(desc)+'</td><td>'+exact(cost)+'</td><td>'+(time||50)+' s</td>'
    +'<td class="wrap">'+(deps.length?deps.map(k=>esc(techs[k][0])).join(', '):'Aucun')+'</td><td>'+button(s.tech[i]?'Active':queued?'En cours':'Financer','tech',i,0,s.tech[i]||queued||!deps.every(k=>s.tech[k]),s.tech[i]||queued?'':'primary')+'</td></tr>';
  }).join('')+'</tbody></table></div>'+pager;
}
function bankV2(){
 ensureV4();
 const limit=loanLimit(), rate=s.credit>=650?.004:.0065;
 const debts=s.debt.map((d,i)=>'<tr><td><strong>'+(d.collateral<0?'Prêt professionnel':esc(properties[d.collateral][0])+' · crédit immobilier')+'</strong></td><td>'+compact(d.balance)+'</td><td>'+compact(loanPayment(d))+'</td><td>'+Math.max(0,d.due-s.t)+' s</td><td class="'+(d.missed?'bad':'')+'">'+d.missed+' / 4</td><td>'+button('Rembourser','repay',i,0,s.cash<d.balance)+'</td></tr>');
 if(s.taxDue)debts.push('<tr><td><strong>Frais d’exploitation impayés</strong></td><td class="bad">'+compact(s.taxDue)+'</td><td>—</td><td>Immédiate</td><td>—</td><td>'+button('Régulariser','arrears',0,0,s.cash<=0,'primary')+'</td></tr>');
 return heading('Banque & livrets','Les intérêts sont versés chaque jour de jeu (30 secondes). Place ton épargne, programme tes investissements et gère tes crédits.')
  +'<div class="tiles">'+tile('Compte courant',compact(s.cash-lifeArrears()),s.cash-lifeArrears()<0?'bad':'')+(lifeArrears()>0?tile('Dette de vie',compact(lifeArrears()),'bad'):'')+tile('Livret réglementé',compact(s.v4.livretA)+' / 22 950 €')+tile('Épargne libre',compact(s.saving))+tile('Dette totale',compact(totalDebt()),totalDebt()>0?'bad':'')+tile('Score de solvabilité',s.credit+' / 900')+'</div>'
  +'<h2 class="section">Épargne et placements</h2><div class="grid two">'
  +'<section class="card"><h3>Livret réglementé</h3><p class="muted">Intérêts garantis de 0,045 % par jour bancaire, plafond 22 950 €.</p><label>Montant en € <input id="livretAmount" type="number" min="1" step="1" value="100"></label>'
  +'<div class="actions">'+button('Déposer','livretDeposit',0,0,s.v4.livretA>=22950,'primary')+button('Retirer','livretWithdraw',0,0,s.v4.livretA<=0)+'</div></section>'
  +'<section class="card"><h3>Épargne libre</h3><p class="muted">Sans plafond, intérêt jusqu’à 0,024 % par jour bancaire.</p><label>Montant en € <input id="bankAmount" type="number" min="0.01" step="0.01" value="100"></label>'
  +'<div class="actions">'+button('Déposer','deposit',0,0,false,'primary')+button('Retirer','withdraw')+'</div></section>'
  +'<section class="card"><h3>Placement à terme</h3>'
  +(s.fixedSaving?'<p>'+compact(s.fixedSaving.amount)+' bloqués pour '+Math.max(0,s.fixedSaving.end-s.t)+' s · rendement '+percent(s.fixedSaving.yield)+'</p>':
   '<p class="muted">Fonds bloqués 600 s, rendement fixe déterminé à l’ouverture.</p>'+entry('Montant du placement','termAmount',500,'number','min="50"')+'<div class="actions">'+button('Ouvrir le placement','term',0,0,false,'primary')+'</div>')+'</section>'
  +'<section class="card"><h3>Investissement programmé (ETF)</h3><p class="muted">Achète des parts d’ETF chaque jour bancaire pour capitaliser sur le long terme.</p>'
  +'<div class="form-row">'+select('Support','dcaAsset',[[listedCount,'Indice Global 104 (GLBX)'],[listedCount+1,'ETF Technologie (TCHX)'],[listedCount+2,'ETF Industrie (INDX)']],s.v4.dca.asset)
  +'<label>Budget / jour (€) <input id="dcaAmount" type="number" min="20" max="100000" step="10" value="'+s.v4.dca.amount+'"></label></div>'
  +'<div class="actions">'+button(s.v4.dca.active?'Désactiver':'Activer','toggleDCA',0,0,false,s.v4.dca.active?'':'primary')+'</div></section></div>'
  +'<h2 class="section">Crédit</h2><div class="grid">'
  +'<section class="card"><h3>Prêt professionnel</h3><p class="muted">Disponible à partir de 555 points de solvabilité et 100 € de capacité.</p>'
  +metrics([['Capacité actuelle',compact(limit)],['Intérêt journalier',percent(rate)],['Durée prévue','18 jours']])+'<div class="section"><label>Montant en € <input id="loanAmount" type="number" value="'+Math.max(100,Math.min(1000,limit))+'" min="100" step="1"></label></div>'
  +'<div class="actions">'+button('Contracter le prêt','loan',0,0,s.credit<555||limit<100||s.debt.length>=12,'primary')+'</div></section>'
  +'<section class="card"><h3>Refinancement</h3><p class="muted">Change le type de taux d’une dette existante.</p>'+select('Type de taux','rateMode',[['fixe','Fixe'],['variable','Variable']],'fixe')
  +'<div class="actions">'+s.debt.map((d,i)=>button('Dette '+(i+1)+' · '+compact(d.balance),'refinance',i)).join('')+(s.debt.length?'':'<small class="muted">Aucune dette à refinancer.</small>')+'</div></section>'
  +'<section class="card"><h3>Comptes professionnels</h3><p class="muted">Les transferts et les crédits se gèrent depuis chaque société.</p>'+metrics([['Fonds dans les sociétés',compact(professionalFunds())]])+'<div class="actions">'+jump('Gérer les comptes','owned')+'</div></section></div>'
  +'<h2 class="section">Échéances</h2>'+(debts.length?'<div class="table"><table><thead><tr><th>Dette</th><th>Capital restant</th><th>Prochain prélèvement</th><th>Échéance</th><th>Retards</th><th></th></tr></thead><tbody>'+debts.join('')+'</tbody></table></div>':'<div class="card"><p class="muted">Aucune dette en cours.</p></div>')
  +'<div class="actions section">'+jump('Voir le relevé des opérations','accounts')+'</div>';
}


