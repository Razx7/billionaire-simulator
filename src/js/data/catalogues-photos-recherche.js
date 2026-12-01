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

