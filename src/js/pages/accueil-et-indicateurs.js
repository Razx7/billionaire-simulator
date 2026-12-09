function homeV2(){
 const populated=SLOTS.map((key,i)=>[key,browserSlotLabel(key,i)]);
 const guide='<section class="card"><h2>Guide de démarrage</h2><ol><li>Démarre par des <strong>petits contrats clients</strong> dans <em>Revenus › Carrière</em> : surveille ton énergie, tes frais de vie et tes échéances.</li><li>Fais de l’<strong>achat-revente</strong> et crée des <strong>produits numériques & projets personnels</strong> dans <em>Actifs & Revente</em> pour générer tes premiers revenus passifs.</li><li>Place ton épargne sur le <strong>Livret Réglementé</strong> ou active le <strong>DCA sur ETF</strong> dans <em>Banque & Livrets</em>.</li><li>Développe ensuite ton empire industriel, relie tes chaînes de valeur dans <em>Production</em> et gère ton <em>Score ESG</em>.</li></ol><p class="muted">Raccourcis : Espace (Pause) · Alt + 1 (Tableau de bord) · Alt + 2 (Travail) · Alt + R (Recherche).</p></section>';
 return '<section class="hero"><div class="hero-mark">'+esc(s.profile.logo)+'</div><h1 class="hero-title">Billionaire Simulator</h1><p class="muted">Édition Empire · version 7.4</p>'
  +'<div class="actions">'+button('Continuer','continue',0,0,!session,'primary')+button('Charger une sauvegarde','import')+jump('Statistiques générales','achievements')+jump('Paramètres','settings')+'</div></section>'
  +'<div class="split"><section class="card"><h2>Nouvelle partie</h2><div class="setup">'
  +entry('Nom du joueur','newName','','text','maxlength="32"')+entry('Nom du groupe','newGroup','Groupe Horizon','text','maxlength="45"')
  +select('Logo','newLogo',logoOptions,'◆')+chooseCountry('newCountry',selectedCountry,'Pays de départ')
  +select('Difficulté','newMode',Object.entries(difficulty).map(([k,v])=>[k,v.name]),newSlot==='sandbox'?'sandbox':'normal')
  +entry('Budget Sandbox','sandboxCash',25000,'number','min="0" max="10000000000000" step="1"')
  +select('Emplacement de la nouvelle partie','newSlot',populated,newSlot)+'</div><div class="actions">'+button('Lancer une nouvelle partie','newGame',0,0,false,'primary')+'</div></section>'
  +'<section class="card"><h2>Emplacements & Thème</h2><div class="actions">'+populated.map(([k,label],i)=>button(label,'gotoSlot',i,0,false,slot===k?'primary':'')).join('')+'</div>'
  +'<div class="section">'+select('Thème visuel','themeSelect',[['prestige','Prestige (noir et or)'],['empire','Empire (nuit vitrée)'],['original','Original (vert & or)'],['slate','Galerie (clair)'],['emerald','Nuit (bleu)'],['terminal','Terminal'],['neon','Néon']],s.theme||'original')+'</div>'
  +'<p class="muted section">Compatibilité totale avec les sauvegardes précédentes.</p></section></div><div class="section">'+guide+'</div>';
}
function browserSlotLabel(key,i){
 const raw=readSlot(slotKey(key))||(key==='1'?readSlot(LEGACY):null);
 let group='libre';
 if(raw){try{const x=decodeSave(raw);group=x.profile?.group||'carrière V1';}catch{group='récupération';}}
 return (key==='sandbox'?'Sandbox':'Partie '+(i+1))+' · '+group;
}
function liveValues(){
 /* affichage seulement : la dette de vie (frais de vie impayés, x6) est retirée de la fortune nette et ajoutée aux dettes ; worth() est inchangé */
 const life=typeof lifeArrears==='function'?lifeArrears():0, f=operating(), net=worth()-life, debt=totalDebt()+life;
 return {cash:s.cash,net,gross:net+debt+s.publicShare,passive:f.net,income:typeof incomeRate==='function'?incomeRate():f.net,revenue:f.revenue,expense:f.expense,taxes:f.tax,debt,
  business:sum(s.businesses,businessValue),market:stakeValue(),returns:stakeValue()-sum(s.hold,p=>p.basis),
  saving:s.saving+(s.v4?.livretA||0),property:sum(s.estates,(p,i)=>p?estateValue(p,i):0)};
}
function fiscalCards(){
 const values=liveValues();
 return '<div class="tiles">'+[
 ['Liquidités','cash'],['Patrimoine brut','gross'],['Revenus passifs / s','passive'],['Chiffre d’affaires / s','revenue'],
 ['Charges / s','expense'],['Impôts / s','taxes'],['Dettes','debt'],['Performance latente','returns']
 ].map(([label,key])=>tile(label,'<span data-live="'+key+'">'+compact(values[key])+'</span>',values[key]<0?'bad':'')).join('')+'</div>';
}
function quickStats(){
 const values=liveValues(), owned=s.businesses.filter(Boolean).length;
 const stock=[['Liquidités & Livrets',s.cash+s.saving+(s.v4?.livretA||0)+professionalFunds(), 'var(--green)'],['Entreprises',values.business,'var(--gold)'],
  ['Titres',values.market,'var(--cyan)'],['Immobilier',values.property,'#9aab81']];
 const total=Math.max(1,sum(stock,x=>x[1]));
 return '<h2>Répartition des actifs</h2><div class="breakdown" aria-hidden="true">'+stock.map(([k,v,c])=>'<i style="width:'+v/total*100+'%;background:'+c+'"></i>').join('')
  +'</div>'+metrics(stock.map(([k,v])=>[k,compact(v)]).concat([['Revenus digitaux / s',compact(sideHustleIncome())],['Entreprises',owned],['Classement',s.lastRank+' / '+(s.rivals.length+1)],['Score ESG',s.v4.esg+' / 100']]));
}
const graphTools=()=>'<div class="chart-tools">'+[15,30,90,240].map((n,i)=>button(n+' relevés','period',i,0,false,periodLength===n?'primary':'')).join('')+'</div>';
function reportPanel(){
 if(!offlineReport)return '';
 const r=offlineReport;
 return '<div class="card section"><h2>Rapport hors connexion</h2><p>'+Math.round(r.elapsed/60)+' min simulées. Le plafonnement dépend de la difficulté.</p>'+metrics([
  ['Compte courant',r.cash],['Patrimoine',r.net],['Loyers encaissés',r.rent],['Intérêts reçus',r.interest],
  ['Charges cumulées',r.expenses],['Variation des dettes',r.debt],['Technologies terminées',r.research],['Missions achevées',r.jobs],['Salaires',r.payroll],['Fiscalité',r.tax],['Capital remboursé',r.repaid],['Production',r.production+' unités'],['Valeur des titres',r.market]
 ])+'</div>';
}

