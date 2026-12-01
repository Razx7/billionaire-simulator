function marketV2(crypto){
 const eligible=assets.map((d,i)=>i).filter(i=>!!assets[i].crypto===crypto&&projectAvailable(i));
 if(!eligible.includes(marketIndex))marketIndex=eligible[0];
 const i=marketIndex,d=assets[i],m=s.market[i],p=s.hold[i], c=m.candles.at(-1);
 const [rows,pager]=filterList(eligible.filter(k=>listingMode==='watch'?s.watch.includes(k):listingMode==='positions'?s.hold[k].qty+s.hold[k].stake>0:true),k=>assetName(k)+' '+assets[k].ticker);
 const view=crypto?'Cryptomonnaies':'Marchés financiers', track=crypto?'25 cryptomonnaies fictives et une émission privée possible.':'104 sociétés cotées, trois ETF, deux obligations et un indice de marché.';
 const filter=filters([['watch','À surveiller'],['positions','Positions détenues']]);
 const orders=s.orders.map((o,j)=>[o,j]).filter(([o])=>!!assets[o.i].crypto===crypto);
 const positionList=eligible.filter(k=>s.hold[k].qty+s.hold[k].stake>0);
 return heading(view,track)+mkOverview(crypto,eligible)+'<div class="split"><section class="card"><div class="row"><h2>'+esc(assetName(i))+'</h2><span class="pill">'+d.ticker+'</span>'
  +button(s.watch.includes(i)?'Retirer des favoris':'Surveiller','watch',i)+'</div><div class="headline" id="live-quote">'+money(m.price)+'</div>'
  +'<div class="row">'+graphTools()+button(s.candle?'Courbe':'Chandeliers','candle')+'</div>'+chart()
  +metrics([['Capitalisation',compact(m.price*d.supply)],['Dernier volume',c?number.format(c[4]):'Aucune séance'],
    ['Variation de séance',c?percent(c[3]/c[0]-1):'0 %'],['Volatilité',percent(d.vol)],['Nature',d.kind||sectors[d.sector]||'Marché global']])
  +(m.alert?'<p class="bad section">Projet en difficulté. Staking suspendu pendant '+m.alert+' séances.</p>':'')
  +'<p class="muted section">'+(activeEvent()?.[1]||'Les cours suivent les fondamentaux, la confiance et les volumes du marché.')+'</p></section>'
  +'<section class="card"><h2>Passer un ordre</h2>'+metrics([['Disponible',number.format(Math.max(0,p.qty-reservedUnits(i)))],['Réservé',number.format(reservedUnits(i))],
   [crypto?'En staking':'Coût de revient',crypto?number.format(p.stake):compact(p.basis)],['Frais',percent(tradeFee(i))],
   [crypto?'Rendement du staking / jour':'Dividende / jour avant cycle',percent(d.div*(crypto?.56:.44))]])
  +'<div class="form-row section">'+entry('Quantité','tradeQty',1,'number',crypto?'min=".000001" step=".000001"':'min="1" step="1"')
  +entry('Cours cible en €','tradeTarget',m.price.toFixed(4),'number','min="0.000001" step="any"')+'</div>'
  +'<div class="actions">'+button('Acheter au marché','buy',i,0,false,'primary')+button('Vendre au marché','sell',i)+button('Achat limité','limit',i)
  +button('Stop-loss','stop',i)+button('Take-profit','take',i)+(crypto?button('Staking','stake',i)+button('Libérer du staking','unstake',i):
   i<listedCount?button('Transformer en filiale','control',i,0,p.qty<d.supply*.5):'')+'</div>'
  +'<p class="muted section" id="order-cost"></p><p class="muted">Les ordres conditionnels sont contrôlés à la clôture de chaque séance. Les liquidités et les titres nécessaires restent réservés.</p></section></div>'
  +(crypto?'<div class="grid section"><section class="card"><h2>Ferme de minage</h2>'+metrics([['Machines',s.rig+' / 28'],['Fermes',s.farms+' / 12'],
   ['Crypto minée',assetName(mineTarget())],['Rendement relatif',(1/coinHash(mineTarget())).toFixed(2)+' ×'],['Difficulté',number.format(miningDifficulty())],['Énergie / s',compact(miningFee())],['Aurions extraits',number.format(s.mined)]])
   +'<div class="form-row">'+select('Crypto à miner','mineCoin',[['auto','Automatique · la plus rentable'],...mineableCoins().map(i=>[String(i),assetName(i)])],s.mineCoin==='auto'?'auto':String(mineTarget()))+'</div>'+'<div class="actions">'+button('Machine · '+compact(rigCost()),'rig',0,0,s.rig>=28)+button('Ferme · '+compact(68000*1.65**s.farms),'farm',0,0,s.farms>=12)+'</div></section>'
   +'<section class="card"><h2>Émission privée</h2>'+(s.coinName?'<p>'+esc(s.coinName)+' est cotée sur ce marché.</p>':'<p>49 000 € de développement pour émettre 9 000 jetons. Le projet peut connaître des crises de liquidité.</p>'+entry('Nom du projet','coinName','','text','maxlength="26"')+button('Financer et émettre','issueCoin'))+'</section></div>':'')
  +'<h2 class="section">Portefeuille</h2>'+(positionList.length?'<div class="table"><table><thead><tr><th>Actif</th><th>Quantité</th><th>Valeur</th><th>Performance latente</th><th>Part du capital</th></tr></thead><tbody>'+
  positionList.map(k=>'<tr><td>'+button(assetName(k),'selectAsset',k)+'</td><td>'+number.format(s.hold[k].qty+s.hold[k].stake)+'</td><td>'+compact(positionValue(s.hold[k],k))+'</td><td>'+compact(positionValue(s.hold[k],k)-s.hold[k].basis)+'</td><td>'+percent((s.hold[k].qty+s.hold[k].stake)/assets[k].supply)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Aucune position ouverte.</p>')
  +'<h2 class="section">Ordres en attente</h2>'+(orders.length?cards(orders.map(([o,j])=>'<article class="card"><h3>'+esc(assetName(o.i))+' · '+({limitBuy:'Achat limité',stop:'Stop-loss',take:'Take-profit'}[o.kind])+'</h3><p>'+number.format(o.qty)+' à '+money(o.target)+'</p>'+button('Annuler','cancelOrder',j)+'</article>')):'<p class="muted">Aucun ordre en attente.</p>')
  +'<h2 class="section">Cotations</h2>'+filter+'<div class="table"><table><thead><tr><th>Actif</th><th>Cours</th><th>Dernière séance</th><th>Volume</th></tr></thead><tbody>'
  +rows.map(k=>{const q=s.market[k],last=q.candles.at(-1);return '<tr'+(k===i?' class="selected"':'')+'><td>'+button(assetName(k)+' · '+assets[k].ticker,'selectAsset',k)
   +'</td><td>'+money(q.price)+'</td><td>'+percent(last?last[3]/last[0]-1:0)+'</td><td>'+number.format(last?.[4]||0)+'</td></tr>';}).join('')
  +'</tbody></table></div>'+pager;
}
function estateV2(){
 const owned=s.estates.map((p,i)=>p?i:-1).filter(i=>i>=0), own=listingMode==='owned';
 const [rows,pager]=filterList(own?owned:estateCatalog.map((_,i)=>i),i=>properties[i][0]+(own?' '+countryLabel(s.estates[i].country):''));
 return heading('Immobilier',estateCatalog.length+' catégories · '+owned.length+' biens détenus. Achète, construis ou finance un bien à crédit.')
  +estOverview(owned)+filters([['owned','Mes propriétés']])+(!own?'<div class="card row">'+chooseCountry('estateCountry',selectedCountry)+'</div>':'')
  +'<div class="section">'+cards(rows.map(i=>{
   const [name]=properties[i],p=s.estates[i],available=freeEstate(i)!==undefined,base=propertyCost(i,selectedCountry);
   const leased=estateFinance({level:0,factor:1,lease:true,empty:0,...newProperty(selectedCountry)},i);
   if(!own)return '<article class="card catalog-card estate-card">'+estateImage(i,name)+'<div class="estate-card-content"><h3>'+esc(name)+'</h3>'+metrics([['Prix d’achat',exact(base)],['Apport immobilier',exact(round(base*.35))],['Construction',exact(round(base*.79))],['Solde après achat comptant',exact(round(s.cash-base))],['Bénéfice estimé si loué / s',exact(leased.rent-leased.fee)],['Retour brut estimé si loué',leased.rent>leased.fee?secondsLabel(base/(leased.rent-leased.fee)):'Indéterminé']])
    +'<div class="actions">'+button('Acheter','property',i,0,!available,'primary')+button('Acheter à crédit','property',i,1,!available)+button('Construire','property',i,2,!available)+'</div></div></article>';
   const f=estateFinance(p,i),loan=s.debt.find(d=>d.collateral===i);
   const renovated=estateFinance({...p,level:p.level+1},i);
   const status=p.ready>s.t?'Chantier · '+(p.ready-s.t)+' s':p.lease?(p.empty?'Vacant · '+p.empty+' s':'Loué'):'Disponible';
   return '<article class="card catalog-card estate-card">'+estateImage(i,name)+'<div class="estate-card-content"><h3>'+esc(name)+' · '+esc(countryLabel(p.country))+'</h3>'+metrics([['Statut',status],['Valeur de marché',compact(estateValue(p,i))],
    ['Loyers nets / s',compact(f.rent)],['Impôts / s',compact(f.tax)],['Entretien / s',compact(f.fee)],['Rénovation',p.level+' / 5'],['Locataire',p.tenant+' / 100'],['Crédit restant',compact(loan?.balance||0)]])+(p.level<5&&p.ready<=s.t?'<details><summary>Estimation de la rénovation</summary>'+estimateHTML(renoCost(p,i),{net:f.rent-f.fee,revenue:f.rent+f.tax,expense:f.fee+f.tax},{net:renovated.rent-renovated.fee,revenue:renovated.rent+renovated.tax,expense:renovated.fee+renovated.tax})+'</details>':'')
    +'<div class="actions">'+button(p.lease?'Retirer de la location':'Mettre en location','lease',i,0,p.ready>s.t,'primary')
    +button('Rénover · '+compact(renoCost(p,i)),'renovate',i,0,p.level>=5||p.ready>s.t)
    +button(p.insured?'Résilier l’assurance':'Assurer','insure',i)+button(p.manager?'Retirer le gestionnaire':'Confier à un gestionnaire','manageProperty',i)
    +button('Revendre','sellEstate',i,0,p.ready>s.t)+'</div></div></article>';
  }))+'</div>'+pager;
}
