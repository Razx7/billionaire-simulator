function bank(){
 ensureV4();
 const limit=loanLimit(), rate=s.credit>=650?.004:.0065;
 return heading('Banque & Livrets','Les intérêts sont versés chaque jour de jeu (30 secondes). Gère tes livrets réglementés, ton épargne et tes investissements programmés.')
 +'<div class="tiles">'+tile('Compte courant',compact(s.cash))+tile('Livret Réglementé',compact(s.v4.livretA)+' / 22 950 €')+tile('Épargne libre',compact(s.saving))+tile('Dette totale',compact(totalDebt()))+tile('Score de solvabilité',s.credit+' / 900')+'</div>'
 +'<div class="grid section">'
 +'<section class="card"><h2>Livret Réglementé (Taux garanti)</h2><p class="muted">Épargne sécurisée avec intérêts garantis de 0,045 % par jour bancaire (plafond 22 950 €).</p><label>Montant en € <input id="livretAmount" type="number" min="1" step="1" value="100"></label>'
 +'<div class="actions">'+button('Déposer sur Livret','livretDeposit',0,0,s.v4.livretA>=22950,'primary')+button('Retirer du Livret','livretWithdraw',0,0,s.v4.livretA<=0)+'</div></section>'
 +'<section class="card"><h2>Épargne libre</h2><p class="muted">Sans plafond, intérêt jusqu’à 0,024 % par jour bancaire.</p><label>Montant en € <input id="bankAmount" type="number" min="0.01" step="0.01" value="100"></label>'
 +'<div class="actions">'+button('Déposer','deposit',0,0,false,'primary')+button('Retirer','withdraw')+'</div></section>'
 +'<section class="card"><h2>Investissement Programmé (DCA ETF)</h2><p class="muted">Acheter automatiquement des parts d’ETF chaque jour bancaire pour capitaliser sur le long terme.</p>'
 +'<div class="form-row">'+select('Support ETF','dcaAsset',[[listedCount,'Indice Global 104 (GLBX)'],[listedCount+1,'ETF Technologie (TCHX)'],[listedCount+2,'ETF Industrie (INDX)']],s.v4.dca.asset)
 +'<label>Budget / jour (€) <input id="dcaAmount" type="number" min="20" max="100000" step="10" value="'+s.v4.dca.amount+'"></label></div>'
 +'<div class="actions">'+button(s.v4.dca.active?'Désactiver le DCA':'Activer le DCA automatique','toggleDCA',0,0,false,s.v4.dca.active?'':'primary')+'</div></section>'
 +'<section class="card"><h2>Prêt professionnel</h2><p class="muted">Disponible à partir de 555 points de solvabilité et 100 € de capacité.</p>'
 +metrics([['Capacité actuelle',compact(limit)],['Intérêt journalier',percent(rate)],['Durée prévue','18 jours']])+'<div class="section"><label>Montant en € <input id="loanAmount" type="number" value="'+Math.max(100,Math.min(1000,limit))+'" min="100" step="1"></label></div>'
 +'<div class="actions">'+button('Contracter le prêt','loan',0,0,s.credit<555||limit<100||s.debt.length>=12,'primary')+'</div></section></div>'
 +'<h2 class="section">Échéances</h2>'+(s.debt.length||s.taxDue?cards([
  ...s.debt.map((d,i)=>'<article class="card"><h3>'+(d.collateral<0?'Prêt professionnel':properties[d.collateral][0]+' · Crédit immobilier')+'</h3>'
   +metrics([['Capital restant',compact(d.balance)],['Prochain prélèvement',compact(loanPayment(d))],['Échéance',Math.max(0,d.due-s.t)+' s'],['Retards consécutifs',d.missed+' / 4']])
   +'<div class="actions">'+button('Rembourser le solde','repay',i,0,s.cash<d.balance)+'</div></article>'),
  ...(s.taxDue?['<article class="card"><h3>Frais d’exploitation impayés</h3><p>'+compact(s.taxDue)+'</p>'+button('Régulariser','arrears',0,0,s.cash<=0)+'</article>']:[])
 ]):'<p class="muted">Aucune dette en cours.</p>');
}

function news(){
 const ev=activeEvent(), disrupt=activeDisruption();
 return heading('Actualités','Suis les événements macroéconomiques, les incidents logistiques et la conjoncture.')
 +'<div class="card"><h2>'+macro()[0]+'</h2><p class="muted">Prochaine phase dans '+(420-s.t%420)+' s. Prochain événement dans '+(270-s.t%270)+' s.</p>'
 +(ev?'<p class="gold">'+ev[0]+' · '+(s.eventUntil-s.t)+' s restantes</p><p>'+ev[1]+'</p>':'<p>Aucun événement macroéconomique temporaire en cours.</p>')
 +(disrupt?'<p class="bad section">Incident logistique actif : '+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes)</p>':'')+'</div>'
 +'<div class="card section"><h2>Journal économique</h2>'+[...s.log].reverse().map(([t,title,body])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+' · '+t+' s</small><h3>'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join('')+'</div>';
}
