/* === V4.5 SIDE HUSTLE PAGE: Achat-revente, Digital Assets & Projets Personnels === */
function sideHustlePage(){
 ensureV4();
 const daIncome=sum(s.v4.digitalAssets,(lvl,i)=>lvl*digitalAssetCatalog[i][2]*(s.tech[3]?1.12:1));
 const ppIncome=sum(s.v4.personalProjects,(lvl,i)=>lvl*personalProjectCatalog[i][2]*(s.tech[1]?1.15:1));
 return heading('Actifs & Revente','Génère des revenus sans créer de grosse société : fais de l’achat-revente d’occasion, vends des produits numériques ou monétise tes projets personnels.')
  +'<div class="tiles">'+tile('Lots en stock (Revente)',s.v4.resaleStock.length+' / 12')+tile('Produits numériques / s',compact(daIncome*macro()[1]))
  +tile('Projets personnels / s',compact(ppIncome*macro()[1]))+tile('Actifs physiques / s',compact(sum(s.v4.rentalAssets,(lvl,i)=>lvl*rentalAssetCatalog[i][2])*macro()[1]))+tile('Revenu passif indépendant / s',compact(sideHustleIncome()),'good')+'</div>'
  +'<h2 class="section">Achat-revente d’occasion (Vinted, Leboncoin, matériel)</h2><p class="muted">Chine un lot à prix réduit et revends-le selon la conjoncture pour dégager une marge immédiate.</p>'
  +cards(resaleCatalog.map(([name,buyPrice,baseSell,desc],i)=>'<article class="card catalog-card"><h3>'+name+'</h3><p class="muted">'+desc+'</p>'
   +metrics([['Prix chiné estimé',compact(buyPrice)],['Revente moyenne',compact(baseSell*macro()[1])],['Marge brute estimée',compact(baseSell*macro()[1]-buyPrice)]])
   +'<div class="actions">'+button('Chiner ce lot','buyResale',i,0,s.cash<buyPrice*1.1||s.v4.resaleStock.length>=12,'primary')+'</div></article>'))
  +(s.v4.resaleStock.length?'<h3 class="section">Mon inventaire à revendre ('+s.v4.resaleStock.length+'/12)</h3>'+cards(s.v4.resaleStock.map((item,k)=>{
   const est=round(item.baseSell*macro()[1]);
   return '<article class="card"><h3>'+esc(item.name)+'</h3>'+metrics([['Acheté',compact(item.buyPrice)],['Cote actuelle',compact(est)],['Plus-value estimée',compact(est-item.buyPrice)]])
    +'<div class="actions">'+button('Mettre en vente et encaisser','sellResale',k,0,false,'primary')+'</div></article>';
  })):'')
  +'<h2 class="section">Création de produits numériques</h2><p class="muted">Crée une fois, vends à l’infini : templates, UI kits, scripts, assets 3D ou formations.</p>'
  +cards(digitalAssetCatalog.map(([name,baseCost,baseRev,desc],i)=>{
   const lvl=s.v4.digitalAssets[i], cost=round(baseCost*1.38**lvl), rev=baseRev*macro()[1]*(s.tech[3]?1.12:1);
   return '<article class="card catalog-card"><h3>'+name+' <span class="pill">Niv. '+lvl+'/25</span></h3><p class="muted">'+desc+'</p>'
    +metrics([['Revenu actuel / s',compact(lvl*rev)],['Gain par niveau / s','+'+compact(rev)],['Coût création / mise à jour',compact(cost)]])
    +'<div class="actions">'+button(lvl===0?'Créer le produit':'Développer un nouveau pack','upgradeDigitalAsset',i,0,lvl>=25||s.cash<cost,'primary')+'</div></article>';
  }))
  +'<h2 class="section">Projets personnels monétisés (publicité et abonnements)</h2><p class="muted">Développe des applications, sites de niche ou jeux indépendants générant des abonnements récurrents.</p>'
  +cards(personalProjectCatalog.map(([name,baseCost,baseRev,desc],i)=>{
   const lvl=s.v4.personalProjects[i], cost=round(baseCost*1.45**lvl), rev=baseRev*macro()[1]*(s.tech[1]?1.15:1);
   return '<article class="card catalog-card"><h3>'+name+' <span class="pill">Niv. '+lvl+'/25</span></h3><p class="muted">'+desc+'</p>'
    +metrics([['Revenu récurrent / s',compact(lvl*rev)],['Gain par niveau / s','+'+compact(rev)],['Investissement serveur & dev',compact(cost)]])
    +'<div class="actions">'+button(lvl===0?'Lancer le projet':'Monétiser & étendre','upgradePersonalProject',i,0,lvl>=25||s.cash<cost,'primary')+'</div></article>';
  }))
  +'<h2 class="section">Actifs physiques mis en location</h2><p class="muted">Achète des équipements et des installations qui génèrent automatiquement des revenus. Chaque niveau correspond à un actif supplémentaire.</p>'
  +cards(rentalAssetCatalog.map(([name,baseCost,baseRev,desc],i)=>{
   const lvl=s.v4.rentalAssets[i], cost=round(baseCost*1.32**lvl), rev=baseRev*macro()[1]*(s.macroData?.confidence||1);
   return '<article class="card catalog-card"><h3>'+name+' <span class="pill">'+lvl+' installé(s)</span></h3><p class="muted">'+desc+'</p>'
    +metrics([['Revenu actuel / s',compact(lvl*rev)],['Revenu par nouvel actif / s','+'+compact(rev)],['Prix du prochain actif',compact(cost)],['Valeur patrimoniale estimée',compact(lvl*baseCost*.72)]])
    +'<div class="actions">'+button('Acheter & installer','buyRentalAsset',i,0,s.cash<cost,'primary')+'</div></article>';
  }));
}

