const oldBank=pages.bank, oldNews=pages.news;
function luxuryV2(){
 const own=listingMode==='owned', [rows,pager]=filterList(luxuries.map((_,i)=>i).filter(i=>!own||s.lux[i]),i=>luxuries[i].name);
 return heading('Marché du luxe',luxuries.length+' objets de prestige. Les œuvres et collections peuvent s’apprécier avec le temps.')
  +'<div class="tiles">'+tile('Collection privée',s.lux.filter(Boolean).length)+tile('Réputation de collection','+'+reputationLux)
  +tile('Entretien / jour',compact(luxMaintenance()))+'</div>'+filters([['owned','Garage et collection']])+cards(rows.map(i=>{
   const [name,price,rep,art]=luxuries[i];
   return '<article class="card catalog-card"><h3>'+name+'</h3>'+metrics([['Prix',compact(price)],['Réputation',rep?'+'+rep:'Aucun bonus'],
    ['Entretien / jour',compact(price*.000035)],['Valeur de revente',compact(luxValue(i))],['Cotation',art?'Œuvre ou collection':'Décote de prestige']])
   +'<div class="actions">'+(s.lux[i]?button('Revendre','sellLuxury',i):button('Acheter','luxury',i,0,s.cash<price,'primary'))+'</div></article>';
  }))+pager;
}
function rankingV2(){
 const rankings=ranking(), [rows,pager]=filterList(rankings,r=>r.name+' '+(r.i>=0?rivalProfile(r.i):'Joueur'));
 return heading('Classement mondial','200 concurrents dotés de six stratégies économiques locales.')
  +'<div class="tiles">'+tile('Ton rang',rankings.findIndex(r=>r.i===-1)+1)+tile('Fortune du leader',compact(rankings[0].value))
  +tile('Liquidations',s.rivals.filter(r=>r.failed).length)+tile('Partenaire',s.partner>=0?rivalName(s.partner):'Aucun')+'</div>'+rkOverview()+filters()
  +'<div class="table"><table><thead><tr><th>Rang</th><th>Groupe</th><th>Stratégie</th><th>Fortune</th><th>Dettes</th><th>Affaires</th></tr></thead><tbody>'
  +rows.map(r=>'<tr'+(r.i===-1?' class="selected"':'')+'><td>'+(rankings.indexOf(r)+1)+'</td><td>'+esc(r.name)+'</td><td>'+(r.i<0?'Joueur':rivalProfile(r.i))+'</td><td>'+compact(r.value)
   +'</td><td>'+compact(r.i<0?totalDebt():s.rivals[r.i].debt)+'</td><td>'+(r.i<0?'Votre groupe':s.rivals[r.i].failed?'Liquidation':
    s.holding?button('Racheter une filiale','rivalDeal',r.i,0)+button('Partenariat','rivalDeal',r.i,1):s.rivals[r.i].owned+' société(s)')+'</td></tr>').join('')
  +'</tbody></table></div>'+pager;
}
