# Journal des modifications — Billionaire Simulator

Toutes les modifications du jeu, de la plus récente à la plus ancienne. Chaque entrée renvoie au commit publié sur `main`
(le jeu en ligne : https://razx7.github.io/billionaire-simulator/ , mis à jour 2 à 5 minutes après l'envoi).

## 2026-12-09

### Tableau de bord : même « / s » que la barre du haut — `21a8982`
- Le revenu par seconde sous la fortune nette est maintenant le même que celui de la barre du haut (toutes sources confondues) ; il n'affichait que le résultat des sociétés, loyers et revenus digitaux.

### Barre du haut : tout ton revenu par seconde — `6152870`
- Le « + X / s » à gauche du solde compte maintenant toutes tes sources d'argent (sociétés, loyers, dividendes, carrière et contrats, énergie, brevets, médias, IA, grands rachats, coentreprises, bourse des amis…), en moyenne sur les 60 dernières secondes. Avant, il n'affichait que le résultat des sociétés, loyers et revenus digitaux.

### Grands rachats : dividende par seconde — `15b901b`
- Dans la page Grands rachats, le dividende (offres, groupes détenus, total) est affiché par seconde au lieu de par jour. Le versement reste quotidien.

### Défi accompli moins envahissant — `cb42885`
- L'écran plein cadre « Défi accompli » n'apparaît plus qu'un défi réussi sur dix (10ᵉ, 20ᵉ…). Les autres défis sont toujours notés dans le journal.

## 2026-12-05

### Chasse aux bugs : 10 corrections — `3f029dd` (publié avec `15564a9`)
- Fiches des sociétés : « Charges après » n'affiche plus « NaN € » dans les cartes de décision.
- Une partie abîmée (fichier modifié, ancienne version) ne plante plus et n'est plus refusée à cause d'un seul module :
  niveaux des produits numériques, projets et locations, lots d'occasion, incident logistique, note ESG et noms de clients sont réparés au chargement
  (avant : partie refusée, fortune infinie, pages en erreur ou « [object Object] » dans le Travail).
- Plus de saccade d'une demi-seconde au déblocage d'un trophée : la statuette 3D est dessinée juste après l'écran.
- L'écran « Achat majeur » s'affiche aussi pour les biens achetés depuis l'Immobilier, avec son texte.
- Holding (cartes) : les boutons d'actions passent à la ligne au lieu de déborder sur la carte voisine.
- Texte plus lisible : étapes faites du parcours sur la carte claire du tableau de bord, « Ton téléphone » sur la page Luxe.
- Nouveaux contrôles automatiques à chaque vérification complète : robot qui clique partout (12 000 actions sans anomalie),
  sauvegardes abîmées (10 000 essais), parties de 3 ans dans les 5 modes, toutes les pages × 7 thèmes × 3 tailles d'écran.

## 2026-12-04

### Gros montants : affichage et sauvegarde fiabilisés — `5d28565`

- Un montant proche d'un palier ne s'affiche plus « 1 000 M € » : il passe à « 1 Md € » (idem k → M, Md → T).
- Au-delà de 1 000 T €, de nouvelles unités (Qa, Qi, Sx) évitent les nombres interminables.
- Une partie dont l'argent dépasse le plafond du jeu n'est plus écartée au chargement : l'argent est ramené au plafond.

### Synergies : les systèmes du jeu se renforcent entre eux — `39c64e2`
- 7 liens « source → cible » : Immobilier loué → Commerce, Transport → Commerce et Industrie, Énergie → Industrie et Technologie,
  Brevets → Technologie et Santé, Finance → loyers, Studio média → Commerce et Services, Luxe → Services.
- Bonus par unité, plafonné par lien et à +25 % par secteur ; appliqué au chiffre d'affaires et aux loyers.
- Nouvelle page **Pilotage › Synergies** (bonus actuel, barre, comment l'augmenter, bouton « Y aller »),
  carte en haut de **Mes sociétés**, message « Nouvelle synergie » à la première activation.

### Thème « Prestige » par défaut — `6795183`
- Le noir laqué et l'or du menu principal dans tout le jeu : boutons principaux et domaine actif en or, filets d'or,
  titres à empattements, photos réchauffées, carte de décision sombre.
- Passage automatique depuis Empire ou Original (une seule fois) ; on peut toujours changer de thème dans Partie › Paramètres.

### Boutique de téléphones — `ecda367`
- 6 modèles (Basic S, Nova 12, Nova 15 Pro, Fold X, Aurum Édition Or, Diamant Royal) qui changent l'apparence du téléphone.
- Appli **Boutique** sur l'écran d'accueil du téléphone et rubrique **Téléphones** dans Patrimoine › Luxe ; revente à 70 %.

### Écran titre et animations du téléphone — `1cf1010`
- Titre et carte de membre de nouveau visibles quand l'appareil réduit les animations.
- Bouton du téléphone caché sur l'écran titre ; animations d'ouverture, de navigation et de notifications du téléphone.

### Téléphone : écran d'accueil, appli Immo et appli Alertes — `2279fd4`
- **Immo** : acheteurs qui négocient les biens rénovés, choix des locataires, demandes des locataires.
- **Alertes** : dilemmes, décisions rapides, défis et propositions d'amis au même endroit.

### Revendo — `eef7842`, `7d8b8bf`
- Achat-revente d'occasion sur un téléphone, avec des acheteurs qui négocient (offres, contre-offres).
- Onglets du bas centrés ; vraie heure et vraie date dans la barre d'état.

### Interface — `e0505d9`, `748e25c`, `a034672`, `7583b5c`, `5fbe18c`
- Les boutons « Acheter » se réactivent tout seuls quand l'argent arrive.
- Prix qui clignotent plus discrètement (couleur du nombre seulement).
- Écran titre sur une seule page, sans barre de défilement.
- Tableau de bord : fortune nette au style du solde, colonne « Ton empire ».
- Menu principal « Luxe et prestige » : noir laqué et or, poussière d'or, carte de membre sur grand écran.

### Tutoriel sur téléphone — `cec6683`

## 2026-12-03

- Tutoriel guidé pas à pas, coup de pouce pour la 1re société, version téléphone — `c21bf1c`, `134475c`, `83b0c5e`
- Réinvestir en un clic ; cohérence du multijoueur — `252d0f6`
- Grands rachats (dès 10 M€) ; fortune nette affichée sans la dette de vie — `ebf6375`
- Démarrage adouci, carte « Ton argent dort » — `fc43ed5`
- Retours des testeurs (alerte de trésorerie, frais de vie, libellés, cibles tactiles) — `3ec9086`, `722827a`, `2173586`
- Ouverture progressive des domaines (Détente et Normal) — `205ed16`
- Tableau de bord en salle de pilotage — `22d2d79`
- Trophées 3D et centrales 3D refaits, direction 3D commune — `0d4b08f`, `bf0abcb`, `067cba5`
- Énergie : centrales du joueur, jusqu'à −60 % de frais d'énergie — `c815d3a`
- Scène de l'empire vivante et chiffres vivants — `b8a7c95`
- Habillage dégradé pour tous les thèmes ; écran titre (Paramètres, aperçu des thèmes) — `2fb4999`, `f1251f3`, `8ad5230`, `308fa85`
- Multijoueur : stockage D1, déploiement automatique, bourse des amis, duels, coentreprises — `bd24616`, `9137676`, `a4f5188`, `30afb15`, `f8cd299`

## 2026-12-02

- Multijoueur dans l'empire (amis dans la scène, classement de salle) — `032e20b`
- Boucle vivante : retours sur les cartes, décisions rapides — `ba795c7`
- Thèmes de dynastie, événements à enjeu (10 dilemmes) — `d633998`, `45f4802`, `1a280a7`
- Trophées (mur de succès, statuettes 3D) — `3119462`, `a10c9a8`
- Objectif visible, défis courts, retour de session — `5167b11`
- Moments d'achat plein cadre, gains flottants — `1e22633`, `45a89fd`
- Dette de vie visible ; barre du haut sur une ligne — `2310f4b`, `05c28c0`, `529cf33`
- Fluidité, allègement, passe mobile, tableaux en cartes — `c7b806d`, `a3d8a6c`, `5ee8f69`, `8f19f80`
- Ambiance sonore et musique générative — `e5e43de`
- Vue Empire en volume — `d429a59`
