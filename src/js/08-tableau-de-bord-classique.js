/* === MODULAR DASHBOARD === */
function dashboardV2(){
 ensureV4();
 const goal=nextGoal(), values=liveValues(), w=s.v4.widgets;
 const favAssets=s.watch.length?s.watch.slice(0,5):[0,1,stocks.length];
 const disrupt=activeDisruption();
 return '<section class="hero"><div class="row"><span class="hero-mark">'+esc(s.profile.logo)+'</span><span>'+esc(s.profile.group)+'</span><span class="pill">'+level()+'</span><small>'+countryLabel(s.profile.country)+' · '+modes().name+'</small></div>'
  +'<div class="section muted">Fortune nette</div><div class="headline" data-live="net">'+compact(values.net)+'</div>'
  +'<div class="actions">'+jump(s.stats.jobs===0?'Décrocher un premier contrat':'Carrière & contrats','work',true)+jump('Actifs & Revente','sidehustle')+jump('Mes entreprises','owned')+jump('Vue empire','empire',true)+jump('Chaîne logistique','logistics')+(s.tutorial<5?button('Guide · étape '+(s.tutorial+1),'tutorial'):'')+'</div></section>'
  +(disrupt?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Alerte logistique :</strong> '+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes). '+jump('Vérifier les flux','logistics')+'</div>':'')
  +fiscalCards()+'<div id="job-live">'+jobStatus()+'</div>'+reportPanel()
  +'<div class="filterbar"><small>Modules épinglés :</small>'
  +button((w.chart?'✓ ':'+ ')+'Analyse financière','toggleWidget',0,0,false,w.chart?'primary':'')
  +button((w.empire?'✓ ':'+ ')+'Patrimoine & ESG','toggleWidget',1,0,false,w.empire?'primary':'')
  +button((w.market?'✓ ':'+ ')+'Marchés suivis','toggleWidget',2,0,false,w.market?'primary':'')
  +button((w.logistics?'✓ ':'+ ')+'Flux & Chaîne de valeur','toggleWidget',3,0,false,w.logistics?'primary':'')+'</div>'
  +(w.chart||w.empire?'<div class="split section">'
    +(w.chart?'<section class="card"><h2>Analyse financière</h2><div class="row">'+select('Indicateur','financeMetric',[[1,'Fortune nette'],[2,'Recettes et dépenses'],[4,'Dettes'],[5,'Croissance du groupe']],financeMetric)+graphTools()+'</div>'+chart()+'</section>':'')
    +(w.empire?'<section class="card">'+quickStats()+'<div class="esg-bar"><i style="width:'+s.v4.esg+'%;background:'+(s.v4.esg>=65?'var(--green)':s.v4.esg<35?'var(--red)':'var(--gold)')+'"></i></div></section>':'')
  +'</div>':'')
  +'<div class="grid section">'
  +(w.market?'<section class="card"><h2>Marchés épinglés</h2>'+metrics(favAssets.map(idx=>[assetName(idx)+' ('+assets[idx].ticker+')',money(s.market[idx].price)]))+'<div class="actions">'+jump('Bourse','stock')+jump('Crypto','crypto')+'</div></section>':'')
  +(w.logistics?'<section class="card"><h2>Logistique & ESG</h2>'+metrics([['Score ESG',s.v4.esg+' / 100'],['Liaisons actives',s.businesses.filter((b,i)=>b&&supplyLink(b,i)).length],['Stock cumulé',sum(s.businesses,b=>b?.office.inventory||0)+' u.']])+'<div class="actions">'+jump('Schéma des flux','logistics')+jump('Groupe & Lobbying','holding')+'</div></section>':'')
  +'<section class="card"><h2>Objectif actuel</h2>'+(goal>=0?'<h3>'+goals[goal][0]+'</h3><p>'+goals[goal][1]+'</p>'
  +(s.marks.includes(goal)?button('Récupérer '+compact(goals[goal][2]),'claim',goal):jump('Voir les objectifs','achievements')):'<p>Tous les objectifs ont été validés.</p>')
  +'</section><section class="card"><h2>Dernière actualité</h2><p>'+esc(newsStamp()?.[1]||'Ouverture des marchés')+'</p>'+jump('Lire le journal','news')+'</section></div>';
}

