/* ---------- Pages ---------- */
function distressPage(){
 x3Refresh();
 const e=s.v4.x3.distress;
 const items=e.lots.map(l=>{
  const slotFree=l.kind==='biz'?freeCompany(l.item)!==undefined:freeEstate(l.item)!==undefined;
  const who=l.from>=0?'Liquidation de '+esc(rivalName(l.from)):'Faillite d’un exploitant';
    return '<article class="card catalog-card"><small>'+who+'</small><h3>'+esc(distressName(l))+'</h3>'+metrics([
   ['Type',l.kind==='biz'?'Société · niveau '+l.level:'Bien immobilier'],['Valeur estimée',exact(l.est)],['Prix demandé',exact(l.price)],
   ['Décote','<span class="good">'+Math.round((1-l.price/l.est)*100)+' %</span>'],['Audit','<span class="stars">'+stars(l.signal)+'</span>'],['Reste',tleft(l.until-s.t)]])
   +'<p class="muted">Dettes éventuelles et état réel ne sont connus qu’après l’achat.</p>'
   +'<div class="actions">'+button(slotFree?'Acheter · '+compact(l.price):'Quatre exemplaires déjà détenus','distressBuy',l.id,0,!slotFree||s.cash<l.price,'primary')+'</div></article>';
 });
 return heading('Liquidations','Quand un concurrent est liquidé, ou qu’un exploitant fait faillite pendant une crise, ses actifs sont bradés pendant quelques minutes. Achète vite, mais méfie-toi : l’état réel et les dettes cachées ne se révèlent qu’après la signature.')
  +'<div class="tiles">'+tile('Ventes en cours',e.lots.length+' / '+DISTRESS_MAX)+tile('Actifs acquis',e.bought)+tile('Valeur réelle gagnée',compact(e.gain),e.gain<0?'bad':'good')+tile('Phase du cycle',macro()[0])+'</div>'
  +'<h2 class="section">Ventes du moment</h2>'
  +(items.length?cards(items):'<div class="card"><p>Aucune vente en difficulté pour le moment. Elles apparaissent quand un concurrent est liquidé et plus souvent pendant un krach ou une récession. Garde de la trésorerie : elles ne durent que quelques minutes.</p>'+jump('Voir les rivalités','rivalry')+'</div>');
}
function tradePage(){
 x3Refresh();
 const e=s.v4.x3.trade, d=tradeDraft, insured=d.ins==='1';
 if(d.from===d.to)d.to=(d.from+1)%countries.length;
 const pO=tradePrice(d.g,d.from), pD=tradePrice(d.g,d.to), margin=tradeMargin(d.g,d.from,d.to,insured), dur=tradeDuration(d.from,d.to), cap=tradeShipCap(e);
 const routes=tradeBestRoutes(d.g,insured), dis=activeDisruption();
 const ships=e.shipments.length?'<h2 class="section">En mer</h2><div class="table"><table><thead><tr><th>Cargaison</th><th>Trajet</th><th>Investi</th><th>Arrivée</th><th>Assurance</th></tr></thead><tbody>'
  +e.shipments.map(sh=>'<tr><td><strong>'+esc(TRADE_GOODS[sh.g][0])+'</strong></td><td>'+countryLabel(sh.from)+' → '+countryLabel(sh.to)+'</td><td>'+compact(sh.cost)+'</td><td>'+tleft(sh.arrive-s.t)+(sh.delayed?' <small class="bad">retardée</small>':'')+'</td><td>'+(sh.insured?'Oui':'Non')+'</td></tr>').join('')+'</tbody></table></div>':'';
 return heading('Commerce international','Achète des marchandises là où elles sont bon marché et revends-les dans un pays où elles sont chères. Les cours varient avec le temps, tes propres achats les font bouger, les droits de douane et les incidents logistiques réduisent la marge.')
  +'<div class="tiles">'+tile('Expéditions en mer',e.shipments.length+' / '+tradeSlots(e))+tile('Cargaisons livrées',e.done)+tile('Résultat cumulé',compact(e.profit),e.profit<0?'bad':'good')+tile('Plafond par expédition',compact(cap))+tile('Flotte','niveau '+e.fleet+' / 5')+'</div>'
  +(dis?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Incident logistique :</strong> '+esc(dis.label)+'. Les cargaisons qui touchent cette région seront retardées.</div>':'')
  +ships
  +'<section class="card section"><h2>Nouvelle expédition</h2><div class="form-row">'
  +select('Marchandise','tradeGood',TRADE_GOODS.map((g,i)=>[i,g[0]]),d.g)+select('Pays d’achat','tradeFrom',positionOptions,d.from)+select('Pays de vente','tradeTo',positionOptions,d.to)
  +entry('Montant investi (€)','tradeAmount',Math.min(cap,Math.round(cap/2)),'number','min="100" step="100"')+select('Assurance (+3 %)','tradeIns',[['0','Sans assurance'],['1','Assurée']],d.ins)+'</div>'
  +metrics([['Cours à l’achat',exact(pO)],['Cours à la vente',exact(pD)],['Droits de douane à l’arrivée',pct1(tradeTariff(d.g,d.to))],['Frais',pct1(TRADE_FEE+(insured?TRADE_INSURANCE:0))],['Durée de la traversée',tleft(dur)],
   ['Marge estimée aux cours du jour','<span class="'+(margin>=0?'good':'bad')+'">'+pct1(margin)+'</span>']])
  +'<p class="muted section">Le cours à l’arrivée peut être différent. Environ une cargaison sur seize est pillée (40 % perdus, 10 % si elle est assurée).</p>'
  +'<div class="actions">'+button('Expédier','tradeShip',0,0,e.shipments.length>=tradeSlots(e),'primary')+'</div></section>'
  +'<h2 class="section">Meilleures routes pour « '+esc(TRADE_GOODS[d.g][0])+' »</h2><div class="table"><table><thead><tr><th>Achat</th><th>Vente</th><th>Marge aux cours du jour</th><th>Durée</th><th></th></tr></thead><tbody>'
  +routes.map(([a,b,m])=>'<tr><td>'+countryLabel(a)+'</td><td>'+countryLabel(b)+'</td><td class="'+(m>=0?'good':'bad')+'">'+pct1(m)+'</td><td>'+tleft(tradeDuration(a,b))+'</td><td>'+button('Préparer','tradePick',a,b)+'</td></tr>').join('')+'</tbody></table></div>'
  +'<section class="card section"><h2>Flotte</h2><p class="muted">Chaque niveau ajoute une expédition simultanée et augmente le plafond par expédition.</p>'
  +'<div class="actions">'+button(e.fleet>=5?'Niveau maximal':'Agrandir la flotte · '+compact(tradeFleetCost(e)),'tradeFleet',0,0,e.fleet>=5||s.cash<tradeFleetCost(e))+'</div></section>';
}
function studioPage(){
 x3Refresh();
 const e=s.v4.x3.studio, boost=Math.round(mediaBonus()*1.2);
 const items=e.projects.map((p,i)=>{
  const t=studioTypes[p.type], tier=studioTiers[p.tier];
  let body='';
  if(p.state==='dev'){
   body=metrics([['Étape','Production'],['Sortie de l’avant-première dans',tleft(p.devEnd-s.t)],['Budget',exact(p.cost)]])+'<progress max="'+t.dev+'" value="'+Math.max(0,Math.min(t.dev,s.t-p.start))+'"></progress>'
    +'<div class="actions">'+button('Abandonner · récupérer '+compact(Math.round(p.cost*.4)),'studioCancel',i)+'</div>';
  }else if(p.state==='preview'){
   body=metrics([['Étape','Avant-première'],['Avis du public','<span class="stars">'+stars(p.signal)+'</span>'],['Campagne marketing',p.mkt+' / 3'],['Sortie automatique dans',tleft(p.previewUntil-s.t)]])
    +'<div class="actions">'+button('Campagne · '+compact(Math.round(p.cost*.1)),'studioMarket',i,0,p.mkt>=3||s.cash<Math.round(p.cost*.1))+button('Sortir maintenant','studioLaunch',i,0,false,'primary')+button('Abandonner','studioCancel',i)+'</div>';
  }else{
   body=metrics([['Étape','En salles'],['Accueil','<span class="'+(p.cls>=2?'good':p.cls===0?'bad':'')+'">'+studioClasses[p.cls]+'</span>'],['Recettes versées',exact(p.paid)+' / '+exact(p.total)],['Fin d’exploitation dans',tleft(p.tailEnd-s.t)]])+'<progress max="'+Math.max(1,p.total)+'" value="'+p.paid+'"></progress>';
  }
  return '<article class="card"><small>'+t.n+' · '+tier[0].toLowerCase()+'</small><h3>'+esc(p.name)+'</h3>'+body+'</article>';
 });
 const hist=e.history.length?'<h2 class="section">Dernières sorties</h2><div class="table"><table><thead><tr><th>Titre</th><th>Type</th><th>Accueil</th><th>Résultat net</th></tr></thead><tbody>'
  +[...e.history].reverse().map(h=>'<tr><td><strong>'+esc(h.name)+'</strong></td><td>'+studioTypes[h.type].n+'</td><td>'+studioClasses[h.cls]+'</td><td class="'+(h.profit>=0?'good':'bad')+'">'+(h.profit>=0?'+':'')+compact(h.profit)+'</td></tr>').join('')+'</tbody></table></div>':'';
 const opts=studioTypes.map((t,i)=>[i,t.n+' · '+secondsLabel(t.dev)+' de production']), tiers=studioTiers.map((t,i)=>[i,t[0]]);
 return heading('Studio de production','Finance des films, des séries et des jeux vidéo. Le succès est incertain : un avant-première te donne un indice, et tu peux soutenir la sortie par une campagne, la lancer ou abandonner. Ton Studio média augmente tes chances.')
  +'<div class="tiles">'+tile('Productions',e.projects.length+' / '+STUDIO_MAX)+tile('Succès et cartons',e.hits,'good')+tile('Flops',e.flops,e.flops?'bad':'')+tile('Résultat cumulé',compact(e.profit),e.profit<0?'bad':'good')+tile('Bonus du studio média',boost?'+'+boost+' pts de chances':'Aucun')+'</div>'
  +(items.length?'<h2 class="section">Productions en cours</h2>'+cards(items):'')
  +'<section class="card section"><h2>Lancer une production</h2><div class="form-row">'+select('Type','studioType',opts,0)+select('Budget','studioTier',tiers,1)+'</div>'
  +'<div class="table section"><table><thead><tr><th>Budget</th>'+studioTypes.map(t=>'<th>'+t.n+'</th>').join('')+'</tr></thead><tbody>'
  +studioTiers.map((tier,k)=>'<tr><td><strong>'+tier[0]+'</strong></td>'+studioTypes.map((t,j)=>'<td>'+exact(studioCost(j,k))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  +'<p class="muted section">Un gros budget améliore un peu les chances. Une série rapporte de façon plus régulière, un jeu vidéo est plus risqué mais peut rapporter beaucoup plus.</p>'
  +'<div class="actions">'+button('Lancer la production','studioStart',0,0,e.projects.length>=STUDIO_MAX,'primary')+'</div></section>'
  +hist;
}
const _handleChangeX3=handleChange;
handleChange=function(target){
 if(target.id==='tradeGood'){tradeDraft={...tradeDraft,g:Number(target.value)};render(true);return;}
 if(target.id==='tradeFrom'){tradeDraft={...tradeDraft,from:Number(target.value)};render(true);return;}
 if(target.id==='tradeTo'){tradeDraft={...tradeDraft,to:Number(target.value)};render(true);return;}
 if(target.id==='tradeIns'){tradeDraft={...tradeDraft,ins:target.value};render(true);return;}
 _handleChangeX3(target);
};
tabs.push(['distress','Liquidations','▼'],['trade','Commerce international','⇄'],['studio','Studio de production','▶']);
pages.distress=distressPage;pages.trade=tradePage;pages.studio=studioPage;
HUBS[1][3].push(['trade','Commerce international'],['studio','Studio de production']);
HUBS[4][3].push(['distress','Liquidations']);


