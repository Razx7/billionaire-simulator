# Audit du projet (v7.4) — modularité, redondances, plan

Audit en **lecture seule** : aucune ligne du jeu n'a été modifiée. L'état de référence est sauvegardé (voir § 0). Chiffres issus de `python3 tools/analyze.py`.

## 0. Sauvegarde de référence

- Archive complète (dépôt + historique + tests) : `/home/user/backups/billionaire-simulator-v7.4-projet-complet.tar.gz`
- Historique Git seul : `…/billionaire-simulator-v7.4-historique-git.bundle` (restauration : `git clone fichier.bundle dossier`)
- Jeu seul : `…/billionaire-simulator-v7.4-index.html` (empreinte identique à `index.html`)
- La branche `main` de GitHub contient exactement cet état au commit `8dea6b9` + les fichiers de documentation de cet audit.

## 1. Cartographie rapide

| | |
|---|---|
| Fichiers JS | 108 fichiers (depuis l'étape B), 7 950 lignes, ≈ 0,9 Mo |
| Plus gros | `data/carte-du-monde.js` 39 Ko (données, 5 lignes), `pages/vue-empire-canvas.js` 29 Ko, `modules/tableau-de-bord.js` 24 Ko, `modules/casino/pages.js` 19 Ko, `modules/ia/pages-extensions.js` 18 Ko ; tous les autres < 17 Ko (avant l'étape B : jusqu'à 80 Ko) |
| Symboles | 899 de premier niveau (374 fonctions, 525 constantes) ; 245 actions ; 51 pages ; 8 chaînes d'enveloppes |
| Dépendances | tous les fichiers dépendent du **socle** 02–04 + 07 (helpers) ; les modules 18–20, 21–22, 23, 25–30 ne dépendent entre eux que par 5 accroches (§ 3) |

## 2. Parties modifiables indépendamment (« feuilles »)

Une feuille ne s'appelle pas entre modules, ne touche pas au noyau en dehors des accroches listées, et possède son test. On peut la modifier en ne lisant **que** son fichier (+ ses helpers du socle).

| Feuille | Fichiers | Test | Dépendances sortantes (au socle) |
|---|---|---|---|
| Casino (7 jeux + succès) | 18, 19, 20 + `css/50` | `tests/modules/ct*.js`, `chtest`, `achtest` | `heading/tile/button`, `transferIn`, `log`, `worth`, `sfx` |
| Laboratoire d'IA | 21, 22 + `css/55` | `aismoke`, `ai65smoke`, `ai65rules`, `aicloud` | `worth` (via `x5Worth`), `businessFinance` (via `aiSectorBoost`), `place`, `countries`, `give/spend`, `hash32` |
| Revenus v6.1 (carrière) | 23 + `css/65` | `legacy/feat*.js`, `check.js` (équivalence) | surcharge `startJob`, `journal`, page `work`, `computeESG` |
| Biens d'exception | 24 | `legacy/final.js` | enveloppe de `migrate` |
| Multijoueur | 25 + `server/worker.js` | `mptest` (réseau) | `worth`, `aiLive` (stats de l'IA), `CSP` |
| Tableau de bord | 26 + `css/70` | `dzshot` | `liveValues`, `worth`, `x5Worth`, `ranking`, `HUBS` |
| Responsable RH | 27 | `hrtest`, `hrval` | `hireCost`, `makeEmployee`, `businessFinance` ; 1 ligne dans la boucle des sociétés (04) |
| Parcours de démarrage | 28 | `gdtest` | prédicats de lecture seule sur `s` |
| Vues d'ensemble | 29 (Marchés), 30 (Immobilier+Entreprises, carte, classement+rivalités) + `css/75, 80` | `mktest`, `ovtest`, `wmtest`, `rktest` | lecture seule (une ligne d'injection chacune dans la page hôte) |
| Rivalités / marchés publics / média | 13 | `legacy/feat2.js` | `x2` ; `mediaBonus` appelé par le noyau |
| Actifs en difficulté / commerce / studio | 17 | `legacy/feat3.js` | `x3` |
| Rénovation / brevets / start-ups | 12 | `legacy/feat.js` | `ext` |
| Vue Empire (canvas) | 11 | `legacy/touch.js`, `tabs.js` | lecture de `s` |

**Non indépendants (socle)** : 00–04 (données, état, `step`, `validate`), 05–06 (sauvegarde), 07, 10, 14–16 (interface et navigation). Y toucher exige `tests/run-all.sh --full`.

## 3. Points d'accroche (couplages fonctionnels à préserver)

1. `worth()` → `extWorth/x2Worth/x3Worth/x5Worth` (04:≈475). 2. `step()` → `extrasDay…6` (04:≈771). 3. `ensureV4()` → `ensureExt, X2…X6` (04:≈16). 4. `businessFinance()` → `aiSectorBoost` (04:≈446) ; `mediaBonus`→`aiMediaBonus` (13) ; carrière → `aiCareerBoost` (23). 5. `hrTick` (04:≈235). 6. enveloppes `handleChange` (8), `computeESG`, `migrate`, `journal`, `startJob`, `navigate`, `plot`, `refreshLive`, `rivalStep`. 7. `dispatch` : liste `readOnly` (07:≈323).

## 4. Redondances et dette technique

### 4.1 Code masqué par une redéfinition (effet nul à l'exécution, mais à lire avec prudence)
Détail et emplacement de la version effective : `docs/OVERRIDES.md`.
- **15 actions définies deux fois ou plus** (`hire`, `sellBusiness`, `sellEstate`, `tech`, `luxury`, `sellLuxury`, `reset`, `auto`, `contract`, `job`, `searchPage`, `focusFirm`, `companyPanel`, `aiTrain`, `aiPublish`). Huit (`hire`, `sellBusiness`, `sellEstate`, `tech`, `luxury`, `sellLuxury`, `reset`, `auto`) sont des doublons **dans le même fichier** (07) : la première définition est du code mort. Les sept autres (`job`, `contract`, `searchPage`, `focusFirm`, `companyPanel`, `aiTrain`, `aiPublish`) sont des surcharges voulues entre fichiers (23, 10, 15, 22).
- **Pages historiques remplacées** : `workV2` (→ `careerPage`), `worldPage` (→ `worldPage2`), `newsV2` (enregistrée deux fois, même fonction), `dashboardV2` (reste utilisée par la « vue classique »).
  *(workV2 et worldPage supprimées à l'étape E ; newsV2 et dashboardV2 restent utilisées.)*
- **Fonctions jamais appelées** : `defaultX2`, `defaultX3`, `officeDetail` (aucune référence dans `src/` ni dans les tests). À supprimer **seulement** après vérification et tests (non fait pendant l'audit).
  *(Supprimées, avec `aiMarketPay`, `pvH`, `oldBank` et une variable locale inutilisée de la carte du monde ; vignettes de secteurs ramenées de 1280 à 640 px : −700 Ko sur `index.html`.)*

### 4.2 Duplications de petits utilitaires
- **Assainissement** : les helpers `num/int/obj/arr` sont **redéfinis dans 7 modules** (`ensureExt, X2, X3, X4, X5, X6` + `aiSanX`). Un module commun `san.js` (num, int, obj, arr, txt) réduirait ≈ 40 lignes et un risque d'incohérence de bornes.
- **Formats de nombre** : `percent` (03, 2 décimales sous 10 %), `pct1` (17, 1 décimale), `ppct` (18, 2 décimales), `dzPct` (26, signé), `dzFr`/`aiFr` (identiques), `aiN` (22). Unifier en `fmt.pct/fr/signed`.
- **Graphiques** : trois systèmes (canvas `plot`, SVG `dzChart`/`aiChart`, barres CSS `x6Bar`/`ov-bar`/`rk-row`/`mkDonut`) sans bibliothèque commune.
- **Hachage déterministe** : `aiH`, `aiHash`, `x6H`… autour de `hash32` : à regrouper dans un helper `hashAt(salt, …)`.
- **Styles en ligne** : 47 attributs `style="…"` dans le JS (couleurs dynamiques surtout) ; 5 `!important` en CSS.

### 4.3 Problèmes d'architecture
1. **Portée globale unique** : 899 symboles de premier niveau, aucun espace de noms ; risque de collision de noms (déjà évité par préfixes `ai`, `x6`, `dz`, `mk`, `rk`, `wm`, `cas`, `ch`, `mp`, `gd`, `hr`).
2. **Dépendance à l'ordre et au hoisting** : le noyau (04) appelle des fonctions définies dans 12, 13, 17, 21, 23 ; renommer ou déplacer `ensureXn`/`extrasDayN` casse le démarrage sans message clair.
3. **Enveloppes de fonctions empilées** (`handleChange` : résolu par `onChange` ; restent `navigate`, `journal`, `computeESG`, `startJob`…) : chaque module doit penser à appeler le précédent ; une erreur silencieuse coupe les autres modules. Alternative : registre `onChange(id, fn)`.
4. **`dispatch` impose sauvegarde + rendu complet à toute action non listée `readOnly`** (liste de 33 noms en dur). Les actions d'affichage récentes (`rkSel`, `mkMode`, `dzRange`, `wmLayer`…) provoquent donc une sauvegarde de plus. Solution : drapeau `actions.nom.ui = true` ou registre `uiActions`.
5. **Deux systèmes de validation** : `validate()` strict pour le noyau (rejette la partie) et `ensureXn()` tolérant pour les modules (corrige). Cohérent mais source d'erreurs : un nouveau champ du noyau sans contrôle `validate()` n'est pas protégé ; un contrôle trop strict supprime la partie (cf. `bool()` vs 0/1 du RH, corrigé pendant le développement).
6. **Gros fichiers** *(corrigé à l'étape B)* : le fichier de 80 Ko de l'IA et celui de 74 Ko (pages historiques + 32 Ko de tracés) ont été scindés ; les tracés SVG sont isolés dans `data/carte-du-monde.js`.
7. **Noms de fichiers trompeurs** *(corrigé à l'étape B)* : les fichiers sont maintenant rangés par rôle et nommés d'après leur contenu ; `companies` est dans `data/societes.js`, `hash32` dans `core/hash32.js`.
8. **Données mélangées au code** : catalogues (424 sociétés, 80 technologies, 108 objets…) en littéraux dans 02/04 ; pas de format de données séparé.
9. **Pas de contrôle automatique à chaque envoi** (GitHub Actions non configuré) ; le serveur Cloudflare n'est pas déployé depuis le dépôt.
10. **Calculs répétés** : `worth()` est appelé par de nombreux affichages (tableau de bord, parcours, vues) et recalcule toutes les sommes ; acceptable aujourd'hui (≈ 1 ms), à surveiller si on l'appelle dans des boucles.

## 5. Plan de modularisation sans casser le jeu

Principe : chaque étape est **réversible**, vérifiée par `build.py --check` (rebuild identique quand c'est une simple réorganisation) et `tests/run-all.sh`.

| Étape | Action | Risque | Vérification |
|---|---|---|---|
| **A — fait** | Découpage mécanique en 49 fichiers, `build.py`, tests | nul (octet identique) | empreinte SHA-256 identique |
| **B — fait** | Manifeste `src/manifest.json` (ordre de chargement explicite, vérifié par `build.py --check` : fichiers listés = fichiers présents) ; 34 fichiers numérotés remplacés par 108 fichiers nommés d'après leur contenu, rangés dans `core/ data/ ui/ pages/ modules/` ; `companies` sorti de l'ancien fichier audio, IA scindée en 11 fichiers | nul | assemblage identique octet pour octet (`index.html` inchangé), chaque fragment valide en `node --check`, suite de tests complète |
| C | Extraire les **données** (catalogues) dans `src/data/*.js` (littéraux seulement) | faible | rebuild identique |
| **D — fait (partiel)** | `core/registre.js` : `onChange` (7 enveloppes de `handleChange` supprimées), `onEnsure`, `onDay`, `onWorth` (le noyau n'appelle plus `ensureX2…6`, `extrasDay*`, `xNWorth` en dur). **Non fait** : `registerPage` / `registerAction(…,{ui:true})` (voir G) ; les anciennes API restent valides | moyen | `check.js` (équivalence legacy), `modules/regtest.js`, suite complète |
| **E — fait** | Retrait de 13 actions masquées jamais appelées (45 lignes), des pages mortes `workV2`/`officeDetail`/`worldPage` (2 fichiers) ; **conservées volontairement** : `hire` et `sellEstate` de `ui/actions-de-base.js` (appelées via `originalHire`/`originalSale`) | faible | `check.js` + `--full` |
| **F — fait** | `core/assainissement-et-formats.js` : `SAN` (num, int, obj, arr, txt) et `fmtFr` ; 7 copies de helpers remplacées (x2, x3, ia ×2, casino, ext, revenus) et `aiFr`/`dzFr` = `fmtFr`. **Gardés locaux (différents)** : `arr` d'`ext` (ne filtre pas), `txt` de `revenus` (trim + antislash), `percent/pct1/ppct/dzPct` (formats distincts) | faible | 180 sauvegardes corrompues assainies à l'identique (ancienne vs nouvelle version) + suite complète |
| **G — fait** | `uiActions(...)` (`core/registre.js`) : `dispatch` ne sauvegarde ni ne refait le rendu pour `rkSel`, `rkScale`, `rvSel`, `mkMode`, `wmLayer`, `dzRange`, `dzClassic`, `estOpen` (elles se rendent elles-mêmes) ; elles marchent aussi dans un onglet en lecture seule. Non migrées : `gdHide/gdShow`, `dzPalette`, `mp*` (pas de rendu propre) | moyen | `modules/regtest.js` (0 sauvegarde pour ces actions) + suite complète |
| H | Envelopper chaque domaine dans une fonction/IIFE exportant un espace de noms (`Casino`, `AI`, `Career`…) **en gardant les globaux** utilisés par les autres fichiers | élevé (portée) | suite complète + sauvegardes réelles |
| **I — fait** | `.github/workflows/tests.yml` : à chaque envoi sur `main` et chaque pull request, `build.py --check` + `tests/run-all.sh` ; lancement manuel avec la suite complète possible (onglet Actions) | faible | — (non exécutable ici : à vérifier au premier envoi) |

Ordre conseillé (B à G et I faits) : **H** seulement si besoin (la documentation et les index font déjà le gros du travail), puis E/F. Ne faire H qu'en cas de besoin réel.

## 6. Consommation de jetons : ce qui coûte, ce qui économise

| Coûteux (à éviter) | Économique |
|---|---|
| Lire `index.html` ou un fichier de 50–80 Ko en entier | `tools/where.py`, `tools/show.py`, `grep -n` + `Read` avec `offset/limit` |
| `cat` sur des lignes de tracés/base64 (30 000 car.) | toujours `cut -c1-200` |
| Relire des fichiers déjà lus dans la session | s'appuyer sur `CLAUDE.md` + index |
| Captures d'écran pleine page | test chiffré (DOM/`innerText`), une seule capture réduite en dernier |
| Ajouter du code dans un gros fichier | nouveau fichier `src/js/NN-nom.js` + injection d'**une ligne** |
| Suite complète à chaque itération | `node tests/modules/nom.js` pendant le travail, `run-all.sh` à la fin |
