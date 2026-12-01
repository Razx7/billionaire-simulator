# Surcharges : la dernière définition est celle qui s'exécute

Le jeu est assemblé par couches : une action, une page ou une fonction peut être redéfinie plus tard dans l'ordre de chargement.
**Modifier la définition EFFECTIVE (la dernière), jamais la première.** Généré par `python3 tools/analyze.py`.

## Actions définies plusieurs fois

- `aiPublish` : effective **modules/ia/actions-extensions.js:48** · masquée(s) : modules/ia/actions-de-base.js:103
- `aiTrain` : effective **modules/ia/actions-extensions.js:16** · masquée(s) : modules/ia/actions-de-base.js:91
- `auto` : effective **modules/revenus/actions.js:3** · masquée(s) : ui/actions-de-base.js:6, ui/actions-etendues.js:16
- `companyPanel` : effective **pages/societes-logistique-recherche.js:7** · masquée(s) : ui/registre-pages-et-actions.js:3
- `contract` : effective **modules/revenus/actions.js:4** · masquée(s) : ui/actions-etendues.js:17
- `focusFirm` : effective **pages/societes-logistique-recherche.js:6** · masquée(s) : ui/logistique-actions-et-series.js:5
- `hire` : effective **ui/actions-etendues.js:124** · masquée(s) : ui/actions-de-base.js:16
- `job` : effective **modules/revenus/actions.js:2** · masquée(s) : ui/actions-de-base.js:5
- `luxury` : effective **ui/actions-etendues.js:188** · masquée(s) : ui/actions-de-base.js:145
- `reset` : effective **ui/actions-etendues.js:5** · masquée(s) : ui/actions-de-base.js:160
- `searchPage` : effective **ui/registre-pages-et-actions.js:29** · masquée(s) : ui/actions-etendues.js:230
- `sellBusiness` : effective **ui/actions-etendues.js:68** · masquée(s) : ui/actions-de-base.js:9
- `sellEstate` : effective **ui/actions-etendues.js:161** · masquée(s) : ui/actions-de-base.js:40
- `sellLuxury` : effective **ui/actions-etendues.js:193** · masquée(s) : ui/actions-de-base.js:146
- `tech` : effective **ui/actions-etendues.js:175** · masquée(s) : ui/actions-de-base.js:140

## Pages enregistrées plusieurs fois (pages.nom = …)

- page `dashboard` : effective **modules/tableau-de-bord.js:161 → dashboardPage** · masquée(s) : ui/registre-pages-et-actions.js:1 → dashboardV2
- page `news` : effective **ui/navigation-domaines.js:48 → newsV2** · masquée(s) : ui/registre-pages-et-actions.js:1 → newsV2
- page `work` : effective **modules/revenus/pages.js:115 → careerPage** · masquée(s) : ui/registre-pages-et-actions.js:1 → workV2
- page `world` : effective **modules/monde/carte.js:62 → worldPage2** · masquée(s) : ui/registre-pages-et-actions.js:1 → worldPage

## Chaînes d'enveloppes (une fonction réaffectée appelle l'ancienne)

Ordre d'exécution : la **dernière** enveloppe est appelée en premier, puis elle délègue à la précédente.

- `computeESG` : modules/ia/branchements.js:44
- `handleChange` : ui/registre-pages-et-actions.js:38 → modules/x3/pages.js:74 → modules/casino/succes.js:38 → modules/ia/branchements.js:3 → modules/ia/branchements.js:20 → modules/revenus/pages.js:97 → modules/responsable-rh.js:51
- `journal` : modules/revenus/pages.js:105
- `migrate` : modules/biens-d-exception.js:6
- `navigate` : ui/registre-pages-et-actions.js:32
- `plot` : ui/logistique-actions-et-series.js:16 → pages/vue-empire-canvas.js:4
- `refreshLive` : modules/ext/rafraichissement.js:4
- `rivalStep` : modules/x3/actifs-en-difficulte.js:64
- `startJob` : modules/revenus/contrats-et-enveloppes.js:28

## Fonctions de page remplacées (vérifier avant de modifier : probablement non utilisées)

- `newsV2` (page `news`, définie ailleurs puis remplacée)
- `workV2` (page `work`, définie ailleurs puis remplacée)
- `worldPage` (page `world`, définie ailleurs puis remplacée)
