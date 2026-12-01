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
