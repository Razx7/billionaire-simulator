# Fichiers de src/js (dans l'ordre de chargement)

| Fichier | Lignes | Ko | Fonctions | Constantes | Dépend surtout de |
|---|---:|---:|---:|---:|---|
| core/00-prelude.js | 4 | 0 | 0 | 1 |  |
| core/registre.js | 18 | 1 | 9 | 1 | ui/rendu-et-navigation(1), ui/dispatch-temps-demarrage(1), core/etat-v4-et-migration(1) |
| core/audio.js | 29 | 1 | 0 | 1 |  |
| data/societes.js | 11 | 1 | 0 | 2 |  |
| data/metiers-actifs-evenements.js | 62 | 5 | 0 | 9 | ui/actions-de-base(1), core/objectifs-et-marches(1) |
| core/emplacements-et-themes.js | 30 | 1 | 3 | 5 | core/00-prelude(1), core/aides-economie(1) |
| data/onglets-pays-regions.js | 43 | 3 | 0 | 5 | pages/banque-et-actualites-anciennes(2), data/societes(1), core/outils-formats(1) |
| data/catalogues-photos-recherche.js | 99 | 8 | 1 | 17 | data/metiers-actifs-evenements(7), core/etat-initial-et-valeurs(2), data/societes(2) |
| data/catalogues-revente-projets.js | 29 | 2 | 0 | 4 |  |
| core/outils-formats.js | 15 | 0 | 0 | 9 |  |
| core/assainissement-et-formats.js | 14 | 1 | 0 | 3 | core/outils-formats(3), core/validation-sauvegarde(1) |
| core/graphiques-communs.js | 39 | 1 | 5 | 1 | core/outils-formats(1) |
| core/aides-profil-et-modes.js | 35 | 2 | 0 | 27 | data/onglets-pays-regions(3), data/catalogues-photos-recherche(2), core/etat-initial-et-valeurs(2) |
| core/etat-v4-et-migration.js | 93 | 5 | 6 | 1 | data/catalogues-revente-projets(4), core/outils-formats(3), data/metiers-actifs-evenements(3) |
| core/aides-economie.js | 47 | 2 | 5 | 17 | core/etat-initial-et-valeurs(4), data/metiers-actifs-evenements(2), data/catalogues-photos-recherche(2) |
| core/simulation-evenements.js | 113 | 4 | 4 | 0 | core/outils-formats(6), core/etat-initial-et-valeurs(6), data/metiers-actifs-evenements(2) |
| core/comptabilite-permis-codage.js | 132 | 8 | 9 | 4 | data/metiers-actifs-evenements(3), core/etat-initial-et-valeurs(3), core/outils-formats(3) |
| core/etat-initial-et-valeurs.js | 123 | 8 | 14 | 26 | core/aides-economie(10), data/metiers-actifs-evenements(9), core/aides-profil-et-modes(6) |
| core/objectifs-et-marches.js | 67 | 4 | 1 | 4 | core/etat-initial-et-valeurs(5), core/outils-formats(4), data/catalogues-photos-recherche(3) |
| core/rivaux-exploitation-banque.js | 170 | 9 | 4 | 2 | core/etat-initial-et-valeurs(16), core/aides-profil-et-modes(10), core/aides-economie(6) |
| core/boucle-de-jeu.js | 48 | 1 | 1 | 0 | core/etat-initial-et-valeurs(5), core/aides-profil-et-modes(3), core/objectifs-et-marches(3) |
| core/operations-credit.js | 52 | 2 | 5 | 0 | core/etat-initial-et-valeurs(6), core/aides-profil-et-modes(4), core/aides-economie(3) |
| core/validation-sauvegarde.js | 61 | 3 | 1 | 2 | data/metiers-actifs-evenements(8), core/etat-initial-et-valeurs(2), core/objectifs-et-marches(2) |
| core/sauvegarde-indexeddb.js | 98 | 3 | 8 | 3 | ui/rendu-et-navigation(2), core/comptabilite-permis-codage(2), core/rattrapage-et-chargement(2) |
| core/rattrapage-et-chargement.js | 102 | 3 | 5 | 2 | core/emplacements-et-themes(5), core/comptabilite-permis-codage(3), core/sauvegarde-indexeddb(3) |
| ui/notifications.js | 25 | 0 | 1 | 0 | core/00-prelude(1), ui/helpers-html(1) |
| ui/helpers-html.js | 14 | 1 | 0 | 11 | modules/icones-et-animations(2), data/metiers-actifs-evenements(2), core/etat-initial-et-valeurs(1) |
| pages/banque-et-actualites-anciennes.js | 34 | 4 | 2 | 0 | ui/helpers-html(5), core/outils-formats(3), core/etat-initial-et-valeurs(3) |
| ui/rendu-et-navigation.js | 88 | 4 | 7 | 4 | ui/icones-navigation(2), pages/banque-et-actualites-anciennes(2), ui/helpers-calculs-affichage(2) |
| ui/actions-de-base.js | 145 | 7 | 0 | 2 | core/etat-initial-et-valeurs(11), core/aides-profil-et-modes(4), core/operations-credit(4) |
| ui/dispatch-temps-demarrage.js | 75 | 3 | 3 | 1 | ui/rendu-et-navigation(4), core/rattrapage-et-chargement(4), core/etat-initial-et-valeurs(3) |
| ui/emplacements-et-operations.js | 126 | 7 | 9 | 16 | core/etat-initial-et-valeurs(7), core/aides-economie(5), core/aides-profil-et-modes(5) |
| ui/actions-etendues.js | 256 | 15 | 0 | 1 | ui/emplacements-et-operations(17), core/etat-initial-et-valeurs(11), core/aides-economie(8) |
| ui/helpers-formulaires.js | 26 | 2 | 2 | 12 | data/onglets-pays-regions(2), ui/helpers-html(1), core/00-prelude(1) |
| pages/accueil-et-indicateurs.js | 54 | 5 | 6 | 1 | core/etat-initial-et-valeurs(5), ui/helpers-formulaires(5), ui/emplacements-et-operations(4) |
| pages/tableau-de-bord-classique.js | 29 | 3 | 1 | 0 | ui/helpers-html(5), pages/accueil-et-indicateurs(5), ui/helpers-formulaires(4) |
| pages/revente-et-projets.js | 41 | 4 | 1 | 0 | ui/helpers-html(5), data/catalogues-revente-projets(4), core/etat-v4-et-migration(2) |
| pages/marches-et-immobilier.js | 59 | 8 | 2 | 0 | core/aides-profil-et-modes(7), core/etat-initial-et-valeurs(7), ui/helpers-formulaires(6) |
| pages/luxe-et-classement.js | 24 | 2 | 2 | 1 | ui/helpers-html(5), core/etat-initial-et-valeurs(4), core/aides-economie(2) |
| pages/objectifs-et-parametres.js | 25 | 3 | 2 | 0 | ui/helpers-formulaires(5), ui/helpers-html(4), ui/emplacements-et-operations(3) |
| data/carte-du-monde.js | 6 | 38 | 0 | 5 |  |
| pages/groupe-et-comptabilite.js | 25 | 3 | 2 | 0 | ui/helpers-formulaires(6), ui/helpers-html(5), core/outils-formats(2) |
| ui/logistique-actions-et-series.js | 85 | 5 | 1 | 0 | core/outils-formats(5), ui/rendu-et-navigation(3), core/graphiques-communs(1) |
| ui/rafraichissement-et-saisies.js | 67 | 3 | 4 | 0 | ui/rendu-et-navigation(5), ui/emplacements-et-operations(3), ui/helpers-calculs-affichage(3) |
| ui/helpers-calculs-affichage.js | 51 | 3 | 1 | 15 | core/outils-formats(3), pages/banque-et-actualites-anciennes(2), core/etat-initial-et-valeurs(1) |
| pages/societe-detail-et-alertes.js | 27 | 4 | 2 | 0 | core/etat-initial-et-valeurs(7), ui/helpers-formulaires(6), ui/helpers-calculs-affichage(5) |
| ui/registre-pages-et-actions.js | 44 | 2 | 0 | 1 | ui/navigation-domaines(4), pages/employes-catalogue-laboratoire-banque(4), ui/rendu-et-navigation(3) |
| modules/style-3d.js | 32 | 2 | 1 | 3 | core/outils-formats(1), ui/rendu-et-navigation(1) |
| pages/vue-empire-canvas.js | 598 | 34 | 22 | 32 | core/etat-initial-et-valeurs(8), core/aides-profil-et-modes(5), ui/rendu-et-navigation(4) |
| modules/ext/etat.js | 47 | 3 | 2 | 2 | data/metiers-actifs-evenements(1), data/catalogues-photos-recherche(1), core/registre(1) |
| core/hash32.js | 6 | 0 | 0 | 1 |  |
| modules/ext/regles.js | 70 | 4 | 4 | 19 | core/etat-initial-et-valeurs(4), data/metiers-actifs-evenements(2), core/outils-formats(2) |
| modules/ext/simulation-quotidienne.js | 50 | 2 | 1 | 0 | modules/ext/regles(7), core/etat-initial-et-valeurs(3), core/outils-formats(3) |
| modules/ext/actions.js | 70 | 3 | 0 | 0 | modules/ext/regles(11), core/etat-initial-et-valeurs(4), data/metiers-actifs-evenements(2) |
| modules/ext/pages.js | 76 | 7 | 3 | 0 | modules/ext/regles(16), ui/helpers-html(5), ui/helpers-formulaires(3) |
| modules/ext/rafraichissement.js | 9 | 0 | 0 | 2 | ui/rendu-et-navigation(2), ui/rafraichissement-et-saisies(1) |
| ui/icones-navigation.js | 37 | 3 | 0 | 5 | pages/banque-et-actualites-anciennes(2), core/outils-formats(1) |
| modules/x2/etat.js | 47 | 3 | 1 | 6 | core/etat-initial-et-valeurs(2), core/registre(2), data/societes(1) |
| modules/x2/rivaux-actifs.js | 90 | 4 | 9 | 4 | core/etat-initial-et-valeurs(3), modules/ext/regles(3), core/outils-formats(3) |
| modules/x2/marches-publics.js | 40 | 2 | 3 | 3 | core/etat-initial-et-valeurs(6), core/outils-formats(2), data/metiers-actifs-evenements(1) |
| modules/x2/decouvert-levier.js | 22 | 1 | 1 | 1 | core/outils-formats(2), core/etat-initial-et-valeurs(2), core/aides-economie(1) |
| modules/x2/encheres-art.js | 17 | 1 | 1 | 5 | core/outils-formats(2), core/hash32(1), modules/x2/etat(1) |
| modules/x2/studio-media.js | 52 | 2 | 4 | 6 | core/etat-initial-et-valeurs(6), modules/x2/rivaux-actifs(2), modules/x2/etat(2) |
| modules/x2/actions.js | 184 | 9 | 0 | 0 | core/etat-initial-et-valeurs(8), modules/x2/studio-media(7), modules/x2/marches-publics(4) |
| modules/x2/pages.js | 126 | 15 | 6 | 1 | modules/x2/studio-media(8), core/etat-initial-et-valeurs(6), modules/x2/marches-publics(5) |
| ui/navigation-domaines.js | 51 | 4 | 3 | 4 | ui/helpers-html(3), core/etat-initial-et-valeurs(2), pages/banque-et-actualites-anciennes(2) |
| pages/societes-logistique-recherche.js | 109 | 9 | 4 | 2 | ui/helpers-formulaires(5), core/aides-economie(4), ui/helpers-html(4) |
| pages/employes-catalogue-laboratoire-banque.js | 99 | 13 | 5 | 1 | ui/helpers-formulaires(6), core/aides-economie(6), core/etat-initial-et-valeurs(5) |
| modules/x3/etat.js | 56 | 4 | 2 | 10 | data/catalogues-photos-recherche(2), core/etat-initial-et-valeurs(2), core/registre(2) |
| modules/x3/actifs-en-difficulte.js | 74 | 3 | 5 | 2 | core/etat-initial-et-valeurs(6), core/outils-formats(3), data/catalogues-photos-recherche(2) |
| modules/x3/commerce-international.js | 59 | 3 | 6 | 7 | core/outils-formats(3), modules/x3/etat(3), core/aides-economie(2) |
| modules/x3/studio-de-production.js | 43 | 2 | 3 | 1 | modules/x3/etat(5), core/outils-formats(3), modules/x3/commerce-international(1) |
| modules/x3/actions.js | 89 | 4 | 0 | 0 | modules/x3/etat(8), modules/x3/commerce-international(7), core/etat-initial-et-valeurs(5) |
| modules/x3/pages.js | 86 | 9 | 3 | 0 | modules/x3/commerce-international(10), ui/helpers-formulaires(6), modules/x3/etat(5) |
| modules/casino/etat-et-donnees.js | 74 | 6 | 2 | 16 | ui/helpers-calculs-affichage(1), modules/casino/succes(1), ui/helpers-html(1) |
| modules/casino/mises-et-paiements.js | 41 | 1 | 5 | 3 | modules/casino/etat-et-donnees(5), core/outils-formats(2), core/00-prelude(1) |
| modules/casino/cartes-et-statistiques.js | 146 | 5 | 10 | 8 | modules/casino/etat-et-donnees(6), modules/casino/mises-et-paiements(1), core/outils-formats(1) |
| modules/casino/actions.js | 188 | 6 | 0 | 0 | modules/casino/etat-et-donnees(9), modules/casino/mises-et-paiements(6), modules/casino/cartes-et-statistiques(6) |
| modules/casino/pages.js | 153 | 18 | 13 | 1 | modules/casino/etat-et-donnees(12), modules/casino/cartes-et-statistiques(9), ui/helpers-html(4) |
| modules/casino/holdem.js | 113 | 9 | 4 | 7 | modules/casino/cartes-et-statistiques(4), modules/casino/mises-et-paiements(4), modules/casino/etat-et-donnees(3) |
| modules/casino/succes.js | 56 | 3 | 3 | 1 | modules/casino/pages(7), ui/rendu-et-navigation(2), modules/casino/etat-et-donnees(2) |
| modules/ia/identite-et-logo.js | 45 | 4 | 2 | 11 | modules/ia/constantes-et-etat(1), core/outils-formats(1), core/hash32(1) |
| modules/ia/rivaux-niveau-marche.js | 16 | 0 | 3 | 3 | modules/ia/gammes-marche-b2b(1), modules/ia/identite-et-logo(1) |
| modules/ia/constantes-et-etat.js | 71 | 6 | 2 | 15 | modules/ia/identite-et-logo(3), core/outils-formats(2), modules/ia/calcul-et-economie(2) |
| modules/ia/calcul-et-economie.js | 90 | 5 | 20 | 20 | modules/ia/constantes-et-etat(10), modules/ia/gammes-marche-b2b(5), modules/ia/gammes-donnees-et-etat(3) |
| modules/ia/simulation-quotidienne.js | 101 | 5 | 2 | 0 | modules/ia/calcul-et-economie(10), modules/ia/constantes-et-etat(5), modules/ia/gammes-marche-b2b(3) |
| modules/ia/actions-de-base.js | 108 | 6 | 0 | 4 | modules/ia/calcul-et-economie(13), modules/ia/constantes-et-etat(6), core/etat-initial-et-valeurs(4) |
| modules/ia/gammes-donnees-et-etat.js | 45 | 4 | 1 | 13 | pages/vue-empire-canvas(2), pages/banque-et-actualites-anciennes(1), core/outils-formats(1) |
| modules/ia/gammes-marche-b2b.js | 58 | 3 | 6 | 11 | modules/ia/calcul-et-economie(5), modules/ia/gammes-donnees-et-etat(3), core/outils-formats(3) |
| modules/ia/extensions-quotidien.js | 103 | 7 | 1 | 0 | modules/ia/calcul-et-economie(4), modules/ia/gammes-marche-b2b(3), modules/ia/gammes-donnees-et-etat(3) |
| modules/ia/actions-extensions.js | 173 | 11 | 2 | 0 | modules/ia/calcul-et-economie(10), modules/ia/gammes-donnees-et-etat(8), modules/ia/constantes-et-etat(7) |
| modules/ia/pages-base-cartes.js | 154 | 14 | 16 | 3 | modules/ia/calcul-et-economie(18), modules/ia/constantes-et-etat(7), modules/ia/identite-et-logo(6) |
| modules/ia/pages-base.js | 100 | 14 | 5 | 0 | modules/ia/calcul-et-economie(20), modules/ia/pages-base-cartes(11), modules/ia/constantes-et-etat(11) |
| modules/ia/pages-extensions.js | 116 | 17 | 14 | 1 | modules/ia/gammes-marche-b2b(7), modules/ia/gammes-donnees-et-etat(7), modules/ia/calcul-et-economie(4) |
| modules/ia/branchements.js | 67 | 4 | 1 | 1 | modules/ia/pages-base(4), modules/ia/pages-extensions(3), modules/ia/gammes-donnees-et-etat(3) |
| modules/revenus/etat.js | 84 | 7 | 2 | 22 | core/outils-formats(2), pages/vue-empire-canvas(1), core/hash32(1) |
| modules/revenus/mecanique.js | 129 | 8 | 6 | 9 | modules/revenus/etat(16), core/etat-initial-et-valeurs(5), core/outils-formats(3) |
| modules/revenus/contrats-et-enveloppes.js | 30 | 1 | 3 | 2 | modules/revenus/etat(3), core/outils-formats(2), modules/revenus/mecanique(2) |
| modules/revenus/actions.js | 24 | 1 | 0 | 0 | modules/revenus/contrats-et-enveloppes(3), modules/revenus/mecanique(3), modules/revenus/etat(3) |
| modules/revenus/pages.js | 120 | 15 | 5 | 4 | modules/revenus/etat(12), modules/revenus/mecanique(7), ui/helpers-html(6) |
| modules/biens-d-exception.js | 83 | 6 | 0 | 2 | data/catalogues-photos-recherche(2), core/etat-v4-et-migration(1), core/boucle-de-jeu(1) |
| modules/multijoueur.js | 70 | 6 | 4 | 6 | core/outils-formats(3), ui/helpers-html(3), ui/rendu-et-navigation(2) |
| modules/tableau-de-bord.js | 252 | 23 | 16 | 10 | core/etat-initial-et-valeurs(6), ui/helpers-html(4), ui/helpers-formulaires(4) |
| modules/pilotage-visuel.js | 74 | 6 | 8 | 6 | modules/pilotage-courbes(3), core/etat-initial-et-valeurs(3), core/outils-formats(3) |
| modules/pilotage-courbes.js | 111 | 9 | 8 | 7 | core/outils-formats(5), core/registre(3), modules/pilotage-visuel(2) |
| modules/barre-et-menu.js | 36 | 1 | 1 | 1 | core/sauvegarde-indexeddb(2), ui/helpers-formulaires(2), ui/helpers-html(1) |
| modules/responsable-rh.js | 59 | 4 | 3 | 4 | core/etat-initial-et-valeurs(4), core/aides-economie(3), ui/helpers-html(2) |
| modules/parcours-de-demarrage.js | 42 | 3 | 2 | 5 | core/etat-initial-et-valeurs(2), ui/notifications(1), ui/rendu-et-navigation(1) |
| modules/vues/marches.js | 52 | 6 | 4 | 5 | core/outils-formats(4), ui/helpers-html(3), core/graphiques-communs(2) |
| modules/vues/immobilier-entreprises.js | 56 | 7 | 2 | 3 | core/etat-initial-et-valeurs(4), modules/vues/marches(3), core/outils-formats(3) |
| modules/monde/carte.js | 82 | 9 | 5 | 5 | data/carte-du-monde(5), ui/helpers-html(5), core/outils-formats(4) |
| modules/monde/classement-rivalites.js | 80 | 11 | 5 | 4 | core/etat-initial-et-valeurs(5), core/outils-formats(3), ui/helpers-html(3) |
| modules/ecran-titre.js | 167 | 12 | 11 | 5 | core/outils-formats(3), ui/helpers-formulaires(3), ui/emplacements-et-operations(3) |
| modules/menu-prestige.js | 42 | 3 | 3 | 1 | core/etat-initial-et-valeurs(2), modules/ecran-titre(1), pages/vue-empire-canvas(1) |
| modules/icones-et-animations.js | 83 | 5 | 3 | 5 | core/etat-initial-et-valeurs(2), ui/icones-navigation(2), pages/banque-et-actualites-anciennes(2) |
| modules/ambiance-sonore.js | 154 | 9 | 1 | 1 | ui/icones-navigation(1), ui/rendu-et-navigation(1), core/00-prelude(1) |
| modules/cartes-tableaux.js | 30 | 2 | 1 | 2 | ui/rendu-et-navigation(2), ui/helpers-html(2), core/00-prelude(1) |
| modules/icones-secteurs.js | 19 | 1 | 1 | 1 | ui/icones-navigation(2), data/societes(1) |
| modules/squelettes.js | 17 | 1 | 1 | 0 | pages/vue-empire-canvas(2), ui/logistique-actions-et-series(1), core/00-prelude(1) |
| modules/moments-forts.js | 79 | 4 | 5 | 4 | core/etat-initial-et-valeurs(3), ui/icones-navigation(2), core/registre(1) |
| modules/moments-achats.js | 23 | 1 | 2 | 1 | modules/moments-forts(2), data/metiers-actifs-evenements(2), data/catalogues-photos-recherche(1) |
| modules/gains-flottants.js | 22 | 1 | 2 | 1 | core/outils-formats(2), core/00-prelude(1), ui/emplacements-et-operations(1) |
| modules/evenements-enjeux.js | 94 | 9 | 5 | 2 | core/etat-initial-et-valeurs(4), core/outils-formats(2), core/registre(2) |
| modules/objectif-visible.js | 25 | 1 | 3 | 0 | core/etat-initial-et-valeurs(2), ui/rendu-et-navigation(2), modules/dynastie(2) |
| modules/quetes-courtes.js | 49 | 2 | 5 | 2 | core/outils-formats(3), core/registre(2), core/etat-initial-et-valeurs(2) |
| modules/retour-session.js | 17 | 1 | 1 | 1 | core/etat-initial-et-valeurs(1), core/aides-economie(1), core/00-prelude(1) |
| modules/trophees.js | 76 | 7 | 4 | 2 | modules/trophees-3d(4), core/etat-initial-et-valeurs(3), modules/moments-forts(3) |
| modules/trophees-3d.js | 441 | 33 | 13 | 11 | ui/icones-navigation(2), modules/trophees(2), core/boucle-de-jeu(1) |
| modules/ambiance-richesse.js | 15 | 1 | 2 | 1 | core/etat-initial-et-valeurs(1), ui/emplacements-et-operations(1) |
| modules/dynastie.js | 49 | 4 | 3 | 8 | core/outils-formats(4), core/etat-initial-et-valeurs(2), core/registre(2) |
| modules/dynastie-themes.js | 120 | 8 | 8 | 13 | core/etat-initial-et-valeurs(6), core/outils-formats(3), modules/dynastie(2) |
| modules/scene-empire.js | 207 | 20 | 14 | 12 | ui/rendu-et-navigation(3), core/etat-initial-et-valeurs(3), pages/vue-empire-canvas(2) |
| modules/multijoueur-empire.js | 80 | 5 | 5 | 9 | modules/multijoueur(4), core/outils-formats(3), modules/scene-empire(2) |
| modules/bourse-amis.js | 173 | 12 | 11 | 9 | core/etat-initial-et-valeurs(4), core/outils-formats(4), modules/multijoueur(3) |
| modules/duels-croissance.js | 217 | 17 | 8 | 14 | core/outils-formats(4), modules/multijoueur(3), core/etat-initial-et-valeurs(3) |
| modules/coentreprises.js | 201 | 16 | 9 | 14 | core/outils-formats(4), modules/multijoueur(3), core/etat-initial-et-valeurs(3) |
| modules/multijoueur-coherence.js | 34 | 2 | 1 | 1 | modules/bourse-amis(4), modules/multijoueur(2), modules/duels-croissance(2) |
| modules/retours-entreprises.js | 64 | 3 | 4 | 4 | core/etat-initial-et-valeurs(2), ui/rendu-et-navigation(1), core/registre(1) |
| modules/decisions-rapides.js | 83 | 5 | 7 | 4 | core/etat-initial-et-valeurs(4), core/outils-formats(3), core/aides-economie(2) |
| modules/badge-prestige.js | 18 | 1 | 1 | 1 | modules/dynastie(2), core/00-prelude(1), core/outils-formats(1) |
| modules/elan-depart.js | 20 | 1 | 2 | 3 | core/etat-initial-et-valeurs(2), pages/vue-empire-canvas(1), core/registre(1) |
| modules/fluidite.js | 22 | 1 | 1 | 3 | ui/rendu-et-navigation(2), modules/tableau-de-bord(1) |
| modules/eclat-visuel.js | 12 | 1 | 1 | 1 | ui/rendu-et-navigation(1), pages/vue-empire-canvas(1) |
| modules/chiffres-vivants.js | 56 | 3 | 5 | 2 | core/etat-initial-et-valeurs(2), ui/dispatch-temps-demarrage(2), ui/helpers-calculs-affichage(2) |
| modules/energie/etat-et-calcul.js | 117 | 7 | 10 | 11 | core/etat-initial-et-valeurs(4), core/registre(3), core/outils-formats(3) |
| modules/energie/modeles-3d.js | 453 | 33 | 12 | 13 | pages/vue-empire-canvas(3), ui/rendu-et-navigation(2), core/hash32(1) |
| modules/energie/page.js | 77 | 8 | 6 | 4 | modules/energie/etat-et-calcul(9), ui/helpers-html(4), ui/rendu-et-navigation(2) |
| modules/grands-rachats.js | 114 | 8 | 5 | 7 | core/etat-initial-et-valeurs(3), core/outils-formats(3), core/registre(3) |
| modules/reinvestir.js | 70 | 4 | 6 | 1 | core/etat-initial-et-valeurs(3), core/aides-economie(2), core/comptabilite-permis-codage(2) |
| modules/synergies.js | 99 | 8 | 9 | 8 | core/etat-initial-et-valeurs(3), core/outils-formats(2), ui/helpers-html(2) |
| modules/tutoriel-guide.js | 222 | 18 | 14 | 16 | ui/rendu-et-navigation(5), core/aides-economie(3), core/outils-formats(2) |
| modules/tableau-pilotage.js | 118 | 10 | 12 | 1 | modules/tableau-de-bord(8), core/etat-initial-et-valeurs(4), modules/pilotage-visuel(4) |
| modules/ouverture-progressive.js | 83 | 5 | 7 | 5 | ui/navigation-domaines(4), ui/rendu-et-navigation(2), modules/moments-forts(2) |
| modules/boutons-a-jour.js | 22 | 1 | 2 | 1 | ui/rendu-et-navigation(2), ui/helpers-html(1), ui/emplacements-et-operations(1) |
| modules/sauvegarde-differee.js | 19 | 1 | 2 | 1 | core/sauvegarde-indexeddb(1), ui/dispatch-temps-demarrage(1), modules/moments-forts(1) |
| modules/revente-appli/etat.js | 139 | 8 | 8 | 10 | core/etat-initial-et-valeurs(3), core/registre(3), core/outils-formats(2) |
| modules/revente-appli/telephone.js | 222 | 19 | 12 | 12 | modules/revente-appli/etat(11), core/outils-formats(4), ui/rendu-et-navigation(2) |
| modules/revente-appli/immo.js | 294 | 22 | 10 | 15 | modules/revente-appli/telephone(10), core/outils-formats(5), modules/revente-appli/etat(4) |
| modules/revente-appli/alertes.js | 43 | 4 | 3 | 1 | modules/revente-appli/telephone(6), modules/decisions-rapides(4), core/outils-formats(2) |
| modules/revente-appli/boutique.js | 78 | 5 | 4 | 6 | modules/revente-appli/telephone(5), core/outils-formats(3), core/registre(2) |
| core/demarrage.js | 7 | 0 | 0 | 0 | core/sauvegarde-indexeddb(3), modules/ecran-titre(1), ui/dispatch-temps-demarrage(1) |
