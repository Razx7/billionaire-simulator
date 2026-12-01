# Surcharges : la dernière définition est celle qui s'exécute

Le jeu est assemblé par couches : une action, une page ou une fonction peut être redéfinie plus tard dans l'ordre de chargement.
**Modifier la définition EFFECTIVE (la dernière), jamais la première.** Généré par `python3 tools/analyze.py`.

## Actions définies plusieurs fois

- `aiPublish` : effective **22-ia-extensions-v65.js:252** · masquée(s) : 21-ia-laboratoire.js:422
- `aiTrain` : effective **22-ia-extensions-v65.js:220** · masquée(s) : 21-ia-laboratoire.js:410
- `auto` : effective **23-revenus-carriere.js:239** · masquée(s) : 07-interface-et-actions.js:162, 07-interface-et-actions.js:534
- `companyPanel` : effective **15-pages-rangees-1.js:7** · masquée(s) : 10-chaine-logistique.js:193
- `contract` : effective **23-revenus-carriere.js:240** · masquée(s) : 07-interface-et-actions.js:535
- `focusFirm` : effective **15-pages-rangees-1.js:6** · masquée(s) : 10-chaine-logistique.js:5
- `hire` : effective **07-interface-et-actions.js:642** · masquée(s) : 07-interface-et-actions.js:172
- `job` : effective **23-revenus-carriere.js:238** · masquée(s) : 07-interface-et-actions.js:161
- `luxury` : effective **07-interface-et-actions.js:706** · masquée(s) : 07-interface-et-actions.js:301
- `reset` : effective **07-interface-et-actions.js:523** · masquée(s) : 07-interface-et-actions.js:316
- `searchPage` : effective **10-chaine-logistique.js:219** · masquée(s) : 07-interface-et-actions.js:748
- `sellBusiness` : effective **07-interface-et-actions.js:586** · masquée(s) : 07-interface-et-actions.js:165
- `sellEstate` : effective **07-interface-et-actions.js:679** · masquée(s) : 07-interface-et-actions.js:196
- `sellLuxury` : effective **07-interface-et-actions.js:711** · masquée(s) : 07-interface-et-actions.js:302
- `tech` : effective **07-interface-et-actions.js:693** · masquée(s) : 07-interface-et-actions.js:296

## Pages enregistrées plusieurs fois (pages.nom = …)

- page `dashboard` : effective **26-centre-de-commande.js:161 → dashboardPage** · masquée(s) : 10-chaine-logistique.js:191 → dashboardV2
- page `news` : effective **14-navigation.js:48 → newsV2** · masquée(s) : 10-chaine-logistique.js:191 → newsV2
- page `work` : effective **23-revenus-carriere.js:374 → careerPage** · masquée(s) : 10-chaine-logistique.js:191 → workV2
- page `world` : effective **30-monde-carte-interactive.js:62 → worldPage2** · masquée(s) : 10-chaine-logistique.js:191 → worldPage

## Chaînes d'enveloppes (une fonction réaffectée appelle l'ancienne)

Ordre d'exécution : la **dernière** enveloppe est appelée en premier, puis elle délègue à la précédente.

- `computeESG` : 22-ia-extensions-v65.js:786
- `handleChange` : 10-chaine-logistique.js:228 → 17-actifs-difficulte-commerce-studio.js:399 → 20-casino-succes.js:38 → 22-ia-extensions-v65.js:745 → 22-ia-extensions-v65.js:762 → 23-revenus-carriere.js:356 → 27-responsable-rh.js:51
- `journal` : 23-revenus-carriere.js:364
- `migrate` : 24-biens-d-exception.js:6
- `navigate` : 10-chaine-logistique.js:222
- `plot` : 10-chaine-logistique.js:16 → 11-vue-empire.js:4
- `refreshLive` : 12-renovation-brevets-investisseurs.js:317
- `rivalStep` : 17-actifs-difficulte-commerce-studio.js:129
- `startJob` : 23-revenus-carriere.js:236

## Fonctions de page remplacées (vérifier avant de modifier : probablement non utilisées)

- `newsV2` (page `news`, définie ailleurs puis remplacée)
- `workV2` (page `work`, définie ailleurs puis remplacée)
- `worldPage` (page `world`, définie ailleurs puis remplacée)
