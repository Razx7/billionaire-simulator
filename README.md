# Billionaire Simulator — Édition Empire

Jeu de gestion « idle » : carrière, sociétés, immobilier, Bourse, casino, laboratoire d'IA, multijoueur par salles d'amis.
Le jeu livré est **un seul fichier** : `index.html` (aucune dépendance, il fonctionne hors connexion).

Jouer en ligne : https://razx7.github.io/billionaire-simulator/

## Organisation du dépôt

```
index.html        Le jeu complet, GÉNÉRÉ par build.py (c'est lui que GitHub Pages sert)
build.py          Assemble src/ en index.html
src/
  html/           Début de page, corps, fermeture
  css/            Feuilles de style (une par domaine)
  js/             Code du jeu, par tranches numérotées (voir ci-dessous)
  assets/         Photos immobilières intégrées
server/worker.js  Mini-serveur des salles multijoueur (Cloudflare Workers + KV)
tests/            Vérifications automatiques
```

### Le code du jeu (`src/js/`)

Le code est en portée globale, sans modules : **l'ordre des fichiers compte** (il suit les numéros).
Chaque fichier correspond à une partie du jeu :

| Fichiers | Contenu |
|---|---|
| 00–04 | Base, audio, métiers, catalogues, état et assainissement des sauvegardes |
| 05–07 | Sauvegarde IndexedDB, rattrapage hors connexion, interface et actions |
| 08–17 | Tableau de bord classique, revente, logistique, vue Empire, rénovation, rivaux, navigation, pages |
| 18–20 | Casino, Casino Hold'em, succès du casino |
| 21–22 | Laboratoire d'IA (la suite de l'IA, gammes, finance, vedettes…, est dans le fichier 22) |
| 23–24 | Revenus et carrière, biens d'exception |
| 25 | Multijoueur (salles d'amis) |
| 26–30 | Centre de commande, responsable RH, parcours de démarrage, vues d'ensemble Marchés, Immobilier et Entreprises |
| 31 | Démarrage (`boot()`) |

## Modifier le jeu

1. Modifie les fichiers de `src/`.
2. Reconstruis le jeu : `python3 build.py`
3. Vérifie : `tests/run-all.sh`
4. Envoie `src/` **et** `index.html` ensemble (GitHub Pages sert `index.html`).

`python3 build.py --check` signale un `index.html` qui n'est plus à jour par rapport à `src/`.

## Tests

Prérequis : Node.js, le paquet `playwright` (`npm i playwright`) et un Chromium installé.

```
tests/run-all.sh          # rapide (environ 30 s) : vérifications automatiques + suite historique
tests/run-all.sh --full   # ajoute les tests des modules (casino, IA, RH…) et les gros tests de probabilités
node tests/check.js       # vérifications rapides seules
```

`tests/check.js` contrôle notamment : démarrage sans erreur, affichage de chaque page, validité d'une sauvegarde après simulation,
probabilités du casino, avantage maison du Casino Hold'em, et que la **simulation d'origine reste strictement identique**
(valeur de référence `10000000847133.46` en mode « legacy »).

## Règles à respecter

- Les tirages du casino utilisent `crypto.getRandomValues` ; les nouveaux modules n'utilisent jamais `rng()` de la simulation, pour ne pas la modifier.
- Toute donnée ajoutée à la sauvegarde doit être assainie au chargement (voir les fonctions `ensureX…`).
- Le jeu n'a le droit de se connecter qu'au serveur des salles (règle `connect-src` de la politique de sécurité en tête de page).

## Serveur des salles

`server/worker.js` se colle dans un Worker Cloudflare relié à un espace KV (variable `KV` ou `ROOMS`).
Il n'est **pas** mis à jour automatiquement quand ce dépôt change : après une modification, recopie le code dans Cloudflare puis clique sur « Deploy ».
