function achievementV2(){
 const [rows,pager]=filterList(goals.map((_,i)=>i).filter(i=>listingMode!=='ready'||s.marks.includes(i)&&!s.claimed.includes(i)),i=>goals[i][0]+' '+goals[i][1]);
 return heading('Objectifs et succès',s.claimed.length+' / '+goals.length+' récompenses. '+s.lifetimeJobs+' contrats sur toutes les dynasties.')
  +'<div class="grid">'+periodObjectives.map((g,i)=>'<section class="card"><h2>'+(i?'Objectif hebdomadaire':'Objectif quotidien')+'</h2><p>'+g.label+'</p>'
   +'<progress max="'+g.target+'" value="'+Math.min(g.target,periodProgress(i))+'"></progress><p>'+periodProgress(i)+' / '+g.target+' · '+compact(g.reward)+'</p>'
   +button('Récupérer','periodic',i,0,periodProgress(i)<g.target||s.periodClaims[g.key]===Math.floor(s.t/g.window))+'</section>').join('')+'</div>'
  +'<div class="tiles section">'+tile('Recettes',compact(s.stats.earned))+tile('Dépenses',compact(s.stats.spent))+tile('Missions',s.stats.jobs)
  +tile('Dividendes',compact(s.stats.dividends))+tile('Intérêts',compact(s.stats.interest))+tile('Liquidations et saisies',s.defaults)+'</div>'
  +filters([['ready','Récompenses disponibles']])+cards(rows.map(i=>'<article class="card catalog-card"><h3>'+goals[i][0]+'</h3><p>'+goals[i][1]+'</p><p class="gold">'+compact(goals[i][2])+'</p>'
   +'<div class="actions">'+button(s.claimed.includes(i)?'Récompense récupérée':s.marks.includes(i)?'Récupérer':'Objectif en cours','claim',i,0,s.claimed.includes(i)||!s.marks.includes(i),'primary')+'</div></article>'))+pager
  +'<section class="card section"><h2>Dynastie</h2><p>Prestige '+s.prestige+' / 12 · Record historique '+compact(s.legacyWorth)+'. Une nouvelle dynastie donne 500 € par rang et améliore la rémunération de 2,5 % par rang.</p>'
  +button('Recommencer avec prestige','prestige',0,0,worth()<1e12||s.profile.mode==='sandbox'||s.prestige>=12)+'</section>';
}
function settingsV2(){
 return heading('Paramètres','Personnalise la vitesse, le thème visuel, les effets sonores et tes sauvegardes.')
  +'<div class="grid"><section class="card"><h2>Affichage, Thème & Audio</h2>'+select('Vitesse','speed',[[.5,'×0,5'],[1,'×1'],[2,'×2'],[4,'×4']],s.speed)
  +'<div class="section">'+select('Thème visuel','themeSelect',[['empire','Empire (nuit vitrée)'],['original','Original (vert & or)'],['slate','Galerie (clair)'],['emerald','Nuit (bleu)'],['terminal','Terminal'],['neon','Néon']],s.theme||'original')+'</div>'
  +'<div class="form-row section">'+checkLabel('Animations','motion',s.motion)+checkLabel('Affichage compact','compactUI',s.compactUI)+checkLabel('Notifications empilables','notifications',s.notifications)+checkLabel('Audio génératif (Web Audio)','sound',s.sound)+'</div>'
  +'<div class="actions">'+button(s.paused?'Reprendre':'Mettre en pause','pause',0,0,!session)+button('Plein écran','full')+'</div></section>'
  +'<section class="card"><h2>Sauvegarde</h2><p>'+esc(browserSlotLabel(slot,SLOTS.indexOf(slot)))+' · Révision '+s.revision+'</p><p class="muted">Copie IndexedDB : '+(idbOK?'active':'indisponible')+'</p>'
  +'<div class="actions">'+button('Sauvegarder avec copie de secours','manualSave',0,0,!session)+button('Exporter en JSON','export',0,0,!session)
  +button('Importer en JSON','import')+button('Télécharger la copie de secours','recover',0,0,!readSlot(KEY+':backup')&&!readSlot(KEY+':recovery'))+'</div>'
  +(s.saveHistory.length?'<h3 class="section">Dernières sauvegardes</h3><ul>'+s.saveHistory.slice(-4).reverse().map(([rev,when])=>'<li>Révision '+rev+' · '+new Date(when).toLocaleString('fr-FR')+'</li>').join('')+'</ul>':'')+'</section>'
  +'<section class="card"><h2>Progression hors connexion</h2><p>Plafond actuel '+modes().away/3600+' h. La pause suspend la progression.</p>'+jump('Retour à l’accueil','home')+'</section></div>';
}
