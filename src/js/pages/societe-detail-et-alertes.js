function companyDetailPanel(i){
 const b=s.businesses[i];if(!b)return '';
 const o=b.office, f=businessFinance(b,i), upCost=upgradePrice(b,i), up=businessFinance({...b,level:b.level+1},i);
 const suppliers=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&stage(k)<stage(i)).map(([k,q])=>[k,businessName(q,k)]);
 const same=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&k%companyCatalog.length===i%companyCatalog.length).map(([k,q])=>[k,businessName(q,k)]);
 const section=companyTab==='overview'?metrics([['Chiffre d’affaires / s',exact(f.revenue)],['Salaires / s',exact(f.payroll)],['Charges fixes / s',exact(f.fixed)],['Impôts / s',exact(f.tax)],['Bénéfice net / s',exact(f.net)],['Valeur estimée',exact(businessValue(b,i))],['Trésorerie professionnelle',exact(o.capital)],['Crédit professionnel',exact(o.loan)],['Effectif',b.staff.length+' / '+maxTeam(b)],['Réputation',Math.round(reputation(b))+' / 100'],['Stress',Math.round(b.stress)+' / 100'],['Clients / s',f.clients]])
  +'<div class="actions"'+(s.t<permitSeconds(upCost)?' data-unlock-at="'+permitSeconds(upCost)+'"':'')+'>'+button('Développer · '+exact(upCost),'upgrade',i,0,b.level>=20||s.t<permitSeconds(upCost),'primary')+button('Gérer les salariés','team',i)+button('Vendre la société','sellBusiness',i)+(hasRole(b,6)?button(b.automation?'Arrêter l’auto-développement':'Auto-développement','bizAuto',i):'')+'</div>'
  +'<details class="section"><summary>Estimation avant amélioration</summary>'+estimateHTML(upCost,{net:f.net,revenue:f.revenue,expense:f.payroll+f.fixed+f.tax},{net:up.net,revenue:up.revenue,expense:up.payroll+up.fixed+up.tax})+'</details>'
 :companyTab==='pricing'?'<div class="form-row">'+entry('Nom commercial','officeName',o.name,'text','maxlength="45"')+entry('Coefficient de prix','officePrice',o.price,'number','min=".65" max="1.55" step=".01"')+chooseCountry('officeCountry',o.country)
  +select('Exportation','officeExport',[[-1,'Marché national'],...positionOptions],o.exportTo)+select('Fournisseur interne','supplier',[[-1,'Marché externe'],...suppliers],o.supplier)+'</div><div class="actions">'+button('Appliquer la stratégie','configure',i,0,false,'primary')+'</div>'
 :companyTab==='upgrades'?'<div class="actions">'+companyDecision.map(([label,key,share,limit],j)=>button(label+' · '+o[key]+'/'+limit,'decision',i,j,o[key]>=limit)).join('')+button(o.efficient?'Frais optimisés':'Optimiser les frais','lean',i,0,o.efficient)+button(o.green?'Transition verte active':'Transition verte (ESG)','greenInvest',i,0,o.green)+'</div>'
  +'<div class="grid section">'+companyDecision.map(([label,key,,limit],j)=>o[key]<limit?'<article class="card"><h3>'+label+'</h3>'+estimateHTML(decisionCost(i,j),{net:f.net,revenue:f.revenue,expense:f.payroll+f.fixed+f.tax},businessFinance({...b,office:{...o,[key]:o[key]+1}},i))+'</article>':'').join('')+'</div>'
 :entry('Montant à transférer','officeAmount',100,'number','min=".01" step=".01"')+'<div class="actions">'+button('Alimenter la société','officeTransfer',i,1)+button('Transférer au groupe','officeTransfer',i,0)+button('Contracter un crédit','officeLoan',i,0,!!o.loan)+button('Rembourser le crédit','officeRepay',i,0,!o.loan)+'</div>'
  +(s.holding&&same.length?'<div class="section">'+select('Filiale du même secteur','mergeTarget',same,same[0][0])+button('Fusionner les deux sociétés','merge',i)+'</div>':'');
 return '<section class="card section panel-v3" id="company-panel"><div class="row"><h2>'+esc(businessName(b,i))+' · '+countryLabel(o.country)+'</h2>'+button('Fermer le panneau','closeCompany')+'</div><div class="actions">'+panelSections.map(([key,label],idx)=>button(label,'companyTab',idx,0,false,companyTab===key?'primary':'')).join('')+'</div>'+section+'</section>';
}
function alertsPage(){
 const unread=Math.max(0,s.log.length-alertSeen);
 const risky=s.businesses.map((b,i)=>b&&businessFinance(b,i).net<0?[b,i]:null).filter(Boolean);
 const disrupt=activeDisruption();
 return heading('Centre d’alertes',unread+' notification(s) récente(s) depuis la dernière consultation.')
  +'<div class="card row">'+button('Marquer comme lu','markAlerts',0,0,unread===0,'primary')+jump('Journal économique','news')+'</div>'
  +(disrupt?'<div class="card section" style="border-color:var(--red)"><h2>Incident logistique en cours</h2><p>'+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes).</p>'+jump('Voir la chaîne logistique','logistics')+'</div>':'')
  +(risky.length?'<div class="card section"><h2>Sociétés en déficit</h2>'+risky.map(([b,i])=>'<p>'+esc(businessName(b,i))+' · '+exact(businessFinance(b,i).net)+' / s '+button('Ouvrir','focusFirm',i)+'</p>').join('')+'</div>':'')
  +'<div class="card section"><h2>Flux des événements</h2>'+[...s.log].reverse().slice(0,30).map(([t,title,body],k)=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+' · '+t+' s'+(s.log.length-1-k>=alertSeen?' · Nouveau':'')+'</small><h3>'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join('')+'</div>';
}
