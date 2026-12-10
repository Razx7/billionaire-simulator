#!/usr/bin/env bash
# Lance les vérifications : « tests/run-all.sh » (rapide) ou « tests/run-all.sh --full » (ajoute les tests des modules, plus longs).
# Prérequis : node + le paquet « playwright » (npm i playwright) et un Chromium installé.
cd "$(dirname "$0")/.." || exit 1
F="$PWD/index.html"
fail=0
python3 build.py --check || { echo "→ lance d'abord : python3 build.py"; exit 1; }
echo "== vérifications rapides"; node tests/check.js "$F" || fail=1
run() { # nom, fichier, délai
  out=$(timeout "${3:-170}" node "$2" "$F" 2>&1); code=$?
  if [ $code -ne 0 ] || echo "$out" | grep -Eq 'ERR:|TypeError|ReferenceError|Unhandled|pageerrors \[[^]]|^errors: [^n]|errors \[[^]]'; then echo "ÉCHEC  $1"; echo "$out" | tail -5 | cut -c1-200; fail=1; else echo "OK     $1"; fi
}
echo "== suite historique"
for t in tabs navtest final ui pagestest pages2test feat feat2 feat3 e2e idb xss touch; do run "legacy/$t" "tests/legacy/$t.js"; done
if [ "$1" = "--full" ]; then
  echo "== tests des modules (casino, IA, RH, marchés…)"
  for t in ct ct3 ct4 chtest achtest aismoke ai65smoke ai65rules hrtest gdtest mktest ovtest wmtest rktest regtest pvtest titretest graphtest icotest sontest mobtest cartestest permistest secteurtest squelettetest momentstest richessetest dynastietest elantest badgetest achatstest gainstest dilemmetest directiontest trophestest trophees3dtest dynthemetest bouclevivetest mpempiretest worker-unit bxtest dutest jvtest eclattest vivanttest energietest tptest optest rachatstest mpcroisetest reinvesttest tutotest menuprestigetest btnlivetest sauvegardetest telephonetest immotest telboutiquetest prestigetest synergietest; do run "modules/$t" "tests/modules/$t.js" 300; done
  for t in ct2 ct5; do run "modules/$t (probabilités)" "tests/modules/$t.js" 900; done
  echo "== chasse aux bugs (robot, sauvegardes abîmées, longues parties, contrôle visuel)"
  for t in robot savefuzz longsim visuel; do run "modules/$t" "tests/modules/$t.js" 900; done
fi
[ $fail -eq 0 ] && echo "TOUT EST VERT" || echo "IL Y A DES ÉCHECS"
exit $fail
