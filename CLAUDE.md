# CLAUDE.md — Billionaire Simulator (Édition Empire, v7.4)

Jeu de gestion « idle » en français, livré en **un seul fichier** `index.html` (≈3,6 Mo, sans dépendance, hors connexion).
`index.html` est **généré** depuis `src/` par `python3 build.py` (jamais édité à la main). Servi par GitHub Pages : https://razx7.github.io/billionaire-simulator/

## ÉCONOMIE DE JETONS (à suivre à chaque tâche)

1. **Au démarrage, lire uniquement ce fichier.** Ne rien charger d'autre avant de savoir quel fichier est concerné. Ne pas répéter le contexte déjà connu ; rapports courts.
2. **Ne jamais lire en entier** : `index.html` (3,6 Mo), `docs/SYMBOLS.md` (93 Ko), `docs/MODULES.md` (38 Ko, lignes de plusieurs milliers de caractères), `docs/FILES.md`, `src/css/95-images-pilotage.css`, `src/css/96-bannieres.css`, `src/css/96-actualites-photos.css`, `src/assets/photos-immobilier.html`, `src/html/20-polices-et-fermeture.html`, `src/js/data/*.js` (catalogues ; `carte-du-monde.js` = 2 lignes de 32 000 car.). Éditer uniquement `src/`.
3. **Localiser avant de lire**, dans cet ordre :
   - `python3 tools/where.py NOM` : définition, action, page, enveloppes, fichiers utilisateurs ;
   - `python3 tools/show.py NOM` : code d'une fonction ou constante (pas besoin d'ouvrir le fichier) ;
   - `python3 tools/g.py MOT [-i] [-d chemin]` : recherche texte sûre (src/js, src/css, docs ; sans Base64 ni `index.html` ; lignes ≤ 160 car., ≤ 40 résultats) ;
   - un symbole connu à peu près : `grep -n "mot" docs/SYMBOLS.md | cut -c1-160`.
4. Garde-fous : `.claude/settings.json` interdit l'outil `Read` sur les 7 fichiers géants de la règle 2 et `.claude/hooks/garde-fous.py` refuse les `cat`/`grep -r`/`git diff` non bornés (alternatives affichées dans le message). **Jamais** `grep -r`/`rg`/`cat` sur tout le dépôt ni sur `src/css`, `src/assets`, `src/html` (un seul grep sur `data:image` = 1,7 Mo). Toujours viser `src/js/...` et finir par `| cut -c1-200 | head -40`.
5. Lire par tranches (`Read` avec `offset`/`limit`, ~60-120 lignes autour de la cible). Ne pas relire un fichier déjà lu sans raison. Modifier avec `Edit` (jamais réécrire un fichier entier pour quelques lignes).
6. Une action, une page ou une fonction peut être **redéfinie plus loin** : modifier la définition **effective** (la dernière) — voir `docs/OVERRIDES.md` (2,9 Ko, lisible en entier) ou le résultat de `where.py`.
7. Les fichiers sont rangés par rôle (`core/ data/ ui/ pages/ modules/`) et **nommés d'après leur contenu** ; l'ordre de chargement est celui de `src/manifest.json` (pas l'ordre alphabétique).
8. Nouvelle fonctionnalité : **créer un nouveau fichier** (`src/js/modules/<nom>/`) et l'ajouter au manifeste **avant** `js/core/demarrage.js`, plutôt que d'agrandir un fichier existant.
9. Captures d'écran : petite fenêtre, une seule image, uniquement pour valider un rendu. Les tests chiffrés suffisent pour la logique.
10. Tests proportionnés : modification mineure → `python3 build.py` + le test du module concerné (`node tests/modules/NOM.js index.html`) ; modification du noyau, de la sauvegarde ou avant de publier → `tests/run-all.sh` (≈30-80 s, sortie < 1 Ko) ; `--full` seulement si on touche casino/IA/probabilités. Régénérer les index si des symboles ont changé : `python3 tools/analyze.py`. Pour voir ce qui a changé : `git status --short`, `git diff --stat`, `git diff -- src tools docs CLAUDE.md` (jamais `git diff` nu : `index.html` fait des Mo).
11. **Quand consulter `docs/MODULES.md`** : seulement pour modifier un module précis (on y trouve son état `s.v4.*`, ses constantes, ses accroches, son test). Chercher le nom du module avec `grep -n`, ne lire que sa ligne. Pour `docs/ARCHITECTURE.md` (fonctionnement), `docs/FILES.md` (liste des fichiers) : seulement si `where.py` et ce fichier ne suffisent pas. Archive : `docs/archive/AUDIT.md` (jamais en routine).

## Commandes

```
python3 build.py              # src/ (ordre du manifeste) → index.html   (build.py --check : index.html à jour + manifeste cohérent ?)
tests/run-all.sh              # rapide (~30-80 s) : tests/check.js + suite historique ; --full : + modules et gros calculs de probabilités
node tests/check.js           # pages, sauvegarde, probabilités casino, simulation d'origine
node tests/modules/NOM.js     # test d'un module (casino, IA, RH, marchés, monde, classement…)
node tests/modules/robot.js [actions=120] [graine]     # robot : clics au hasard (erreurs JS, NaN, undefined, [object…)
node tests/modules/savefuzz.js [essais=600] [graine]   # sauvegardes abîmées : un module abîmé ne doit jamais faire perdre la partie
node tests/modules/longsim.js [années=1] [graine]      # longues parties par mode : fortune finie et cohérente, step() < 1 s
node tests/modules/visuel.js [thèmes] [d,t,m]          # pages × thèmes × 3 tailles : débordement, contraste, boutons superposés
python3 tools/analyze.py      # régénère docs/SYMBOLS.md (+ docs/symbols/), FILES.md, OVERRIDES.md
git push origin main          # GitHub Pages publie index.html (2 à 5 min) ; GitHub Actions lance build --check + tests (onglet Actions)
```
Prérequis des tests : Node + `playwright` + Chromium. Toujours committer `src/` **et** `index.html` ensemble.
**Chaque modification est publiée sur GitHub** (commit + envoi sur `main`) **et notée dans `CHANGELOG.md`** (en tête, à la date du jour, en français et du point de vue du joueur, avec le commit). L'entrée est ajoutée dans un commit qui suit (le hachage n'existe qu'après le commit). Ne pas commiter ni pousser sans demande de l'utilisateur quand la tâche est de la maintenance d'outillage.
Le serveur multijoueur (`server/worker.js`) est **redéployé automatiquement** sur Cloudflare (`.github/workflows/deploy-worker.yml`) à chaque envoi sur `main` qui touche `server/`. Stockage : base D1 `billionaire-db` (une ligne par joueur et par salle) ; l'ancien KV `ROOMS` reste lié en lecture seule : **ne pas le supprimer**. Détails, tests du serveur, nettoyage des salles : `docs/MODULES.md` § Serveur.

## Invariants à ne jamais casser

- **Fortune nette affichée** : `liveValues().net` = `worth()` − dette de vie (`lifeArrears()`, frais de vie impayés x6) et `liveValues().debt` l'inclut ; la fortune publiée en multijoueur aussi (`mpNet()`) ; `worth()` (classement des rivaux, simulation, duels) ne la retire pas.
- **Simulation d'origine identique** : `tests/check.js` compare à `10000000847133.46` (mode `x6Legacy`, graine 123456789). Aucun nouveau module n'appelle `rng()` :
  utiliser `hash32(a,b,c)` (pur, déterministe) ; le casino utilise `crypto.getRandomValues` (`casinoRand`).
- **Sauvegarde** : toute donnée ajoutée à `s` est assainie au chargement (`ensureXn()` pour `s.v4.xn`, `validate()` pour le noyau). Si tu ajoutes un champ dans un objet
  validé (ex. `office` d'une société), ajoute aussi son contrôle dans `validate()` (`core/validation-sauvegarde.js`) — voir l'exemple du RH. `bool()` exige un vrai booléen.
- **Un jeu en français**, montants via `compact()` / `exact()` / `money()`, pourcentages via `percent()` ; toute chaîne venant du joueur passe par `esc()` (HTML) ou `aiClean()`.
- **CSP** en tête de page : `connect-src` n'autorise que le serveur des salles. Aucun script ni style externe.
- **Ne pas dépasser 1 s de calcul par `step()`** : il tourne 1×/seconde (et jusqu'à des milliers de fois au rattrapage hors connexion).
- Les tirages de la simulation sont une fonction de la graine : un rechargement ne doit pas permettre de rejouer un tirage (casino : `crypto`).

## Modèle mental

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

## Plan des fichiers (liste complète : `docs/FILES.md` ; détail des modules : `docs/MODULES.md` ; ordre : `src/manifest.json`)

- `core/` (socle, **non autonome**) : `00-prelude`, `audio` (`sfx`), thèmes/emplacements, `outils-formats` (`compact`, `clip`, `sum`…), état et noyau (`etat-v4-et-migration` : `ensureV4`, `migrate` ; `etat-initial-et-valeurs` : `fresh`, `businessFinance`, `worth` ; `boucle-de-jeu` : `step` ; simulation, comptabilité, rivaux, banque, crédit), `validation-sauvegarde` (`validate`), `sauvegarde-indexeddb` (`save`), `rattrapage-et-chargement` (`load`), `assainissement-et-formats` (`SAN.num/int/obj/arr/txt`, `fmtFr` : à utiliser dans tout nouvel `ensureXn`), `registre` (accroches `onChange/onEnsure/onDay/onWorth`), `graphiques-communs` (`chPath/chArea/chCanvas` : courbes lissées, à utiliser pour tout graphique ; style `css/98-graphiques.css`), `hash32`, `demarrage` (`boot()`, **toujours le dernier**).
- `data/` (catalogues, non autonome) · `ui/` (non autonome : `notice`, `button`, `tile`, `render`, `navigate`, `actions`, `dispatch`, `syncTime`, `refreshLive`, `handleChange`, `pages`, `HUBS`, `NAV_ICONS`) · `pages/` (pages historiques : accueil, tableau de bord classique, marchés, immobilier, luxe, classement, objectifs, sociétés, banque, `vue-empire-canvas`).
- `modules/` (**autonomes** : un dossier ou fichier par fonctionnalité, branché par `onDay/onEnsure/onWorth/onChange` et des enveloppes) : `ext/` (rénovation-revente, brevets, start-ups ; `s.v4.ext`), `x2/` (rivaux actifs, marchés publics, levier, art, studio média), `x3/` (actifs en difficulté, commerce international, production), `casino/` (`x4`), `ia/` (`x5`, 11 fichiers, 3 accroches dans le noyau), `revenus/` (`x6` : carrière, énergie, frais de vie, impôts ; surcharge `startJob`, `journal`, page `work`), `energie/` (centrales, `nrgCut()` dans le noyau), `revente-appli/` (téléphone : Revendo, Immo, Alertes, Boutique), `vues/`, `monde/`, et ~60 fichiers seuls (tableau de bord `tableau-pilotage`, `multijoueur` + `server/worker.js`, `ouverture-progressive`, `dynastie`, `grands-rachats`, `synergies`, `reinvestir`, `tutoriel-guide`, `trophees`, `scene-empire`, `duels-croissance`, `coentreprises`, `bourse-amis`, thèmes visuels…). **Pour modifier l'un d'eux : `grep -n "nom" docs/MODULES.md`** (état `s.v4.*`, constantes, branchements, test).
- CSS : `src/css/*.css` par domaine (thèmes = variables `--gold`, `--green`, `--panel`…). Thème par défaut **« Prestige »** (`css/99-theme-prestige.css`, `body[data-theme="prestige"]`). Nouveau thème = entrée dans `VALID_THEMES` (`core/emplacements-et-themes.js`) + les deux listes `themeSelect` + `TI_THEMES` (écran titre) + trio `--ax-c1/c2/c3` + `--ax-on`. `src/html/` : début, corps, fermeture. `src/assets/` : photos immobilières (base64, chargées en dernier pour survivre à une troncature). Animer seulement `transform`/`opacity`.

## Recettes (fichiers à toucher, rien d'autre)

- **Nouvelle page** : `function xPage(){ return heading(titre,aide)+… }` ; `pages.x=xPage;` ; `tabs.push(['x','Libellé','◈']);` ; entrée dans `HUBS` (`HUBS.splice(HUBS.length-1,0,[…])` pour un nouveau domaine, `.push` dans `HUBS[i][3]` sinon) ; icône dans `NAV_ICONS.hubId`.
- **Nouvelle action** : `Object.assign(actions,{ nom:(i,j)=>{ …; throw Error('message') } });` — le bouton : `button('Libellé','nom',i,j,désactivé,'primary')`. **Piège** : `dispatch` (`ui/dispatch-temps-demarrage.js`) sauvegarde et re-rend après chaque action non listée dans sa liste `readOnly` ; une action purement visuelle doit appeler `render(true)` elle-même **et** être déclarée `uiActions('nom')` (`core/registre.js`) : sinon `dispatch` sauvegarde et re-rend en plus.
- **Nouveau champ de sauvegarde** : dans l'`ensureXn` du module (assainissement par bornes), ou `validate()` + `fresh()` pour le noyau ; jamais de `JSON.parse` brut. Tester `validate(migrate(JSON.parse(JSON.stringify(s))))`.
- **Nouvel effet quotidien** : `onDay(monModuleDay);` à la fin du fichier du module (appelé par `runDay()` dans `step()`). Pas de `rng()`. De même `onEnsure(ensureXn)`, `onWorth(xnWorth)` (composante de la fortune), `onChange(fn)` (champ de saisie).
- **Influencer le noyau** (accroches existantes ; voir `core/registre.js`) : `businessFinance` (facteurs `aiSectorBoost`, `synBoost`, `nrgCut`…), `mediaBonus` (+`aiMediaBonus`), `worth()` (`onWorth`), `computeESG` (enveloppe), `refreshLive`, boucle des sociétés (`hrTick`).
- **Injecter un bloc dans une page existante** : une seule ligne `+monBloc()` dans la fonction de page (exemples : `mkOverview`, `estOverview`, `coOverview`, `rkOverview`, `rvOverview`, `gdCard`).
- **Nouveau test** : `tests/modules/nom.js` (copier `hrtest.js` ou `mktest.js`), l'ajouter à la liste de `tests/run-all.sh`.

## Pièges connus

- Saisies : ne **jamais** réenvelopper `handleChange`. Utiliser `onChange(target=>{…; return true})` (`core/registre.js`) : `true` si le champ est traité, `false` sinon.
- Le noyau n'appelle plus les modules en dur : `runEnsure()` (`ensureV4`), `runDay()` (`step`), `addWorth()` (`worth`) parcourent les accroches inscrites à la fin de chaque module. **L'ordre d'inscription = l'ordre du manifeste** (ext, x2, x3, casino, ia, revenus) et compte : `addWorth` additionne dans cet ordre (l'ordre des flottants fait partie de l'équivalence avec la simulation d'origine).
- `hash32` est dans `core/hash32.js` mais le manifeste le place **au milieu** de `modules/ext/` : ne pas le déplacer sans relancer toute la suite de tests.
- `validate()` rejette toute sauvegarde invalide (« Sauvegarde invalide ou incompatible ») : un contrôle trop strict ou mal typé **efface la partie des joueurs** au chargement — tester l'aller-retour. Les modules récents assainissent **sur place** (`ensureXn`) car `worth()` rappelle `ensureV4` en pleine action.
- Les index de `s.businesses` / `s.estates` combinent type et copie (`type + catalogue.length × copie`) ; les migrations remappent aussi `debt.collateral`.
- Fluidité : pas de boucle `requestAnimationFrame` permanente (la Vue Empire ne tourne que sur son onglet) ; dans un rafraîchissement périodique, n'écrire dans le DOM que si la valeur a changé ; animation infinie nouvelle = l'ajouter à `FL_TARGETS` (`fluidite`). La règle `prefers-reduced-motion` de `00-themes.css` coupe toutes les animations : ne pas cacher un élément « par défaut » (états de départ dans les images clés seulement).
- Les `setInterval` des modules (`mp`, `gd`, `mk`, `wm`…) tournent même hors de leur onglet : rester léger.
- `localStorage` : `billionaire-global-*` (thème), `billionaire-multi-v1` (id + salle), `billionaire-dash-v1`, `billionaire-guide-v1` — non inclus dans la sauvegarde de partie.
- Rien de lourd dans `step()` ni dans une accroche `onDay` (un rendu WebGL y coûtait 0,4 s : fait après coup, `trophyImgLater`). `longsim.js` mesure le `step()` le plus lent.
- `ensureV4` assainit aussi les niveaux de `digitalAssets`/`personalProjects`/`rentalAssets` (entiers 0-500), `resaleStock`, `disruption` et `esg` (0-100) ; `SAN.txt` refuse un objet (plus de « [object Object] »).
- Tout ce qui est « neutre en x6Legacy » (modules récents) doit le rester : la simulation d'origine ne change pas. Tests automatisés : tutoriel, écran titre, sons désactivés (`navigator.webdriver`) sauf `?tuto=1`, `?titre=1`, `?son=1`.
