function workV2(){
 const allowed=s.xp>=3||hasManager();
 const unlocked=jobs.map((j,i)=>i).filter(i=>s.xp>=jobs[i].xp&&licensed(i));
 const categoryOf=i=>i<=7?'local':i<=14?'freelance':'commerce';
 const categoryItems=[
  {id:'all',idx:0,title:'Toutes les activités',sub:'Parcours complet',icon:'▦',desc:'Explore tous les moyens de gagner de l’argent.'},
  {id:'local',idx:1,title:'Jobs & proximité',sub:'Débuter facilement',icon:'⌂',desc:'Livraison, aide aux devoirs, garde, services et emplois saisonniers.'},
  {id:'freelance',idx:2,title:'Freelance numérique',sub:'Valoriser ses compétences',icon:'⌘',desc:'Rédaction, vidéo, informatique, design, 3D et développement.'},
  {id:'commerce',idx:3,title:'Commerce & revente',sub:'Acheter pour revendre',icon:'⇄',desc:'Finance un stock, réalise la vente et encaisse ta marge.'}
 ];
 const categoryCounts=Object.fromEntries(categoryItems.map(c=>[c.id,c.id==='all'?jobs.length:jobs.filter((_,i)=>categoryOf(i)===c.id).length]));
 const categoryPicker='<div class="work-category-grid">'+categoryItems.map(c=>'<button class="work-category '+(workCategory===c.id?'selected':'')+'" data-action="workCategory" data-i="'+c.idx+'" aria-pressed="'+(workCategory===c.id)+'"><span class="work-category-icon">'+c.icon+'</span><span class="work-category-copy"><strong>'+c.title+'</strong><small>'+c.sub+'</small><em>'+c.desc+'</em></span><span class="work-category-count">'+categoryCounts[c.id]+'<small>activités</small></span></button>').join('')+'</div>';
 const rankedJobs=jobs.map((_,i)=>i).filter(i=>(workCategory==='all'||categoryOf(i)===workCategory)&&(listingMode!=='open'||unlocked.includes(i))).sort((a,b)=>salary(b)/duration(b)-salary(a)/duration(a));
 const [rows,pager]=filterList(rankedJobs,i=>jobs[i].name+' '+jobs[i].desc);
 // Une journée de jeu dure DAY secondes ; une projection de 30 jours vaut donc DAY*30 secondes simulées.
 const monthSeconds=DAY*30;
 const best=unlocked.length?unlocked.reduce((a,b)=>salary(b)/duration(b)>salary(a)/duration(a)?b:a,unlocked[0]):-1;
 const bestRate=best>=0?salary(best)/duration(best):0;
 const bestMonth=bestRate*monthSeconds;
 const list=rows.map(i=>{
  const j=jobs[i], locked=!unlocked.includes(i), payout=salary(i), seconds=duration(i), rate=payout/seconds, monthly=rate*monthSeconds;
  const category=i<=7?'Jobs & proximité':i<=14?'Freelance numérique':'Commerce & revente';
  return '<article class="card catalog-card work-job-card"><div class="work-job-top"><span class="pill">'+category+'</span><span class="work-job-status '+(locked?'is-locked':'is-open')+'"><i></i>'+(locked?'Verrouillée':'Accessible')+'</span></div><h3>'+esc(j[0])+'</h3><p class="muted work-job-description">'+j[5]+'</p>'
   +'<div class="work-main-earning"><div><small>Gain net par mission</small><strong>'+compact(payout)+'</strong></div><span class="work-earning-caption">par mission terminée</span></div>'
   +'<div class="work-secondary-earnings"><div><small>Rythme estimé</small><strong>'+compact(rate)+'/s</strong></div><div><small>Projection sur 30 jours</small><strong>'+compact(monthly)+'</strong></div></div>'
   +'<div class="work-facts"><div><small>Durée</small><strong>'+seconds+' s</strong></div><div><small>Mise de départ</small><strong>'+compact(j[4])+'</strong></div><div><small>Expérience</small><strong>'+j[3]+' missions</strong></div><div><small>Diplôme</small><strong>'+(j[6]>=0?diplomas[j[6]][0]:'Aucun')+'</strong></div></div>'
   +'<div class="work-job-actions">'+button('Commencer la mission','job',i,0,false,'primary')
   +button(s.contract===i?'Contrat actif':'Signer un contrat','contract',i,0,!allowed||locked||s.contract===i)+'</div></article>';
 });
 const degrees=diplomas.map(([name,cost,seconds],i)=>'<article class="card"><h3>'+name+'</h3><p class="muted">Formation · '+compact(cost)+' · '+seconds+' s</p>'
  +button(s.diplomas[i]?'Diplôme acquis':s.training?.i===i?'En cours · '+(s.training.end-s.t)+' s':'S’inscrire','train',i,0,!!s.training||s.diplomas[i]||s.cash<cost)+'</article>');
 return heading('Travail & Freelance','Compare tes missions, visualise tes revenus et développe tes compétences pour accéder à de meilleures rémunérations.')
  +'<section class="hero work-hero"><div class="work-hero-head"><div><span class="pill">TON POTENTIEL ACTUEL</span><h2>'+ (best>=0?esc(jobs[best].name):'Aucune mission débloquée')+'</h2><p class="muted">Projection basée sur des missions enchaînées sans interruption.</p></div><div class="hero-mark">◷</div></div>'
  +'<div class="work-hero-stats"><div><small>Revenu estimé / seconde</small><strong>'+(best>=0?compact(bestRate)+'/s':'—')+'</strong></div><div><small>Revenu estimé / mois</small><strong>'+(best>=0?compact(bestMonth):'—')+'</strong></div><div><small>Gain net / mission</small><strong>'+(best>=0?compact(salary(best)):'—')+'</strong></div></div>'
  +'<p class="work-disclaimer">Ce n’est pas un salaire fixe : c’est une estimation théorique si tu enchaînes cette mission en continu. Le mois correspond à 30 jours dans le temps du jeu.</p></section>'
  +'<section class="card work-control"><div><strong data-work>'+s.xp+' missions terminées</strong><p class="muted">'+unlocked.length+' missions accessibles · '+(s.contract>=0?'Contrat actif : '+esc(jobs[s.contract].name):'Aucun contrat signé')+'</p></div><div class="work-auto-controls">'+select('Mission automatique','autoJob',jobs.map((j,i)=>[i,j[0]]).filter(([i])=>licensed(i)&&s.xp>=jobs[i].xp),s.autoJob)
  +button(s.auto?'Désactiver l’automatisation':(allowed?'Automatiser':'Automatisation verrouillée'),'auto',0,0,false)+'</div>'+(allowed?'':'<p class="muted work-auto-locked">Option verrouillée : termine 3 missions ('+s.xp+'/3) ou recrute un manager pour l’activer. Clique sur le bouton pour voir le détail.</p>')+'</section>'
  +'<div id="job-live">'+jobStatus()+'</div>'
  +'<div class="work-section-heading"><div><h2>Choisir une activité</h2><p class="muted">Commence par sélectionner un domaine, puis compare les activités et leurs revenus.</p></div></div>'
  +categoryPicker+filters([['open','Accessibles']])
  +cards(list)+pager
  +'<h2 class="section">Formations & diplômes</h2><p class="muted">Débloque certaines missions et élargis tes possibilités.</p>'+cards(degrees)
  +'<h2 class="section">Compétences de carrière</h2><p class="muted">Améliore ton efficacité et tes rémunérations sur le long terme.</p>'+cards(careerSkills.map(([name,base,desc],i)=>
   '<article class="card"><h3>'+name+' · '+s.skills[i]+'/5</h3><p class="muted">'+desc+'</p>'+button('Améliorer · '+compact(base*(s.skills[i]+1)**2),'skill',i,0,s.skills[i]>=5)+'</article>'));
}
function officeDetail(b,i){
 const o=b.office,f=businessFinance(b,i),name=businessName(b,i), count=maxTeam(b);
 const suppliers=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&stage(k)<stage(i)).map(([k,q])=>[k,businessName(q,k)]);
 const same=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&k%companyCatalog.length===i%companyCatalog.length).map(([k,q])=>[k,businessName(q,k)]);
 return '<section class="card section"><h2>'+esc(name)+'</h2><span class="pill">'+countryLabel(o.country)+' · Niveau '+b.level+'</span><div class="split section">'
  +'<div>'+metrics([['Chiffre d’affaires / s',compact(f.revenue)],['Salaires / s',compact(f.payroll)],['Impôts / s',compact(f.tax)],['Frais fixes / s',compact(f.fixed)],
   ['Bénéfice / s',compact(f.net)],['Valorisation',compact(businessValue(b,i))],['Capital investi à l’achat',compact(o.cost)],
   ['Trésorerie professionnelle',compact(o.capital)],['Dette professionnelle',compact(o.loan)],['Équipe',b.staff.length+' / '+count],
   ['Réputation',Math.round(reputation(b))+' / 100'],['Risque de faillite',percent(f.risk)],['Production',percent(f.capacity)],['Productivité',percent(f.efficiency)],
   ['Stock',o.inventory+' unités'],['Clients estimés / s',f.clients],['Part de marché estimée',percent(f.share)],['Établissements',o.branches]])
   +'<div class="actions">'+button('Développer · '+compact(upgradePrice(b,i)),'upgrade',i,0,b.level>=20||s.t<permitSeconds(upgradePrice(b,i)),'primary')+button('Gérer les salariés','team',i)
   +button('Vendre la société','sellBusiness',i)+(hasRole(b,6)?button(b.automation?'Arrêter l’investissement automatique':'Automatiser les investissements','bizAuto',i):'')+'</div></div>'
   +'<div><h3>Implantation et tarification</h3><div class="form-row">'+entry('Nom commercial','officeName',o.name,'text','maxlength="45"')
   +entry('Coefficient de prix','officePrice',o.price,'number','min=".65" max="1.55" step=".01"')+chooseCountry('officeCountry',o.country)
   +select('Exporter vers','officeExport',[[-1,'Marché national'],...positionOptions],o.exportTo)
   +select('Fournisseur interne','supplier',[[-1,'Marché externe'],...suppliers],o.supplier)+'</div><div class="actions">'+button('Appliquer la stratégie','configure',i,0,false,'primary')+'</div>'
   +'<h3 class="section">Investissements & ESG</h3><div class="actions">'+companyDecision.map(([label,key,share,limit],j)=>button(label+' · '+o[key]+'/'+limit,'decision',i,j,o[key]>=limit)).join('')
   +button(o.efficient?'Frais optimisés':'Optimiser les frais','lean',i,0,o.efficient)
   +button(o.green?'Transition verte active':'Transition verte (ESG)','greenInvest',i,0,o.green)+'</div>'
   +'<h3 class="section">Compte professionnel</h3>'+entry('Montant à transférer','officeAmount',100,'number','min=".01" step=".01"')
   +'<div class="actions">'+button('Vers la société','officeTransfer',i,1)+button('Vers le groupe','officeTransfer',i,0)+button('Crédit professionnel','officeLoan',i,0,!!o.loan)+button('Rembourser','officeRepay',i,0,!o.loan)+'</div>'
   +(s.holding&&same.length?'<h3 class="section">Fusionner</h3>'+select('Filiale à absorber','mergeTarget',same,same[0][0])+button('Fusionner les comptes et les équipes','merge',i):'')+'</div></div></section>';
}
