function worldPage(){
 ensureV4();
 const c=place(selectedCountry);
 const count=i=>s.businesses.filter(b=>b?.office.country===i).length+s.estates.filter(p=>p?.country===i).length;
 const lobbyActive=s.v4.lobby[selectedCountry]>s.t;
 const lobbyCost=round(45000*c.demand);
 const map='<svg class="world-map" viewBox="0 0 520 '+mapH+'" role="group" aria-label="Carte économique mondiale"><path class="grat" d="'+mapGrat+'"/>'+mapShapes.map(path=>'<path d="'+path+'"/>').join('')+mapWater.map(path=>'<path class="water" d="'+path+'"/>').join('')
  +markerPoints.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4.3" class="'+(count(i)?'owned ':'')+(i===selectedCountry?'active':'')+'" data-country="'+i+'" role="button" tabindex="0" aria-label="'+esc(countries[i].name)+'"><title>'+esc(countries[i].name)+'</title></circle>').join('')+'</svg>';
 return heading('Carte du monde & Géopolitique','34 pays aux profils économiques distincts. Déploie des campagnes de lobbying pour alléger la fiscalité locale.')
  +'<div class="split"><section class="card">'+map+'</section><section class="card"><h2>'+esc(c.name)+'</h2>'+chooseCountry('worldCountry',selectedCountry)
  +metrics([['Population',c.pop+' millions'],['Impôt sur le bénéfice',percent(effectiveTax(c))+(lobbyActive?' (Lobbying actif)':'')],['Main-d’œuvre',percent(c.wage)],['Croissance indicative',percent(c.growth)],
   ['Inflation indicative',percent(c.inflation+s.macroData.inflation*.45)],['Pouvoir d’achat',percent(c.demand)],['Coût de l’énergie',percent(c.energy*s.macroData.energy)],
   ['Stabilité',percent(c.stable)],['Demande locale',percent(c.demand*macro()[1])],['Implantations',count(selectedCountry)]])
  +'<div class="actions">'+jump('Créer une entreprise ici','business',true)+jump('Acheter un bien ici','estate')
  +button(lobbyActive?'Lobbying actif ('+(s.v4.lobby[selectedCountry]-s.t)+' s)':'Lobbying fiscal · '+compact(lobbyCost),'lobbyCountry',selectedCountry,0,!s.holding||lobbyActive||s.cash<lobbyCost)+'</div></section></div>'
  +'<div class="grid section">'+regions.map(([name,indices])=>'<section class="card"><h3>'+name+'</h3><div class="actions">'+indices.map(i=>button(countries[i].name,'country',i)).join('')+'</div></section>').join('')+'</div>';
}
