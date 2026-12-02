/* === Navigation par domaines ===
   Les 32 pages sont rangées en 8 domaines. Le menu latéral n'affiche que les domaines ; en haut de chaque page, une barre d'onglets
   permet de passer d'une page voisine à l'autre. Les identifiants de pages (donc les sauvegardes, raccourcis et liens) ne changent pas. */
const HUBS=[
 ['pilot','Pilotage','dashboard',[['dashboard','Tableau de bord'],['empire','Vue Empire'],['alerts','Alertes'],['search','Recherche']]],
 ['income','Revenus','work',[['work','Travail'],['sidehustle','Revente & projets'],['flip','Rénovation-revente'],['tenders','Marchés publics'],['media','Studio média']]],
 ['firms','Entreprises','business',[['owned','Mes sociétés'],['business','Catalogue'],['staff','Employés'],['logistics','Production'],['research','Recherche'],['patents','Brevets'],['holding','Groupe']]],
 ['markets','Marchés','stock',[['stock','Bourse'],['crypto','Cryptomonnaies'],['margin','Découvert & levier'],['angel','Start-ups']]],
 ['wealth','Patrimoine','estate',[['estate','Immobilier'],['luxury','Luxe'],['auction','Salle des ventes']]],
 ['bank','Banque','bank',[['bank','Livrets & crédits'],['accounts','Comptabilité']]],
 ['world','Monde','world',[['world','Carte du monde'],['rank','Classement'],['rivalry','Rivalités']]],
 ['game','Partie','settings',[['settings','Paramètres'],['achievements','Succès'],['news','Actualités'],['home','Menu principal']]]
];
const hubOfTab=id=>HUBS.find(h=>h[3].some(p=>p[0]===id));
const hubLast={};
let newsAll=false;
function navLayout(){
 const unread=Math.max(0,s.log.length-alertSeen);
 return button(navCompact?'Déplier le menu':'Réduire le menu','collapseNav')+'<div class="hubs">'+HUBS.map(([id,title,icon,pages])=>{
  const target=hubLast[id]||pages[0][0], current=pages.some(p=>p[0]===tab);
  const badge=id==='pilot'&&unread>0?'<i class="badge">'+Math.min(99,unread)+'</i>':'';
  return '<button data-i="'+tabIndex(target)+'" data-hub="'+id+'"'+(current?' aria-current="page"':'')+' title="'+esc(title)+'"><span class="ico">'+navIcon(icon)+'</span><b>'+esc(title)+'</b>'+badge+'</button>';
 }).join('')+'</div>';
}
function hubNav(){
 if(!session)return '';
 const h=hubOfTab(tab);
 if(!h)return '';
 const unread=Math.max(0,s.log.length-alertSeen);
 return '<div class="subnav" role="navigation" aria-label="'+esc(h[1])+'">'+h[3].map(([id,label])=>
  '<button class="subtab" data-action="go" data-i="'+tabIndex(id)+'" data-j="0"'+(id===tab?' aria-current="page"':'')+'><span class="st-ico">'+tabIco(id,16)+'</span>'+esc(label)+(id==='alerts'&&unread>0?'<i class="badge">'+Math.min(99,unread)+'</i>':'')+'</button>').join('')+'</div>';
}
actions.newsMore=()=>{newsAll=!newsAll;};
/* Actualités : conjoncture d'abord, journal ensuite (et limité), au lieu d'une page de 9 000 px où les indicateurs étaient tout en bas */
function newsV2(){
 const m=s.macroData, ev=activeEvent(), disrupt=activeDisruption();
 const rows=[...s.log].reverse().slice(0,newsAll?90:12);
 return heading('Actualités','Suis la conjoncture, les événements macroéconomiques et les incidents logistiques.')
  +'<div class="tiles">'+tile('Phase du cycle',macro()[0])+tile('Inflation',percent(m.inflation))+tile('Chômage',percent(m.unemployment))
  +tile('Taux directeur',percent(m.rate))+tile('Confiance',percent(m.confidence))+tile('Prix de l’énergie',percent(m.energy))+tile('Matières premières',percent(m.materials))+'</div>'
  +'<div class="grid section"><section class="card"><h2>En ce moment</h2><p class="muted">Prochaine phase dans '+(420-s.t%420)+' s · prochain événement dans '+(270-s.t%270)+' s.</p>'
  +(ev?'<p><strong class="gold">'+esc(ev[0])+'</strong> · '+(s.eventUntil-s.t)+' s restantes</p><p>'+esc(ev[1])+'</p>':'<p>Aucun événement macroéconomique temporaire en cours.</p>')
  +(disrupt?'<p class="bad">Incident logistique actif : '+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes)</p>':'')+'</section>'
  +'<section class="card"><h2>Perspectives</h2><p>Prochaine phase du cycle : <strong>'+esc(cycles[(s.cycle+1)%cycles.length][0])+'</strong>. La conjoncture attendue modifie la demande, les revenus locatifs et le sentiment de marché. Les événements temporaires peuvent accentuer ou compenser cette évolution.</p></section></div>'
  +'<section class="card section"><h2>Journal économique</h2>'+rows.map(([t,title,body])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+' · '+t+' s</small><h3>'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join('')
  +(s.log.length>12?'<div class="actions">'+button(newsAll?'Réduire le journal':'Afficher les '+s.log.length+' entrées','newsMore')+'</div>':'')+'</section>';
}
pages.news=newsV2;


