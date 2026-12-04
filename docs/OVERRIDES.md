# Surcharges : la dernière définition est celle qui s'exécute

Le jeu est assemblé par couches : une action, une page ou une fonction peut être redéfinie plus tard dans l'ordre de chargement.
**Modifier la définition EFFECTIVE (la dernière), jamais la première.** Généré par `python3 tools/analyze.py`.

## Actions définies plusieurs fois

- `hire` : effective **ui/actions-etendues.js:122** · masquée(s) : ui/actions-de-base.js:7
- `sellEstate` : effective **ui/actions-etendues.js:159** · masquée(s) : ui/actions-de-base.js:31

## Pages enregistrées plusieurs fois (pages.nom = …)

- page `dashboard` : effective **modules/tableau-pilotage.js:101 → function()** · masquée(s) : ui/registre-pages-et-actions.js:1 → dashboardV2, modules/tableau-de-bord.js:162 → dashboardPage
- page `flip` : effective **modules/revente-appli/immo.js:282 → function()** · masquée(s) : modules/ext/pages.js:71 → flipPage
- page `luxury` : effective **modules/revente-appli/boutique.js:53 → function()** · masquée(s) : ui/registre-pages-et-actions.js:1 → luxuryV2
- page `news` : effective **ui/navigation-domaines.js:48 → newsV2** · masquée(s) : ui/registre-pages-et-actions.js:1 → newsV2
- page `owned` : effective **modules/synergies.js:95 → function()** · masquée(s) : ui/registre-pages-et-actions.js:1 → ownedCompaniesPage
- page `settings` : effective **modules/ouverture-progressive.js:79 → function()** · masquée(s) : ui/registre-pages-et-actions.js:1 → settingsV2, modules/tutoriel-guide.js:216 → function()
- page `sidehustle` : effective **modules/revente-appli/telephone.js:214 → function()** · masquée(s) : ui/registre-pages-et-actions.js:1 → sideHustlePage

## Chaînes d'enveloppes (une fonction réaffectée appelle l'ancienne)

Ordre d'exécution : la **dernière** enveloppe est appelée en premier, puis elle délègue à la précédente.

- `computeESG` : modules/ia/branchements.js:42
- `journal` : modules/revenus/pages.js:105
- `migrate` : modules/biens-d-exception.js:6
- `navigate` : ui/registre-pages-et-actions.js:31
- `plot` : ui/logistique-actions-et-series.js:15 → pages/vue-empire-canvas.js:4
- `refreshLive` : modules/ext/rafraichissement.js:4
- `rivalStep` : modules/x3/actifs-en-difficulte.js:64
- `startJob` : modules/revenus/contrats-et-enveloppes.js:28

## Fonctions de page remplacées (vérifier avant de modifier : probablement non utilisées)

- `dashboardPage` (page `dashboard`, définie ailleurs puis remplacée)
- `flipPage` (page `flip`, définie ailleurs puis remplacée)
- `luxuryV2` (page `luxury`, définie ailleurs puis remplacée)
- `newsV2` (page `news`, définie ailleurs puis remplacée)
- `ownedCompaniesPage` (page `owned`, définie ailleurs puis remplacée)
- `settingsV2` (page `settings`, définie ailleurs puis remplacée)
- `sideHustlePage` (page `sidehustle`, définie ailleurs puis remplacée)
