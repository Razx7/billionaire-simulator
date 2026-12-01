# Architecture technique

Document de référence détaillé (la version courte, avec les règles de travail, est `CLAUDE.md`). Généré à partir d'une lecture du code v7.4 ;
les numéros de ligne changent : utiliser `python3 tools/where.py NOM` pour les retrouver.

## 1. Vue d'ensemble

| | |
|---|---|
| Format | un seul `index.html` ≈ 1,35 Mo : HTML + CSS + JS inline + polices et photos en base64 |
| Source | `src/html` (3 fichiers), `src/css` (12), `src/js` (108 fichiers rangés par rôle : `core/ data/ ui/ pages/ modules/`), `src/assets` (photos), assemblés par `build.py` dans l'ordre du **manifeste** `src/manifest.json` |
| Ordre du fichier final | début de page → CSS → corps HTML → `<script>` (JS) → polices → photos → `</body>` |
| Résilience | le code est avant les photos : un fichier tronqué à ≈ 600 Ko démarre encore (test `tests/legacy/trunc.js`) |
| Sécurité | CSP stricte (`default-src 'none'`, scripts et styles inline, `connect-src` = serveur des salles seulement) |
| Langue | français (aucune couche d'internationalisation) |
| Ampleur | 899 symboles de premier niveau (374 fonctions), 245 actions, 51 pages (`tabs`), 11 domaines de menu (`HUBS`), 424 types de sociétés, 136 actifs financiers, 34 pays, 108 objets de luxe, 80 technologies, 56 métiers, 155 objectifs, 200 rivaux |

## 2. Temps, boucle de jeu, déterminisme

- `step(offline=false)` (`core/boucle-de-jeu.js`) : avance `s.t` d'**une seconde simulée**. Il applique : cycle économique (`s.t%420`), événements (`%270`), fin de contrat en cours, automatisation, `applyOperating()` (recettes et charges de toutes les sociétés/biens),
  `marketStep()` (cours, toutes les `MARKET` s), puis chaque jour (`s.t%DAY===0`, `DAY=30`) : dividendes, `bankStep()`, `managementDay()`, `extrasDay()`, `extrasDay2()`, `extrasDay3()`, `extrasDay5()`, `extrasDay6()`, `accountingSnapshot()`, historique de fortune (240 points), rang mondial. Les objectifs sont testés à chaque pas (11 premiers) ou chaque jour (tous).
- `syncTime()` (`ui/dispatch-temps-demarrage.js`, toutes les 250 ms) transforme le temps réel en pas : `elapsed = Δt × s.speed`, plafonné par `modes().away` (durée maximale hors connexion selon la difficulté). Au-delà de `CATCHUP_SYNC`=600 pas, `startCatchUp()` (06) exécute le rattrapage par tranches de 14 ms avec un écran de progression (`catchUpView`), sauvegarde suspendue.
- Unités : 1 jour = 30 s ; 1 an = 360 jours = 10 800 s. Les rendements « /s » de l'interface sont par seconde simulée.
- Aléa : `rng()` (graine `s.seed`) est réservé au **noyau historique**. Les modules récents n'appellent jamais `rng()` : ils utilisent `hash32(a,b,c)` (fonction pure de la graine et d'indices : marchés de puces, offres, événements rivaux…). Le casino utilise `crypto.getRandomValues` (`casinoRand`).
- Mode « legacy » : `x6Legacy=true` rétablit les anciennes missions et l'absence de frais de vie, pour que le test d'équivalence reste valable.

## 3. État de la partie

Objet global `s` (≈ 54 Ko en JSON). Créé par `fresh()` (`core/etat-initial-et-valeurs.js`). Clés de premier niveau :
`profile, speed, motion, compactUI, notifications, sound, theme, diplomas, training, skills, contract, queue, lab, orders, watch, candle, ledger, samples, holding, publicShare, divReserve, fixedSaving, luxSince, farms, coinName, prestige, legacyWorth, prestigeTech, tutorial, lifetimeJobs, periodClaims, periodBase, partner, saveHistory, flows, macroData, v4, v, cash, saving, t, stamp, paused, revision, seed, businesses, estates, tech, lux, market, hold, rivals, debt, log, history, job, xp, auto, autoJob, rig, mined, credit, taxDue, cycle, event, eventUntil, defaults, stats, claimed, marks, lastRank`.

- `s.businesses[]` : emplacement = `type + companyCatalog.length × copie` (4 copies par type) ; chaque société : `{level, rep, stress, staff[], automation, office{country, price, capital, cost, loan, supplier, exportTo, division, autoHR, …, hr*}}`.
- `s.estates[]` : même schéma d'index (`estateCatalog.length` = 39 types × 4). `s.debt[].collateral` référence un indice de bien : **toute migration d'index doit les remapper** (cf. `modules/biens-d-exception.js`).
- `s.market[i]` / `s.hold[i]` : cours, historique (100), bougies, position (quantité, mise en jeu, coût de revient) pour `assets[i]` (actions, ETF, obligations, indice, cryptos, jeton privé `customAsset`).
- `s.rivals[]` : 200 concurrents `{cash, biz, estate, equity, debt, owned, failed}` ; `rivalValue(r)`, `ranking()`.

### Extensions `s.v4.*` (sous-états des modules)

| Clé | Module (fichier) | Contenu | Assainissement |
|---|---|---|---|
| `esg, lobby, disruption, widgets, resaleStock, digitalAssets, personalProjects, rentalAssets, livretA, dca` | noyau V4 (`core/etat-v4-et-migration.js`, `pages/revente-et-projets.js`) | ESG, lobbying pays, incident logistique, revente, projets, livret, DCA | `ensureV4()` |
| `ext` | rénovation-revente, brevets, investisseur providentiel (`modules/ext/`) | rénovations, licences, start-ups | `ensureExt()` |
| `x2` | rivalités, marchés publics, découvert/levier, enchères d'art, studio média (`modules/x2/`) | `rivalry, tenders, margin, art, media` | `ensureX2()` |
| `x3` | actifs en difficulté, commerce international, studio de production (`modules/x3/`) | | `ensureX3()` |
| `x4` | casino (`modules/casino/`) | `casino{table, session, life, per, bj, vp, craps, ch, ach}` | `ensureX4()` |
| `x5` | laboratoire d'IA (`modules/ia/`) | `id, dcs, models, talent, supply, cloud, data, regs, fin, hist, x{pricing, war, offers, contracts, fund, stars, chip, lobby, bt, ransom…}` | `ensureX5()` + `aiSanX()` |
| `x6` | carrière, clients, énergie, frais de vie (`modules/revenus/`) | contrats, niveau, régime fiscal | `ensureX6()` |

`ensureV4()` appelle toute la chaîne et est rappelé après chaque action. Chaque `ensureXn` est protégé par un `WeakSet` (`xnChecked`) : il n'assainit qu'une fois par objet.
**Données hors sauvegarde de partie** : thème (`billionaire-global-*`), salle multijoueur (`billionaire-multi-v1`), choix du tableau de bord (`billionaire-dash-v1`), parcours masqué (`billionaire-guide-v1`).

## 4. Persistance

- `save()` (`core/sauvegarde-indexeddb.js`) : horodate, encode (`encodeSave`), écrit dans `localStorage[KEY]` (clé = groupe + emplacement), copie dans IndexedDB, sauvegarde de secours toutes les 9 révisions, historique des 12 dernières.
- Verrou multi-onglets : `editToken` = dernière valeur écrite ; `canWrite()` refuse d'écrire si un autre onglet a modifié la clé.
- `load()` (`core/rattrapage-et-chargement.js`) : choisit la plus récente parmi localStorage, IndexedDB, sauvegarde de secours, ancien format ; chaque candidat passe par `validate(decodeSave(raw))` ; une sauvegarde illisible est isolée dans `KEY:recovery`. Puis `ensureV4`, thème, rattrapage hors connexion.
- `validate()` (`core/validation-sauvegarde.js`, ≈ 60 lignes de contrôles + `validateExtras` dans `core/comptabilite-permis-codage.js`) : contrôle strict de tout le noyau (types et bornes via `integer/numeric/bool/obj/list/ensure`). **Lève « Sauvegarde invalide ou incompatible »** : une règle trop stricte écarte la sauvegarde du joueur. `migrate()` (`core/etat-v4-et-migration.js`, enveloppée par `modules/biens-d-exception.js`) met à niveau les anciennes versions (indices de biens, etc.). Les modules `x2…x6` ne sont pas validés par `validate()` mais assainis par leurs `ensureXn()`.
- Export/import JSON (action `export`, `importSave`, limite 4,2 Mo), copie de secours téléchargeable.
- Slots : 4 emplacements + bac à sable ; `SLOTS`, `slotKey`, `gotoSlot`.

## 5. Interface

- **Rendu** : `render(preserve)` (`ui/rendu-et-navigation.js`) = `header()` + `hubNav()` + `pages[tab]()` (chaîne HTML) fusionnée dans `#view` par `morphInto()` (diff DOM, conserve focus et saisies). Les champs listés dans `inputIds` conservent leur valeur entre deux rendus (à compléter pour un nouveau champ si on veut qu'il survive à `render(true)`).
- **Pages** : `pages` (objet) ; **onglets** `tabs` (`[id, libellé, icône]`) ; **domaines** `HUBS` (`[idDomaine, libellé, icône, [[idOnglet, libellé]…]]`) ; icônes SVG dans `NAV_ICONS`. `navigate(index)` fixe `tab`.
- **Actions** : tout bouton est `button(label, 'action', i, j, disabled, classe)` → `<button data-action data-i data-j>`. Un seul écouteur délégué (`boot()`) appelle `dispatch()`. `dispatch` : `canWrite()`, son, `actions[name](i,j)` dans un `try` (l'erreur devient un toast rouge), puis pour les actions **non** listées dans `readOnly` (33 noms) : `ensureV4(); s.v4.esg=computeESG(); refreshLuxury(); technologyBonuses(); save(); render(true)`.
- **Saisies** : `document.addEventListener('change')` → `handleChange(target)` ; registre `onChange` (`core/registre.js`) : chaque module inscrit une fonction qui compare `target.id` et renvoie `true` si elle a traité le champ ; sinon le traitement de base de `handleChange` s'applique. Les noms d'`id` doivent être uniques dans toute l'application.
- **Mise à jour en direct** : `refreshLive()` (`ui/rafraichissement-et-saisies.js`) met à jour les `[data-live]` (`updateCounter`), le graphique canvas (`plot`) et appelle les rafraîchissements de pages (`dzLive`, `mkLive`, `wmLive`, via `setInterval` pour les modules récents). Il n'agit pas si un champ a le focus, si un `<details>` est ouvert, ou pendant un survol de graphique (`chartHover`).
- **Helpers HTML** (`ui/helpers-html.js`, `ui/helpers-formulaires.js`) : `heading, tile, metrics, cards, select, entry, button, jump, filters, filterList, checkLabel, chooseCountry`, barre `x6Bar`, tableaux `.table`, cartes `.card`, grilles `.grid/.split/.tiles`. Formats : `compact`, `exact`, `money`, `percent`, `pct1`, `number`.
- **Graphiques** : (a) canvas `chart()`/`plot()` (courbes, chandeliers : Marchés, comptabilité) ; (b) SVG maison : `dzChart` (tableau de bord), `aiChart` (IA), `mkDonut`/`mkSpark` (Marchés), radar `rvOverview`, carte `worldPage2`, vue Empire isométrique en canvas (11).
- **Thèmes** : variables CSS ; `original, slate, emerald, terminal, neon` (`themes`, `applyTheme`, `readThemePreference`).
- **Notifications** : `notice(message, tone)` (toasts empilés, dédoublonnés), `log()` (journal du jeu, 90 entrées), `journal()` (livre de comptes).
- **Accessibilité** : rôles ARIA sur les graphiques interactifs, `prefers-reduced-motion` respecté par les animations récentes.

## 6. Systèmes et fonctionnalités (par domaine)

| Domaine | Où (sous `src/js/`) | Points d'entrée |
|---|---|---|
| Carrière classique et contrats | `data/metiers-actifs-evenements.js`, `core/operations-credit.js` (`startJob`) ; remplacés par `modules/revenus/` | `jobs`, `startJob`, `diplomas`, `train` |
| **Revenus v6.1** : carrière, clients, énergie, frais de vie, impôts | `modules/revenus/` (etat, mecanique, contrats-et-enveloppes, actions, pages) | `ensureX6`, `x6Daily`, `x6Offer`, `x6Accept`, `incomePage`, `careerPage` |
| Sociétés (424 types ×4), RH, production, logistique | `core/etat-initial-et-valeurs.js` (`businessFinance`), `core/rivaux-exploitation-banque.js` (`applyOperating`), `pages/societes-logistique-recherche.js`, `pages/employes-catalogue-laboratoire-banque.js`, `modules/responsable-rh.js` | `buyBusiness`, `businessFinance`, `ownedCompaniesPage`, `employeePageV3`, `hrTick` |
| Marchés : Bourse, crypto, minage, ordres, découvert/levier | `core/objectifs-et-marches.js` (`marketStep`), `pages/marches-et-immobilier.js`, `modules/x2/decouvert-levier.js`, `modules/vues/marches.js` | `marketV2`, `marketStep`, `mkOverview`, `marginPage` |
| Immobilier, luxe, biens d'exception, enchères, actifs en difficulté | `pages/marches-et-immobilier.js`, `pages/luxe-et-classement.js`, `modules/biens-d-exception.js`, `modules/x2/encheres-art.js`, `modules/x3/actifs-en-difficulte.js`, `modules/vues/immobilier-entreprises.js` | `estateV2`, `estateFinance`, `estOverview`, `luxuryV2`, `auctionPage`, `distressPage` |
| Banque : livrets, crédits, DCA, comptabilité | `core/rivaux-exploitation-banque.js` (`bankStep`), `core/operations-credit.js`, `pages/groupe-et-comptabilite.js` | `bankStep`, `addLoan`, `accountingPage` |
| Recherche, brevets, rénovation-revente, start-ups | `modules/ext/` | `ensureExt`, `extrasDay` |
| Rivalités, marchés publics, média | `modules/x2/` | `ensureX2`, `extrasDay2`, `rivalryPage`, `tendersPage` |
| Casino : roulette, blackjack, machine à sous, baccara, vidéo poker, craps, **Hold'em**, succès | `modules/casino/` | `casBet/casDebit/casCredit/casGate`, `probBox`, `chScore`, `CAS_ACH` |
| **Laboratoire d'IA** | `modules/ia/` (11 fichiers : identité, rivaux, constantes-et-état, calcul, quotidien, actions, gammes/B2B, pages, branchements) | `ensureX5`, `aiDaily`, `aiXDaily`, `aiMarket`, `aiB2B`, `aiValuation`, pages `ailab/aimarket/aiinfra/aimodels/aitalent/aifund` |
| Monde : carte, classement, rivalités | `modules/monde/`, `modules/x2/rivaux-actifs.js`, `modules/x2/pages.js` | `worldPage2`, `rkOverview`, `rvOverview` |
| Tableau de bord, palette Ctrl K, parcours de démarrage | `modules/tableau-de-bord.js`, `modules/parcours-de-demarrage.js` | `dashboardWow`, `dzPalOpen`, `gdCard` |
| Multijoueur | `modules/multijoueur.js` + `server/worker.js` | `mpSync`, `mpStats`, `friendsPage` |
| Objectifs, prestige (dynastie), succès | `core/objectifs-et-marches.js`, `pages/objectifs-et-parametres.js` | `goals`, `goalTracks`, `prestige` |

### Accroches des modules dans le noyau (à connaître avant de toucher au noyau)

| Dans le noyau | Appelle | Module |
|---|---|---|
| `worth()` (`core/etat-initial-et-valeurs.js`) | `extWorth()`, `x2Worth()`, `x3Worth()`, `x5Worth()` | `modules/ext`, `x2`, `x3`, `ia` |
| `step()` jour (`core/boucle-de-jeu.js`) | `extrasDay`, `extrasDay2`, `extrasDay3`, `extrasDay5`, `extrasDay6` | `ext`, `x2`, `x3`, `ia` (→ `aiDaily`), `revenus` (→ `x6Daily`) |
| `ensureV4()` (`core/etat-v4-et-migration.js`) | `ensureExt`, `ensureX2…X6` | `ext`, `x2`, `x3`, `casino`, `ia`, `revenus` |
| `businessFinance()` | `aiSectorBoost(sector)` | `modules/ia/constantes-et-etat.js` (synergies IA) |
| `mediaBonus` (`modules/x2/rivaux-actifs.js`) | `aiMediaBonus()` | `modules/ia/` |
| capacité de carrière (`modules/revenus/mecanique.js`) | `aiCareerBoost()` | `modules/ia/` |
| boucle des sociétés (`core/rivaux-exploitation-banque.js`) | `hrTick(b,i)` | `modules/responsable-rh.js` |
| `computeESG` | enveloppe : pénalité d'énergie de l'IA | `modules/ia/branchements.js` |
| `migrate`, `journal`, `startJob` | enveloppes | `modules/biens-d-exception.js`, `modules/revenus/` |
| `refreshLive` (`ui/rafraichissement-et-saisies.js`) | `dzLive()` | `modules/tableau-de-bord.js` |

## 7. Multijoueur

Salles d'amis : `mp` (25) stocke `{id, room, name}` dans `localStorage`. Toutes les ≈ 60 s (si la page est visible) `mpSync(true)` POST `mpStats()` (pseudo, logo en 5 chiffres base 36, fortune, qualité d'IA, recettes d'IA, année) puis lit la salle ; toutes les 20 s en lecture quand l'onglet « Amis » est ouvert. Serveur : `server/worker.js` (Cloudflare Worker + KV `KV` ou `ROOMS`, 12 joueurs par salle, validation et bornage des champs côté serveur, expiration 30 jours). Les joueurs peuvent falsifier leurs statistiques (envoi côté client) : usage entre amis.

## 8. Build et tests

- `build.py` : concatène sans transformation (le fichier produit est identique octet pour octet à l'assemblage manuel). `--check` vérifie la fraîcheur.
- `tests/check.js` (6 s) : démarrage sans erreur, rendu des 51 pages sans `undefined/NaN`, validation d'une sauvegarde après simulation, probabilités exactes du casino, avantage maison du Hold'em (simulation 100 000 mains), simulation d'origine inchangée.
- `tests/legacy/` (13 scénarios historiques : navigation, interface, sauvegarde/IndexedDB, XSS, tactile, hors connexion, troncature) ; `tests/modules/` (casino : probabilités exactes et simulations ; IA ; RH ; Marchés ; carte ; classement…) ; `tests/run-all.sh [--full]`.
- Les tests pilotent la page par l'objet global (`s=fresh()`, `actions.x()`, `step()`) et lisent le DOM de `#view`.
