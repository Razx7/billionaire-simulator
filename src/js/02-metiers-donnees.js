/* === JOBS: Revenus actifs, Proximité, Jobs étudiants & Freelance Digital === */
const jobs = [
 ['Livraison de repas',6,24,0,0,'Effectuer une tournée à vélo (Job étudiant).'],
 ['Soutien scolaire & aide aux devoirs',7,30,0,0,'Service de proximité : cours particuliers pour voisins ou collégiens.'],
 ['Baby-sitting & garde d’enfants',8,35,0,0,'Service de proximité : garde d’enfants en soirée ou weekend.'],
 ['Jardinage & entretien de quartier',8,38,1,0,'Service de proximité : tonte de pelouse et petit bricolage.'],
 ['Lavage de voitures',9,42,2,0,'Nettoyer une voiture et son habitacle.'],
 ['Extra restauration & grande distribution',10,54,3,0,'Job étudiant / saisonnier pendant les weekends ou vacances.'],
 ['Préparateur de commandes saisonnier',11,64,4,0,'Job saisonnier en entrepôt logistique.'],
 ['Vente d’objets',12,73,5,0,'Préparer et vendre des objets récupérés.'],
 ['Rédaction web & traduction',13,92,6,0,'Freelance digital : rédiger des articles, corriger ou traduire des contenus.'],
 ['Montage vidéo pour créateurs',15,115,8,0,'Freelance multimédia : monter des vidéos courtes ou formats longs.'],
 ['Freelance informatique',17,138,9,0,'Dépanner un poste informatique à distance.'],
 ['Design UI & graphisme',19,175,11,0,'Freelance multimédia : création de logos, miniatures et maquettes d’interface.'],
 ['Modélisation 3D sur mesure',21,215,13,0,'Freelance multimédia : concevoir des assets 3D pour le web ou le jeu vidéo.'],
 ['Développement de sites internet',23,265,15,0,'Freelance digital : créer un site vitrine complet pour un client.'],
 ['Scripts d’automatisation Python/JS',24,340,18,0,'Freelance digital : automatiser des tâches répétitives pour une PME.'],
 ['Achat-revente de produits',26,490,22,120,'Avancer le coût d’un lot, puis encaisser la vente.']
];

const roles = [
 ['Employé classique',.12,.07,0],['Commercial',.22,.12,0],['Développeur',.28,.15,1],['Ingénieur',.36,.20,2],['Manager',.42,.16,3],['Directeur financier',.54,.15,5],['Directeur général',.65,.21,7],['Responsable RH',.46,.12,3]
];
const stocks = 'Orme Marchés|Clairrive Hôtellerie|Méridien Forges|Novaxis Cloud|Sillage Capital|Héliandre Énergie|Quartz Fret|Valériane Santé|Verte Ligne Distribution|Belvédère Loisirs|Alliage Motors|Cobalt Logiciels|Solstice Banque|Boréale Réseaux|Estuaire Air|Médinova Laboratoires|Nacre Mode|Horizon Services|Stratech Matériaux|Prisme Jeux|Ambre Assurance|Zénith Solaire|Arc Transit|Opale Diagnostics|Mosaïque Alimentaire|Rivage Immobilier|Atlas Machines|Saphir Données|Falconis Finance|Fluviance Énergie|Nordlys Orbital|Gentiane Médicale'.split('|').map((name,i)=>({
 name,ticker:name.split(/\s+/)[0].slice(0,4).toUpperCase()+String(i+1).padStart(2,'0'),sector:i%8,base:18+(i*37)%220,vol:.012+(i*7%10)*.003,div:i%4===1?0:.00035+(i%5)*.00015,supply:2e6+i*740000
}));
const coins = [
 ['Aurion','AUR',115,.028,.00045,21e6],['Nébula','NBL',23,.065,.0008,45e6],['Circuit','CRT',8.5,.10,.0012,90e6],['Pixel','PXL',2.1,.17,.002,240e6],['Flash','FLH',.45,.23,.003,650e6]
].map(([name,ticker,base,vol,div,supply],i)=>({name,ticker,base,vol,div,supply,sector:3,crypto:true,index:i}));
const properties = [
 ['Studio',22000],['Appartement',67000],['Maison',155000],['Immeuble',580000],['Villa',1450000],['Hôtel',6000000],['Centre commercial',23000000],['Gratte-ciel',110000000],['Île privée',350000000]
];
const techs = [
 ['Automatisation industrielle',1700,[],'Réduit les frais fixes des entreprises de 12 %.'],
 ['Intelligence artificielle',14500,[0],'Augmente de 16 % le chiffre d’affaires des entreprises technologiques.'],
 ['Robotique',76000,[0],'Augmente de 20 % le chiffre d’affaires des entreprises industrielles.'],
 ['Marketing avancé',6300,[],'Augmente la réputation de toutes les entreprises et leur chiffre d’affaires de 8 %.'],
 ['Optimisation logistique',28000,[0],'Réduit les frais du transport de 25 % et les autres frais fixes de 5 %.'],
 ['Énergies renouvelables',125000,[4],'Réduit les frais de minage et les frais fixes liés à l’énergie, améliore l’ESG.'],
 ['Informatique quantique',1900000,[1,2],'Augmente de 25 % le chiffre d’affaires des entreprises technologiques.'],
 ['Technologies spatiales',6500000,[2,5],'Augmente de 25 % le chiffre d’affaires du transport et ouvre les entreprises spatiales.']
];
const luxuries = [
 ['Montre de manufacture',2400,1],['Voiture de sport',38000,2],['Collection d’art',150000,3],['Hypercar',650000,3],['Villa de prestige',1800000,4],['Château',5400000,5],['Yacht',14500000,6],['Jet privé',49000000,0],['Île privée de prestige',250000000,9]
];
const cycles = [
 ['Croissance',1.08,.013,1.04],['Expansion',1.18,.023,1.12],['Bulle spéculative',1.12,.038,1.18],['Krach',.79,-.073,.82],['Récession',.88,-.025,.88],['Reprise',1.02,.006,.97]
];
const events = [
 ['Crise financière mondiale','Le crédit se tend et les actions financières reculent.',4,.70,-.075,1,.95,.18],
 ['Inflation','Les coûts progressent de 24 % et les valeurs immobilières montent.',-1,.98,-.012,1.24,1.18,.18],
 ['Récession','La demande baisse dans tous les secteurs.',-1,.79,-.035,1,.87,.16],
 ['Pénurie de composants','L’industrie produit moins et les titres industriels baissent.',2,.75,-.055,1.13,1,.18],
 ['Révolution technologique','Les entreprises technologiques gagnent des clients et leurs titres progressent.',3,1.35,.065,1,1,.18],
 ['Hausse du prix de l’énergie','L’énergie gagne des clients et les frais généraux augmentent.',5,1.23,.032,1.20,.95,.18],
 ['Grève des employés','La production ralentit et les coûts augmentent.',-1,.88,-.012,1.07,1,.18],
 ['Faillite d’un concurrent','Ses clients renforcent la demande dans le commerce.',0,1.26,.022,1,1,.18],
 ['Opportunité de rachat','Les acquisitions d’entreprises coûtent 18 % moins cher.',-1,1,.004,1,1,.18],
 ['Découverte scientifique','Le secteur de la santé gagne en activité et en Bourse.',7,1.3,.05,1,1,.18],
 ['Modification de la fiscalité','Le taux d’imposition des bénéfices passe à 28 %.',-1,1,-.009,1,1,.28]
];
const LEGACY='billionaire-ultimate-v1', SLOTS=['1','2','3','sandbox'];
let slot='1', KEY='billionaire-global-v2:1', session=false, offlineReport=null;
const SAVE_GROUP='billionaire-global-v2', LIMIT=1e15, DAY=30, MARKET=15, OFFLINE=14400;
const THEME_KEY='billionaire-global-theme-v1';
const VALID_THEMES=['original','slate','emerald','terminal','neon'], THEME_MIG='billionaire-theme-migr58';
function readThemePreference(){
 try{
  let value=localStorage.getItem(THEME_KEY);
  /* une seule fois : l'ancien thème par défaut (Galerie) cède la place à la palette d'origine ; un choix ultérieur de Galerie est respecté */
  if(!localStorage.getItem(THEME_MIG)){localStorage.setItem(THEME_MIG,'1');if(value==='slate'){value='original';localStorage.setItem(THEME_KEY,value);}}
  return VALID_THEMES.includes(value)?value:null;
 }catch{return null;}
}
function writeThemePreference(theme){
 if(!VALID_THEMES.includes(theme))return false;
 try{localStorage.setItem(THEME_KEY,theme);return true;}catch{return false;}
}
function applyTheme(theme){
 if(!VALID_THEMES.includes(theme))theme='original';
 s.theme=theme;
 document.body.dataset.theme=theme;
 const picker=byId('themeSelect');
 if(picker&&picker.value!==theme)picker.value=theme;
 return theme;
}
const tabs = [
 ['dashboard','Tableau de bord','▦'],['work','Travail & Freelance','◷'],['sidehustle','Actifs & Revente','❖'],['business','Entreprises','▣'],['staff','Employés','♙'],['stock','Bourse','↗'],['crypto','Cryptomonnaies','◇'],['estate','Immobilier','⌂'],['bank','Banque & Livrets','▤'],['research','Recherche','◎'],['luxury','Marché du luxe','✦'],['rank','Classement mondial','≡'],['news','Actualités','▧'],['achievements','Succès','★'],['settings','Paramètres','⚙']
];
const countries = [
 ['France',67,2,2],['Canada',41,2,1],['États-Unis',340,3,2],['Mexique',124,0,1],['Brésil',218,1,0],
 ['Argentine',47,0,1],['Chili',20,1,0],['Royaume-Uni',70,3,3],['Allemagne',83,3,2],['Espagne',48,1,2],
 ['Italie',60,2,2],['Portugal',11,1,1],['Pays-Bas',18,3,2],['Norvège',6,3,0],['Suède',11,3,1],
 ['Suisse',9,4,2],['Pologne',38,1,2],['Roumanie',19,0,2],['Maroc',37,0,2],['Égypte',113,0,1],
 ['Kenya',56,0,1],['Afrique du Sud',63,1,2],['Nigeria',225,0,3],['Turquie',86,1,2],['Émirats arabes unis',11,3,0],
 ['Inde',1450,0,2],['Indonésie',280,0,1],['Vietnam',100,0,1],['Chine',1410,1,2],['Japon',123,3,3],
 ['Corée du Sud',52,3,2],['Australie',27,3,2],['Nouvelle-Zélande',5,2,1],['Singapour',6,4,3]
].map(([name,pop,w,e],i)=>({name,pop,wage:.69+w*.15,energy:.77+e*.17,tax:.12+(i*7%12)*.013,
 growth:.004+(i*3%10)*.003,inflation:.006+(i*7%11)*.004,stable:.65+(i*3%9)*.038,
 demand:.83+w*.075+Math.min(pop,350)*.00035}));
const regions=[
 ['Amérique du Nord',[1,2,3]],['Amérique du Sud',[4,5,6]],['Europe',[7,13,14,12,8,16,0,15,17,11,9,10,23]],
 ['Afrique',[18,19,22,20,21]],['Asie',[24,25,28,30,29,27,33,26]],['Océanie',[31,32]]
];
const difficulty = {
 relax:{name:'Détente',pay:1.35,margin:1.13,shock:.65,away:14400},
 normal:{name:'Normal',pay:.37,margin:1,shock:1,away:10800},
 expert:{name:'Expert',pay:.32,margin:.89,shock:1.23,away:7200},
 hardcore:{name:'Hardcore',pay:.26,margin:.79,shock:1.53,away:3600},
 sandbox:{name:'Sandbox',pay:1,margin:1,shock:1,away:14400}
};
const businessGroups = [
 [0,420,'Maraîchage|Ferme céréalière|Vergers coopératifs|Élevage laitier|Exploitation viticole|Serres hydroponiques'],
 [0,650,'Camion de restauration|Épicerie fine|Traiteur|Torréfaction|Fabrique de pâtes|Chaîne de cafés'],
 [0,880,'Librairie|Magasin de sport|Commerce en ligne|Grossiste alimentaire|Maison de maroquinerie|Réseau de magasins'],
 [2,2200,'Carrosserie|Préparation automobile|Fabricant de pneus|Sous-traitance mécanique|Fonderie|Assemblage de véhicules électriques'],
 [2,4700,'Menuiserie|Entreprise de rénovation|Bureau d’études|Fabricant de briques|Travaux publics|Construction modulaire'],
 [6,3800,'Coursier urbain|Déménagement|Messagerie régionale|Entreposage frigorifique|Fret ferroviaire|Logistique portuaire'],
 [4,6800,'Courtier en crédit|Cabinet comptable|Société de gestion|Assureur|Plateforme de paiement|Fonds d’investissement'],
 [3,4400,'Hébergement web|Studio mobile|Cybersécurité défensive|Logiciels industriels|Réseau fibre|Centre de données'],
 [7,9500,'Cabinet paramédical|Optique|Laboratoire d’analyses|Atelier de prothèses|Fabricant de dispositifs médicaux|Recherche clinique'],
 [5,13500,'Installation solaire|Bureau d’efficacité énergétique|Recyclage de batteries|Parc éolien|Hydrogène industriel|Distribution électrique'],
 [1,2400,'Cinéma indépendant|Agence événementielle|Studio musical|Parc de loisirs|Maison d’édition|Galerie d’art'],
 [2,26000,'Extraction de lithium|Raffinerie de métaux|Électronique embarquée|Fabricant de drones civils|Motorisation aéronautique|Composites spatiaux']
];
for(const [sector,base,names] of businessGroups){
 names.split('|').forEach((name,i)=>companies.push([name,Math.round(base*(2.75**i)),sector]));
}
const companyCatalog=companies.slice();
for(let copy=1;copy<=3;copy++)companies.push(...companyCatalog);
const jobTracks = [
 ['Restauration',0,'Aide en cuisine|Serveur|Commis pâtissier|Chef de partie'],
 ['Livraison',0,'Coursier local|Agent de tournée|Livreur frigorifique|Coordinateur de livraisons'],
 ['Commerce',1,'Vendeur en boutique|Merchandiser|Chargé de comptes|Responsable commercial'],
 ['Informatique',1,'Support informatique|Intégrateur web|Analyste données|Architecte logiciel'],
 ['Industrie',2,'Opérateur d’atelier|Technicien qualité|Méthodiste|Responsable d’usine'],
 ['Transport',2,'Agent de quai|Exploitant transport|Planificateur fret|Gestionnaire de flotte'],
 ['Finance',3,'Aide-comptable|Conseiller crédit|Contrôleur de gestion|Analyste financier'],
 ['Immobilier',3,'Assistant locatif|Agent de visites|Négociateur immobilier|Responsable de programmes'],
 ['Management',4,'Assistant d’équipe|Superviseur|Chef de projet|Directeur des opérations'],
 ['Ingénierie',4,'Dessinateur technique|Technicien d’essai|Ingénieur production|Ingénieur systèmes']
];
jobTracks.forEach(([track,diploma,names],i)=>names.split('|').forEach((name,j)=>{
 jobs.push([name,11+i+4*j,32+7*i+(j+1)**2*14,1+3*i+4*j,0,track+' · '+['Mission temporaire','Contrat junior','Contrat confirmé','Contrat senior'][j],j===0?-1:diploma]);
}));
const diplomas=[['Certificat service et livraison',35,75],['Diplôme commerce et numérique',330,130],['Brevet industriel et logistique',1200,180],['Titre finance et immobilier',4500,260],['Master ingénierie et management',16500,360]];
const careerSkills=[['Organisation',65,'Missions 7 % plus courtes par niveau.'],['Négociation',105,'Rémunération majorée de 8 % par niveau.'],['Entrepreneuriat',180,'Frais de création réduits de 2 % par niveau.']];
const prefixes='Alban|Arden|Astor|Boréal|Cime|Dorian|Équinoxe|Fjord|Granit|Halcyon|Ilex|Jade|Kairn|Lumen|Mistral|Noroît|Octant|Pollen'.split('|');
const listedSectors=['Distribution','Habitat','Manufactures','Calcul','Gestion','Renouvelables','Mobilité','Biotechnologie'];
for(let i=0;i<72;i++){
 const sector=i%8, name=prefixes[i%prefixes.length]+' '+listedSectors[sector];
 stocks.push({name,ticker:'GX'+String(i+1).padStart(2,'0'),sector,base:12+(i*43)%290,vol:.009+(i%11)*.004,div:i%3?.00015+(i%7)*.00004:0,supply:4e6+i*520000});
}
const listedCount=stocks.length;
for(const [name,ticker,kind,sector,base,div] of [
 ['Indice Global 104','GLBX','index',-1,100,0],['ETF Technologie','TCHX','etf',3,65,.0002],
 ['ETF Industrie','INDX','etf',2,55,.00023],['ETF Énergie','ENRX','etf',5,48,.00025],
 ['Obligation Global 3 ans','OBG3','bond',-1,100,.00032],['Obligation Industrie','OBI5','bond',2,100,.00044]
])stocks.push({name,ticker,kind,sector,base,div,vol:.009,supply:9e6});
const coinNames='Alvéole|Brume|Céleste|Delta|Écho|Flux|Galène|Halo|Iskra|Juncture|Karma|Lichen|Mirage|Nodus|Onde|Périgée|Quartz|Relais|Sélène|Trame'.split('|');
coinNames.forEach((name,i)=>coins.push({name,ticker:'CX'+String(i+1).padStart(2,'0'),base:.14+(i*13%242)/6,vol:.043+(i%10)*.017,div:.00028+(i%8)*.00012,supply:16e6+i*3e6,sector:3,crypto:true,index:i+5}));
const customAsset=stocks.length+coins.length;
coins.push({name:'Émission privée',ticker:'IPOCO',base:2,vol:.14,div:.00065,supply:12e6,sector:3,crypto:true,index:25});
const estateExtras=[
 ['Chambre étudiante',12500],['Loft',85000],['Duplex',116000],['Résidence étudiante',430000],['Résidence senior',560000],
 ['Résidence de tourisme',670000],['Bureau partagé',125000],['Plateau de bureaux',410000],['Campus tertiaire',4200000],
 ['Local commercial',92000],['Galerie marchande',980000],['Entrepôt urbain',205000],['Entrepôt frigorifique',670000],
 ['Plateforme logistique',3200000],['Atelier industriel',188000],['Usine',2100000],['Parc industriel',10500000],
 ['Auberge',240000],['Complexe touristique',7900000],['Port de plaisance',18000000],['Domaine agricole',490000],['Parking souterrain',380000],
 ['Château historique',600000000],['Stade et complexe sportif',1200000000],['Station de ski',2500000000],['Quartier d’affaires',5000000000],
 ['Aéroport régional',9000000000],['Archipel privé',20000000000],['Ville nouvelle',55000000000],['Mégatour écologique',150000000000]
];
properties.push(...estateExtras);
const estateCatalog=properties.slice();
// Visuels immobiliers spécifiques à chaque catégorie (intégrés au fichier, hors ligne).
const estatePhotos = [];   // rempli par le second bloc <script> en fin de fichier (le jeu fonctionne même s'il est tronqué)

const estatePhotoLabels = ['Studio','Appartement','Maison','Immeuble','Villa','Hôtel','Centre commercial','Gratte-ciel','Île privée'];
function estateImage(i,name=properties[i]?.[0]||'Bien immobilier'){
 const typeIndex=((i%estateCatalog.length)+estateCatalog.length)%estateCatalog.length;
 const label=estatePhotoLabels[typeIndex]||name, photo=estatePhotos[typeIndex];
 return '<div class="estate-visual'+(photo?'':' no-photo')+'">'+(photo?'<img src="'+photo+'" alt="Photo illustrative : '+esc(label)+'" loading="lazy" decoding="async">':'')+'<span class="estate-image-label">'+esc(label)+'</span></div>';
}

for(let copy=1;copy<=3;copy++)properties.push(...estateCatalog);
const labTracks=[
 ['Automatisation',0,2,'Capteurs d’atelier|Contrôle adaptatif|Vision industrielle|Atelier flexible|Maintenance prédictive|Usine autonome'],
 ['Intelligence artificielle',1,3,'Prévision de ventes|Apprentissage distribué|Modèles métiers|Agents logistiques|Calcul optimisé|Planification générative'],
 ['Robotique',2,2,'Préhension robotique|Cobots industriels|Robot mobile|Robot d’inspection|Flotte autonome|Assemblage de précision'],
 ['Énergie',5,5,'Stockage thermique|Gestion intelligente|Photovoltaïque avancé|Récupération de chaleur|Micro-réseaux|Stockage de longue durée'],
 ['Médecine',0,7,'Diagnostic assisté|Analyse biomédicale|Fabrication stérile|Médecine de précision|Imagerie avancée|Plateforme clinique'],
 ['Transport',4,6,'Routage dynamique|Optimisation de flotte|Intermodalité|Motorisation électrique|Fret autonome|Transport synchronisé'],
 ['Spatial',7,6,'Télémétrie|Mini-satellites|Composites orbitaux|Communications spatiales|Véhicules réutilisables|Maintenance orbitale'],
 ['Quantique',6,3,'Simulation quantique|Cryogénie|Contrôle des qubits|Correction d’erreurs|Capteurs quantiques|Calcul hybride'],
 ['Logistique',4,6,'Prévision de stocks|Inventaire RFID|Entrepôt mécanisé|Planification réseau|Traçabilité mondiale|Chaîne intégrée'],
 ['Finance',3,4,'Notation interne|Analyse de risque|Paiement instantané|Assurance paramétrique|Gestion de liquidité|Compensation multidevise'],
 ['Marketing',3,0,'Segmentation|Études locales|Fidélisation|Prix adaptatifs|Marques régionales|Distribution omnicanale'],
 ['Production',0,2,'Contrôle qualité|Économie de matière|Procédés modulaires|Fabrication additive|Jumeau numérique|Production circulaire']
];
labTracks.forEach(([track,first,sector,names],i)=>names.split('|').forEach((name,j)=>{
 const index=techs.length, expense=j%2===0;
 techs.push([name,Math.round((2100+i*1300)*(3.9**j)),[j===0?first:index-1],
  (expense?'−1,2 % de frais fixes':' +1,7 % de chiffre d’affaires')+' dans '+sectors[sector]+'.',
  65+i*6+j*33,sector,expense,track]);
}));
const luxuryGroups=[
 ['Montre',2400],['Sportive',34000],['Hypercar',470000],['Yacht',2500000],['Jet',5500000],
 ['Hélicoptère',800000],['Villa',1100000],['Château',3400000],['Île',18000000],['Œuvre',11000],['Collection',45000]
];
const editions=['Albâtre','Riviera','Solaire','Nuit','Émeraude','Atelier','Héritage','Céleste','Signature'];
luxuryGroups.forEach(([type,base],i)=>editions.forEach((name,j)=>luxuries.push([type+' '+name,Math.round(base*1.63**j),j<2?0:Math.min(j,6),i>=9])));
/* Accès nommés aux lignes des catalogues (non énumérables, donc sans effet sur les sauvegardes ni les destructurations) :
   jobs[i].pay au lieu de jobs[i].pay. Les anciens indices restent valables. */
const nameFields=(table,fields)=>{
 for(const row of table){
  if(Object.prototype.hasOwnProperty.call(row,fields[0]))continue;
  fields.forEach((f,k)=>Object.defineProperty(row,f,{get(){return this[k];}}));
 }
 return table;
};
nameFields(jobs,['name','duration','pay','xp','cost','desc','diploma']);
nameFields(companies,['name','price','sector','tech']);
nameFields(roles,['name','pay','efficiency','level']);
nameFields(luxuries,['name','price','reputation','depreciates']);
tabs.push(['home','Accueil','◈'],['world','Carte du monde','◎'],['holding','Groupe et filiales','▱'],['accounts','Comptabilité','≋'],['logistics','Production','▥']);

