# CLAUDE.md — Billionaire Simulator (Édition Empire, v7.4)

Jeu de gestion « idle » en français, livré en **un seul fichier** `index.html` (≈2,6 Mo, sans dépendance, hors connexion).
`index.html` est **généré** depuis `src/` par `python3 build.py`. Servi par GitHub Pages : https://razx7.github.io/billionaire-simulator/

## RÈGLES POUR ÉCONOMISER DES JETONS (à suivre à chaque tâche)

1. **Ne jamais lire `index.html`** (2,6 Mo) ni `docs/SYMBOLS.md` en entier. Éditer uniquement `src/`.
2. Localiser avant de lire : `python3 tools/where.py NOM` (définition, action, page, enveloppes, fichiers utilisateurs),
   `python3 tools/show.py NOM` (code d'une fonction ou constante), `grep -n "mot" docs/SYMBOLS.md`.
3. Lire par tranches (`Read` avec `offset`/`limit`) ; toujours `| cut -c1-200` sur les sorties shell : certaines lignes font 30 000 caractères
   (`src/js/data/carte-du-monde.js` : tracés ; `src/js/data/*.js` : catalogues ; `src/assets/` et polices : base64 ; `src/css/95-images-pilotage.css` : 10 images WebP en base64).
4. Une action, une page ou une fonction peut être **redéfinie plus loin** : modifier la définition **effective** (la dernière) — voir `docs/OVERRIDES.md`.
5. Les fichiers sont rangés par rôle (`core/ data/ ui/ pages/ modules/`) et **nommés d'après leur contenu** ; l'ordre de chargement est celui de `src/manifest.json` (pas l'ordre alphabétique). En cas de doute : `where.py`.
6. Pour une nouvelle fonctionnalité : **créer un nouveau fichier** (dans `src/js/modules/<nom>/`) et l'ajouter au manifeste **avant** `js/core/demarrage.js`, plutôt que d'agrandir un fichier existant.
7. Captures d'écran : petite fenêtre, une seule image, uniquement pour valider un rendu. Les tests chiffrés suffisent pour la logique.
8. Après toute modification : `python3 build.py` puis `tests/run-all.sh` (≈30 s). Régénérer les index si des symboles ont changé : `python3 tools/analyze.py`.
9. Documentation détaillée à lire **seulement si besoin** : `docs/ARCHITECTURE.md` (fonctionnement), `docs/AUDIT.md` (modularité, redondances, plan).

## Commandes

```
python3 build.py              # src/ (ordre du manifeste) → index.html   (build.py --check : index.html à jour + manifeste cohérent ?)
tests/run-all.sh              # rapide (~30 s) : tests/check.js + suite historique ; --full : + modules et gros calculs de probabilités
node tests/check.js           # pages, sauvegarde, probabilités casino, simulation d'origine
node tests/modules/NOM.js     # test d'un module (casino, IA, RH, marchés, monde, classement…)
python3 tools/analyze.py      # régénère docs/SYMBOLS.md, FILES.md, OVERRIDES.md
git push origin main          # GitHub Pages publie index.html (2 à 5 min) ; GitHub Actions lance build --check + tests (onglet Actions)
```
Prérequis des tests : Node + `playwright` + Chromium. Toujours committer `src/` **et** `index.html` ensemble.
Le serveur multijoueur (`server/worker.js`) est collé **à la main** dans Cloudflare : il ne se met pas à jour tout seul.

## Invariants à ne jamais casser

- **Simulation d'origine identique** : `tests/check.js` compare à `10000000847133.46` (mode `x6Legacy`, graine 123456789). Aucun nouveau module n'appelle `rng()` :
  utiliser `hash32(a,b,c)` (pur, déterministe) ; le casino utilise `crypto.getRandomValues` (`casinoRand`).
- **Sauvegarde** : toute donnée ajoutée à `s` est assainie au chargement (`ensureXn()` pour `s.v4.xn`, `validate()` pour le noyau). Si tu ajoutes un champ dans un objet
  validé (ex. `office` d'une société), ajoute aussi son contrôle dans `validate()` (`core/validation-sauvegarde.js`) — voir l'exemple du RH. `bool()` exige un vrai booléen.
- **Un jeu en français**, montants via `compact()` / `exact()` / `money()`, pourcentages via `percent()` ; toute chaîne venant du joueur passe par `esc()` (HTML) ou `aiClean()`.
- **CSP** en tête de page : `connect-src` n'autorise que le serveur des salles. Aucun script ni style externe.
- **Ne pas dépasser 1 s de calcul par `step()`** : il tourne 1×/seconde (et jusqu'à des milliers de fois au rattrapage hors connexion).
- Les tirages de la simulation sont une fonction de la graine : un rechargement ne doit pas permettre de rejouer un tirage (casino : `crypto`).

## Modèle mental en 10 lignes

- Tout est en **portée globale** (pas de modules) ; l'ordre des fichiers `src/js/` compte. Les fonctions sont hoistées (le noyau appelle des fonctions définies plus loin).
- État : objet global `s` (JSON ≈ 54 Ko). Noyau dans `s.*` ; extensions dans `s.v4.*` (`ext`, `x2`…`x6`, `esg`, `widgets`…). Voir `docs/ARCHITECTURE.md`.
- Temps : `step()` = 1 seconde simulée ; `DAY=30` s ; une année = 360 jours = 10 800 s. `syncTime()` (250 ms) convertit le temps réel en `step()`.
- Chaque jour (`s.t%DAY===0`) : `extrasDay()` … `extrasDay6()` font vivre les modules (ext, x2, x3, —, IA x5, carrière x6).
- UI : `pages[tab]()` renvoie du **HTML (chaîne)** ; `render(true)` le fusionne dans le DOM (`morphInto`). Les clics passent par `button[data-action]` → `dispatch(nom,i,j)` → `actions[nom](i,j)`
  (erreur levée = toast rouge) → puis `ensureV4(); save(); render(true)`.
- Les champs de saisie déclenchent `handleChange(target)` (chaîne d'enveloppes, une par module, voir `OVERRIDES.md`) ; les nombres qui bougent sont des `<span data-live="clé">` rafraîchis par `refreshLive()`.
- Navigation : `tabs` (id, libellé, icône) + `HUBS` (domaines du menu) + `NAV_ICONS`. `navigate(tabIndex('id'))`, `jump('Libellé','id')`.
- Argent : `give()`, `spend()`, `requireCash()` (lève une erreur + journal), `transferIn()`. Fortune : `worth()` somme toutes les composantes (`x5Worth()`, `extWorth()`…).
- `session`=partie lancée, `canWrite()` (partie ouverte dans un seul onglet), `offlineRunning`=rattrapage en cours (ne pas jouer de sons ni de toasts).

## Plan des fichiers (liste complète et tailles : `docs/FILES.md` ; ordre de chargement : `src/manifest.json`)

| Dossier `src/js/` | Contenu | Autonome ? |
|---|---|---|
| `core/` (19 fichiers) | `00-prelude`, `audio` (`sfx`), `emplacements-et-themes`, `outils-formats` (`compact`, `clip`, `sum`…), `aides-profil-et-modes`, **état et noyau** (`etat-v4-et-migration` : `ensureV4`, `migrate` ; `etat-initial-et-valeurs` : `fresh`, `businessFinance`, `worth` ; `boucle-de-jeu` : `step` ; `simulation-evenements`, `comptabilite-permis-codage`, `objectifs-et-marches`, `rivaux-exploitation-banque`, `operations-credit`), `validation-sauvegarde` (`validate`), `sauvegarde-indexeddb` (`save`), `rattrapage-et-chargement` (`load`), `assainissement-et-formats` (`SAN.num/int/obj/arr/txt`, `fmtFr` : à utiliser dans tout nouvel `ensureXn`), `registre` (accroches `onChange/onEnsure/onDay/onWorth`), `graphiques-communs` (`chPath/chArea/chCanvas` : courbes lissées monotones, à utiliser pour tout nouveau graphique ; style commun dans `css/98-graphiques.css`), `hash32`, `demarrage` (`boot()`, **toujours le dernier**) | non (socle) |
| `data/` (6) | catalogues : sociétés, métiers/actifs/événements, onglets/pays/régions, photos/recherche, revente/projets, `carte-du-monde` (tracés) | non |
| `ui/` (14) | `notifications` (`notice`), `helpers-html` (`button`, `tile`…), `helpers-formulaires`, `rendu-et-navigation` (`render`, `navigate`), `actions-de-base` / `actions-etendues` (`actions`), `dispatch-temps-demarrage` (`dispatch`, `syncTime`, `boot`), `rafraichissement-et-saisies` (`refreshLive`, `handleChange`), `registre-pages-et-actions` (`pages`, enveloppes), `navigation-domaines` (`HUBS`), `icones-navigation` (`NAV_ICONS`)… | non (socle) |
| `pages/` (12) | pages historiques : accueil, tableau de bord classique, revente/projets, marchés+immobilier, luxe+classement, objectifs+paramètres, groupe+comptabilité, sociétés, employés/catalogue/labo/banque, `vue-empire-canvas` | par page |
| `modules/ext/` | rénovation-revente, brevets, start-ups (`s.v4.ext`) | oui |
| `modules/x2/` | rivaux actifs, marchés publics, découvert/levier, enchères d'art, studio média (`x2`) | oui |
| `modules/x3/` | actifs en difficulté, commerce international, studio de production (`x3`) | oui |
| **`modules/casino/`** | état, mises, cartes/statistiques, actions, pages, `holdem`, `succes` (`x4`) | **oui** |
| **`modules/ia/`** (11) | `x5` : identité et logo, rivaux, constantes-et-état, calcul-et-économie, simulation quotidienne, actions, gammes/B2B, extensions, pages, branchements | **oui** (3 accroches dans le noyau) |
| `modules/revenus/` | `x6` : carrière, clients, énergie, frais de vie, impôts | oui (surcharge `startJob`, `journal`, page `work`) |
| `modules/` (fichiers seuls) | `biens-d-exception`, `multijoueur` (+ `server/worker.js`), `tableau-de-bord` (centre de commande), `pilotage-visuel` (chiffres clés, portefeuille, actualités, actions rapides ; injecté dans `dashboardWow` par `pvBlocks()` ; images : variables `--img-*` de `css/95-images-pilotage.css`), `pilotage-courbes` (graphique fortune + revenus, `s.v4.pv.rev`, actualités illustrées, accents du bandeau), `barre-et-menu` (sélecteur de vitesse du haut `#speedTop`, encart profil `#sideProfile`), `ecran-titre` (écran de démarrage `#title` : intro + menu principal ; HTML dans `html/10-body.html`, style `css/97-ecran-titre.css`, **ignoré en test automatisé** sauf `?titre=1` ; `?notitre` le coupe), `icones-et-animations` (icônes SVG des pages/sous-onglets/statuts : `tabIco(id)`, `ico('ok')`, table `TAB_ICON` ; confettis `celebrate()` aux paliers de fortune ; animations d'entrée/survol dans `css/99-animations.css` ; bannières de page : `css/96-bannieres.css` + `banCls()` : clé par page (`BAN_TAB`) sinon par domaine (`BAN_HUB`), variables `--ban-<clé>` ; photos des actualités du tableau de bord : `css/96-actualites-photos.css`, variables `--nw-<nature>`), `ambiance-sonore` (`AMB` : remplace `sfx.play` — click, cash, alert, tab, buy, win, error, fanfare — et joue une musique générative Web Audio qui suit le cycle économique ; réglages dans `localStorage billionaire-audio-v1` + bouton `#musicBtn` + bloc Paramètres ; démarre au 1er geste, jamais en test sauf `?son=1`), passe mobile ≤ 700 px : `css/99-mobile.css` (barre d'état sur une ligne, onglets défilants recentrés par `icones-et-animations`, cibles ≥ 40 px, cases à cocher), test `mobtest.js`, `cartes-tableaux` (après chaque `render`, les `<table>` ≥ 4 colonnes avec boutons — tous sur téléphone — passent en grille de cartes via la classe `cards` + `css/99-cartes.css` ; exclusions `CARD_SKIP` ; `data-plain` sur un `<table>` pour l'exclure), `responsable-rh`, `parcours-de-demarrage`, `dynastie` (prestige : 1er rang à 1 Md €, seuils ×10, 6 rangs, 3 jalons par rang à +1,5 % de CA : `dynJalon()`, `s.v4.dyn.marks` ; `prestigeNeed()`, carte `prestigeCard()` dans Paramètres ; `tools/mesure-rythme.js` mesure la durée du jeu, arguments facultatifs `[rang] [sans]` pour comparer un rang avec/sans thème), `dynastie-themes` (un thème par rang 1-6 — Industriel, Financier, Immobilier, Technologique, Médiatique, Mondial — ordre tiré de la graine par `dynThemeOrder(seed)` (hash32) et gardé dans `s.v4.dyn.order` ; +10 % de CA sur les secteurs liés, −3 % ailleurs : facteur `dynThemeBoost(sector,b)` dans `businessFinance`, 1 au rang 0 et en x6Legacy ; 3 objectifs sans échelle absolue par thème (`DYN_THEMES`), vérifiés chaque jour (`dynThemeDay`) ; thème accompli → bit de `s.v4.dyn.done` + trophée `dt0`…`dt5` ; état assaini par `ensureDyn` → `dynThemeSan` ; l'enveloppe de `actions.prestige` transmet `order` et `done` au rang suivant ; `dynThemeCard()` après `prestigeCard()`, `dynThemeHint()` au tableau de bord ; test `dynthemetest.js`), `elan-depart` (bonus de CA qui s'estompe jusqu'à 10 M€ : `elanBoost()`, `ELAN_MAX` ; permis ≤ 6,7 M€ à 25 % : `permitEarly()` ; objectif 10 M€ en 2-3 h ; inactif en `x6Legacy`), `badge-prestige` (pastille romaine du rang de Dynastie sur la couronne du profil `#sideProfile`), `moments-forts` (écrans plein cadre : `moment({kind,title,value,text})` ; `trophees` (mur de 33 trophées dans la page Succès : `TROPHEES`, `trophyCheck()`, `trophyWall()`, `s.v4.trp`), `trophees-3d` (statuettes 3D WebGL brut : une forme par catégorie `TRP_SHAPES`, matériau `trpMat(x)` — dernier de la catégorie en platine, sinon bronze/argent/or par tiers ; rendu unique 512→256 px en WebP, cache mémoire `trp3dCache` par forme+matériau, file `trp3dQueue` 1 image/tâche ; `trophyIco(x)` dans le mur, `trophyImg(x)` pour l'écran de déblocage `moment({img})` ; sans WebGL : icône SVG ; style `css/99-trophees-3d.css` ; test `trophees3dtest.js`), `objectif-visible` (pastille « Objectif » du haut : palier ou rang suivant + temps estimé), `quetes-courtes` (défi du moment +8/15/25 % de fortune ; `s.v4.qst`, `questCard()` injectée dans `dashboardWow`), `retour-session` (écran « Pendant ton absence » après un rattrapage ≥ 2 min), `evenements-enjeux` (10 dilemmes à 2 choix tous les 40-70 jours dès 1 M€ ; certains conditionnés à la possession ; effets durables sur le CA : `evtBoost()`, `s.v4.evt.fx`, carte `evtFxCard()` ; `s.v4.evt`, `evtChoose` ; inactif en x6Legacy), `gains-flottants` (« +X » qui monte au-dessus du solde, 1/s, `gainFloat()`), `moments-achats` : écran « Achat majeur » pour tout achat ≥ 1 M€ — entreprise, bien, luxe — par enveloppe de `actions.firm/buyEstate/luxury`), `ambiance-richesse` (`body[data-tier]`), `squelettes`, `icones-secteurs`, `fluidite` (met en pause les animations infinies hors écran — galaxie, aurore, carte — via `data-fl-<clé>` sur `<body>` + `css/99-fluidite.css` ; nouvelle animation infinie = l'ajouter à `FL_TARGETS`) | **oui** |
| `modules/vues/`, `modules/monde/` | vues d'ensemble Marchés, Immobilier+Entreprises ; carte du monde ; classement+rivalités | **oui** (une injection chacune) |

CSS : `src/css/*.css` par domaine (thèmes = variables `--gold`, `--green`, `--panel`…). Le thème par défaut est **« Empire »** (`css/90-theme-empire.css` : variables + habillage vitré, scopé `body[data-theme="empire"]`) ; les autres thèmes sont dans `00-themes.css`. Un nouveau thème = entrée dans `VALID_THEMES` (`core/emplacements-et-themes.js`) + les deux listes `themeSelect`. `src/html/` : début, corps, fermeture. `src/assets/` : photos immobilières (base64, chargées en dernier pour survivre à une troncature).

## Recettes (fichiers à toucher, rien d'autre)

- **Nouvelle page** : `function xPage(){ return heading(titre,aide)+… }` ; `pages.x=xPage;` ; `tabs.push(['x','Libellé','◈']);` ; entrée dans `HUBS` (`HUBS.splice(HUBS.length-1,0,[…])` pour un nouveau domaine, `.push` dans `HUBS[i][3]` sinon) ; icône dans `NAV_ICONS.hubId`.
- **Nouvelle action** : `Object.assign(actions,{ nom:(i,j)=>{ …; throw Error('message') } });` — le bouton : `button('Libellé','nom',i,j,désactivé,'primary')`. **Piège** : `dispatch` (`ui/dispatch-temps-demarrage.js`) sauvegarde et re-rend après chaque action non listée dans sa liste `readOnly` ; une action purement visuelle doit appeler `render(true)` elle-même **et** être déclarée `uiActions('nom')` (`core/registre.js`) : sinon `dispatch` sauvegarde et re-rend en plus.
- **Nouveau champ de sauvegarde** : dans l'`ensureXn` du module (assainissement par bornes), ou `validate()` + `fresh()` pour le noyau ; jamais de `JSON.parse` brut. Tester `validate(migrate(JSON.parse(JSON.stringify(s))))`.
- **Nouvel effet quotidien** : `onDay(monModuleDay);` à la fin du fichier du module (appelé par `runDay()` dans `step()`). Pas de `rng()`. De même `onEnsure(ensureXn)` (assainissement de `s.v4.xn`), `onWorth(xnWorth)` (composante de la fortune), `onChange(fn)` (champ de saisie).
- **Influencer le noyau** (accroches existantes ; voir aussi `core/registre.js`) : `businessFinance` (facteur `aiSectorBoost`), `mediaBonus` (+`aiMediaBonus`), `worth()` (`onWorth`), `computeESG` (enveloppe), `refreshLive` (rafraîchissements d'onglets), boucle des sociétés (`hrTick`).
- **Injecter un bloc dans une page existante** : une seule ligne `+monBloc()` dans la fonction de page (exemples : `mkOverview`, `estOverview`, `coOverview`, `rkOverview`, `rvOverview`, `gdCard`).
- **Nouveau test** : `tests/modules/nom.js` (copier `hrtest.js` ou `mktest.js`), l'ajouter à la liste de `tests/run-all.sh`.

## Pièges connus

- Saisies : ne **jamais** réenvelopper `handleChange`. Utiliser `onChange(target=>{…; return true})` (`core/registre.js`) : renvoyer `true` si le champ est traité, `false` sinon (le défaut, sans risque de couper les autres modules).
- Le noyau n'appelle plus les modules en dur : `runEnsure()` (`ensureV4`), `runDay()` (`step`), `addWorth()` (`worth`) parcourent les accroches `onEnsure/onDay/onWorth` que chaque module inscrit à la fin de son fichier. **L'ordre d'inscription = l'ordre du manifeste** (ext, x2, x3, casino, ia, revenus) et compte : `addWorth` additionne dans cet ordre (l'ordre des flottants fait partie de l'équivalence avec la simulation d'origine).
- `hash32` est dans `core/hash32.js` mais le manifeste le place **au milieu** de `modules/ext/` (il a toujours été défini là) : ne pas le déplacer sans relancer toute la suite de tests.
- `validate()` rejette toute sauvegarde invalide (« Sauvegarde invalide ou incompatible ») : un contrôle trop strict ou mal typé **efface la partie des joueurs** au chargement — tester l'aller-retour.
- Les index de `s.businesses` / `s.estates` combinent type et copie (`type + catalogue.length × copie`) ; les migrations remappent aussi `debt.collateral`.
- Fluidité : pas de boucle `requestAnimationFrame` permanente (la Vue Empire ne tourne que sur son onglet, relancée par `render`) ; dans un rafraîchissement périodique, n'écrire dans le DOM que si la valeur a changé.
- Les `setInterval` des modules (`mp`, `gd`, `mk`, `wm`…) tournent même hors de leur onglet (ils sortent aussitôt) : rester léger.
- `localStorage` : `billionaire-global-*` (thème), `billionaire-multi-v1` (id + salle), `billionaire-dash-v1`, `billionaire-guide-v1` — non inclus dans la sauvegarde de partie.
