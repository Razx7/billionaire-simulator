function holdingsPage(){
 ensureV4();
 const all=s.businesses.map((b,i)=>[b,i]).filter(([b])=>!!b);
 const [rows,pager]=filterList(all,([b,i])=>businessName(b,i)+' '+place(b.office.country).name);
 return heading('Groupe et filiales','Comptes consolidés, conformité ESG, transferts et influence politique du conglomérat.')
  +(s.holding?'<div class="card"><h2>'+esc(s.profile.logo)+' '+esc(s.profile.group)+'</h2>'+metrics([['Filiales',all.length],['Score ESG du groupe',s.v4.esg+' / 100'],['Trésorerie des filiales',compact(professionalFunds())],
    ['Capitaux externes',compact(s.publicShare)],['Dividendes distribués',compact(s.divReserve)]])+'<div class="actions">'
   +(s.publicShare?button('Racheter le flottant','buyback'):button('Introduire le groupe en Bourse','ipo',0,0,worth()<2e6,'primary'))+jump('Voir les comptes consolidés','accounts')+button('Déléguer les investissements','groupManagement')+jump('Géopolitique & Lobbying','world')+'</div><div class="actions">'+entry('Budget à répartir','groupBudget',5000,'number','min=".01" step=".01"')+button('Répartir entre les filiales','groupBudget')+'</div></div>'
   :'<div class="card"><h2>Créer la société mère</h2><p>La société mère débloque les fusions, les partenariats, le lobbying géopolitique et l’introduction en Bourse après 2 M € de valorisation.</p>'+button('Constituer · 28 000 €','holding',0,0,s.cash<28000,'primary')+'</div>')
  +filters()+'<div class="org">'+rows.map(([b,i])=>'<article class="card row"><strong>'+esc(businessName(b,i))+'</strong><small>'+countryLabel(b.office.country)+' · '+(b.office.green?'Certifiée ESG':'Standard')+'</small><span class="right">'+compact(b.office.capital)+'</span>'+button('Ouvrir la filiale','focusFirm',i)+'</article>').join('')+'</div>'+pager;
}
function accountingPage(){
 const f=operating(), raw=liveValues(), history=s.samples.filter(row=>row[0]>s.t-(financeMetric===4?DAY*360:DAY*30));
 const total=sum(history,row=>row[2]*DAY), expense=sum(history,row=>row[3]*DAY);
 const partial=history.length<(financeMetric===4?360:30);
 return heading('Comptabilité','Bilan instantané, estimation du résultat par relevés et flux de trésorerie.')
  +'<div class="tiles">'+tile('Actifs cumulés',compact(raw.gross))+tile('Passif',compact(raw.debt))+tile('Capitaux propres',compact(raw.net))
  +tile('Résultat courant / s',compact(f.net))+tile('Revenus / 30 jours',compact(total))+tile('Charges / 30 jours',compact(expense))+'</div>'
  +(partial?'<p class="muted section">Fenêtre partielle : '+history.length+' relevés enregistrés sur la période.</p>':'')
  +'<div class="split section"><section class="card"><h2>Historique comptable</h2><div class="row">'+select('Série','financeMetric',[[1,'Patrimoine'],[2,'Recettes'],[3,'Dépenses'],[4,'Dettes sur 360 jours']],financeMetric)+graphTools()+'</div>'+chart()+'</section>'
  +'<section class="card"><h2>Flux cumulés</h2>'+metrics([['Salaires versés',compact(s.flows.payroll)],['Impôts payés',compact(s.flows.tax)],['Production industrielle',s.flows.production+' unités'],
   ['Capital remboursé',compact(s.flows.repaid)],['Dividendes reçus',compact(s.stats.dividends)],['Loyers reçus',compact(s.stats.rent)]])+'</section></div>'+statement();
}

