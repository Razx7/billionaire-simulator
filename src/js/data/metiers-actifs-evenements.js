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
