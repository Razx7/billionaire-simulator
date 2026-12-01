# CLAUDE.md — Billionaire Simulator (Édition Empire, v7.4)

Jeu de gestion « idle » en français, livré en **un seul fichier** `index.html` (≈1,35 Mo, sans dépendance, hors connexion).
`index.html` est **généré** depuis `src/` par `python3 build.py`. Servi par GitHub Pages : https://razx7.github.io/billionaire-simulator/

## RÈGLES POUR ÉCONOMISER DES JETONS (à suivre à chaque tâche)

1. **Ne jamais lire `index.html`** (1,35 Mo) ni `docs/SYMBOLS.md` en entier. Éditer uniquement `src/`.
2. Localiser avant de lire : `python3 tools/where.py NOM` (définition, action, page, enveloppes, fichiers utilisateurs),
   `python3 tools/show.py NOM` (code d'une fonction ou constante), `grep -n "mot" docs/SYMBOLS.md`.
3. Lire par tranches (`Read` avec `offset`/`limit`) ; toujours `| cut -c1-200` sur les sorties shell : certaines lignes font 30 000 caractères
   (`src/js/09-…` : tracés de la carte ; `src/js/02-…` : catalogues ; `src/assets/` et polices : base64).
4. Une action, une page ou une fonction peut être **redéfinie plus loin** : modifier la définition **effective** (la dernière) — voir `docs/OVERRIDES.md`.
5. Les noms de fichiers `src/js/NN-…` sont **indicatifs** (le découpage est mécanique) : se fier à `where.py`, pas au nom.
6. Pour une nouvelle fonctionnalité : **créer un nouveau fichier** `src/js/NN-nom.js` (avant `31-demarrage.js`) plutôt que d'agrandir un gros fichier.
7. Captures d'écran : petite fenêtre, une seule image, uniquement pour valider un rendu. Les tests chiffrés suffisent pour la logique.
8. Après toute modification : `python3 build.py` puis `tests/run-all.sh` (≈30 s). Régénérer les index si des symboles ont changé : `python3 tools/analyze.py`.
9. Documentation détaillée à lire **seulement si besoin** : `docs/ARCHITECTURE.md` (fonctionnement), `docs/AUDIT.md` (modularité, redondances, plan).

## Commandes

```
python3 build.py              # src/ → index.html          (build.py --check : index.html à jour ?)
tests/run-all.sh              # rapide (~30 s) : tests/check.js + suite historique ; --full : + modules et gros calculs de probabilités
node tests/check.js           # pages, sauvegarde, probabilités casino, simulation d'origine
node tests/modules/NOM.js     # test d'un module (casino, IA, RH, marchés, monde, classement…)
python3 tools/analyze.py      # régénère docs/SYMBOLS.md, FILES.md, OVERRIDES.md
git push origin main          # GitHub Pages publie index.html (2 à 5 min)
```
Prérequis des tests : Node + `playwright` + Chromium. Toujours committer `src/` **et** `index.html` ensemble.
Le serveur multijoueur (`server/worker.js`) est collé **à la main** dans Cloudflare : il ne se met pas à jour tout seul.

## Invariants à ne jamais casser

- **Simulation d'origine identique** : `tests/check.js` compare à `10000000847133.46` (mode `x6Legacy`, graine 123456789). Aucun nouveau module n'appelle `rng()` :
  utiliser `hash32(a,b,c)` (pur, déterministe) ; le casino utilise `crypto.getRandomValues` (`casinoRand`).
- **Sauvegarde** : toute donnée ajoutée à `s` est assainie au chargement (`ensureXn()` pour `s.v4.xn`, `validate()` pour le noyau). Si tu ajoutes un champ dans un objet
  validé (ex. `office` d'une société), ajoute aussi son contrôle dans `validate()` (`04-…`) — voir l'exemple du RH. `bool()` exige un vrai booléen.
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

## Plan des fichiers (voir `docs/FILES.md` pour tailles et dépendances)

| Zone | Fichiers `src/js/` | Contenu | Autonome ? |
|---|---|---|---|
| Base & données | 00–03 | `byId`, audio `sfx`, catalogues (`jobs`, `companies`, `countries`, `roles`, `techs`, `luxuries`, `events`…), `tabs`, helpers (`sum`, `clip`, `round`, `compact`) | non (socle) |
| **Noyau** | 04 | `fresh`, `ensureV4`, `validate`, `migrate`, `step`, marchés, banque, `businessFinance`, `worth`, `operating`, `goals` | non (socle) |
| Sauvegarde / temps | 05, 06 | slots + IndexedDB, `save/load`, rattrapage hors connexion | non |
| Interface & actions | 07, 10, 14–16 | `render`, `navigate`, `dispatch`, `actions` de base, `handleChange`, helpers HTML (`button`, `tile`, `metrics`…), navigation par domaines | non (socle) |
| Pages historiques | 08, 09, 11–13, 17 | dashboard classique, revente/projets, carte/classement (anciens), logistique, vue Empire (canvas), rénovation-brevets-investisseurs (`ext`), rivaux/marchés publics/marge/enchères/média (`x2`), actifs en difficulté/commerce/studio (`x3`) | par domaine |
| **Casino** | 18, 19, 20 | 7 jeux, `x4`, Hold'em, succès | **oui** |
| **Laboratoire d'IA** | 21, 22 | `x5` : data centers, modèles, gammes, finance, vedettes, puces, B2B… | **oui** (3 accroches dans le noyau) |
| **Revenus / carrière** | 23 | `x6` : contrats, énergie, frais de vie, impôts | oui (surcharge `startJob`, `journal`, `pages.work`) |
| Biens d'exception | 24 | 8 domaines de luxe, enveloppe de `migrate` | oui |
| **Multijoueur** | 25 | salles d'amis (`mp`), `server/worker.js` | **oui** |
| **Centre de commande** | 26 | tableau de bord (galaxie, courbe, conseiller, palette Ctrl K) | oui |
| RH / Parcours | 27, 28 | responsable RH (`hrTick`), parcours de démarrage | oui |
| Vues d'ensemble | 29, 30 (×4) | Marchés, Immobilier+Entreprises, carte du monde, classement+rivalités | **oui** (une injection chacune) |
| Démarrage | 31 | `boot()` — **doit rester le dernier** | — |

CSS : `src/css/*.css` par domaine (thèmes = variables `--gold`, `--green`, `--panel`…). `src/html/` : début, corps, fermeture. `src/assets/` : photos immobilières (base64, chargées en dernier pour survivre à une troncature).

## Recettes (fichiers à toucher, rien d'autre)

- **Nouvelle page** : `function xPage(){ return heading(titre,aide)+… }` ; `pages.x=xPage;` ; `tabs.push(['x','Libellé','◈']);` ; entrée dans `HUBS` (`HUBS.splice(HUBS.length-1,0,[…])` pour un nouveau domaine, `.push` dans `HUBS[i][3]` sinon) ; icône dans `NAV_ICONS.hubId`.
- **Nouvelle action** : `Object.assign(actions,{ nom:(i,j)=>{ …; throw Error('message') } });` — le bouton : `button('Libellé','nom',i,j,désactivé,'primary')`. **Piège** : `dispatch` sauvegarde et re-rend après chaque action non listée dans sa liste `readOnly` (07-… ligne ≈323) ; une action purement visuelle doit soit s'y ajouter, soit appeler `render(true)` elle-même (c'est ce que font les modules récents, au prix d'une sauvegarde de plus).
- **Nouveau champ de sauvegarde** : dans l'`ensureXn` du module (assainissement par bornes), ou `validate()` + `fresh()` pour le noyau ; jamais de `JSON.parse` brut. Tester `validate(migrate(JSON.parse(JSON.stringify(s))))`.
- **Nouvel effet quotidien** : une fonction `monModuleDay()` appelée depuis `extrasDay6()` ou un nouveau `extrasDayN()` ajouté dans `step()` (04, bloc `s.t%DAY===0`). Pas de `rng()`.
- **Influencer le noyau** (accroches existantes) : `businessFinance` (facteur `aiSectorBoost`), `mediaBonus` (+`aiMediaBonus`), `worth()` (somme des `xNWorth()`), `computeESG` (enveloppe), `refreshLive` (rafraîchissements d'onglets), boucle des sociétés (`hrTick`).
- **Injecter un bloc dans une page existante** : une seule ligne `+monBloc()` dans la fonction de page (exemples : `mkOverview`, `estOverview`, `coOverview`, `rkOverview`, `rvOverview`, `gdCard`).
- **Nouveau test** : `tests/modules/nom.js` (copier `hrtest.js` ou `mktest.js`), l'ajouter à la liste de `tests/run-all.sh`.

## Pièges connus

- `handleChange` : 8 enveloppes empilées ; une nouvelle doit **toujours** finir par appeler l'ancienne (`_hcX(target)`), sinon elle coupe les autres modules.
- Le noyau (04) appelle `ensureX2…X6` et `extrasDay*` qui sont définis dans des fichiers **postérieurs** : renommer ou déplacer ces fonctions casse le démarrage.
- `validate()` rejette toute sauvegarde invalide (« Sauvegarde invalide ou incompatible ») : un contrôle trop strict ou mal typé **efface la partie des joueurs** au chargement — tester l'aller-retour.
- Les index de `s.businesses` / `s.estates` combinent type et copie (`type + catalogue.length × copie`) ; les migrations remappent aussi `debt.collateral`.
- Les `setInterval` des modules (`mp`, `gd`, `mk`, `wm`…) tournent même hors de leur onglet (ils sortent aussitôt) : rester léger.
- `localStorage` : `billionaire-global-*` (thème), `billionaire-multi-v1` (id + salle), `billionaire-dash-v1`, `billionaire-guide-v1` — non inclus dans la sauvegarde de partie.
