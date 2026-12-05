#!/usr/bin/env python3
"""Hook PreToolUse (Bash) : refuse les commandes qui déverseraient des fichiers énormes dans le contexte.
Entrée : JSON de l'appel d'outil sur stdin. Sortie : code 2 + message sur stderr = commande refusée (Claude lit le message).
Ne bloque JAMAIS build.py, les tests, git add/commit/push, ni les lectures bornées (cut -c, head -c, grep -l/-c, wc...)."""
import sys, json, re
try:
    cmd = (json.load(sys.stdin).get('tool_input') or {}).get('command', '') or ''
except Exception:
    sys.exit(0)          # entrée illisible : ne jamais gêner
GROS = r'(index\.html|95-images-pilotage|96-bannieres|96-actualites-photos|photos-immobilier|20-polices-et-fermeture|carte-du-monde)'
LECTEUR = r'(^|[\s;&|(])(cat|tac|nl|less|more|bat|strings|xxd|od|head|tail|sed|awk|grep|egrep|rg|ag|ack|cut|python3?\s+-c)\b'
BORNE = r'(cut\s+-c|head\s+-c|\bwc\b|grep\s+(-\w*[lcq]\w*)\b|\s-[lcq]\s|--count|--files-with-matches)'
def stop(m):
    sys.stderr.write('BLOQUÉ (garde-fou d\'économie de jetons) : ' + m + '\n'
        'Alternatives : python3 tools/where.py NOM · python3 tools/show.py NOM · python3 tools/g.py MOT [-i] [-d chemin] · '
        'Read avec offset/limit sur src/js/… · ajoute | cut -c1-200 | head -40 si tu sais ce que tu fais.\n')
    sys.exit(2)
sans = re.sub(r'\s+', ' ', cmd)
if re.match(r'\s*git\s+(commit|tag|push|add)\b', sans): sys.exit(0)   # le texte d'un message ne doit pas déclencher de faux positif
EXEC = re.search(r'(^|[\s;&|(])(node\s|python3?\s+(build|tools/)|(\./)?tests/\S+\.sh|bash\s+tests/|git\s+(status|diff|add|ls-files|log|rm|check-ignore|checkout|restore))', sans)   # un test ou un outil reçoit index.html en argument : normal
# 1. lecture d'un fichier géant (index.html, CSS/HTML en base64, tracés de la carte)
if not EXEC and re.search(GROS, sans) and re.search(LECTEUR, sans) and not re.search(BORNE, sans):
    stop('lecture non bornée d\'un fichier généré ou en base64 (index.html, 95-images-pilotage.css, 96-*.css, photos-immobilier.html, 20-polices-et-fermeture.html, carte-du-monde.js).')
# 2. grep/rg récursif sur le dépôt entier ou sur les dossiers de données, sans coupe de ligne
if re.search(r'(^|[\s;&|(])(grep|egrep|rg|ag|ack)\b', sans) and not re.search(BORNE, sans):
    rec = re.search(r'\s(-\w*[rR]\w*|--recursive|-d\s+recurse)\b', sans) or re.search(r'(^|[\s;&|(])(rg|ag|ack)\b', sans)
    cible_large = re.search(r'\s(\.|\./|\.\.|/|src|src/|src/css/?|src/assets/?|src/html/?|\*|\./\*)(\s|$)', sans) or not re.search(r'\s[\w./-]+\.(js|css|md|html|json|py|sh)\b|\ssrc/js\S*|\sdocs\S*|\stests\S*|\stools\S*', sans)
    if rec and cible_large:
        stop('recherche récursive sans borne (un grep sur le dépôt ou sur src/css peut renvoyer 1,7 Mo).')
# 3. git diff sur index.html sans --stat : refusé même avec un chemin
if re.search(r'git\s+(diff|show)\b', sans) and 'index.html' in sans and not re.search(r'--(stat|name-only|name-status|shortstat|numstat)|\|\s*(wc|cut)', sans):
    stop('git diff/show de index.html (fichier généré, plusieurs Mo) : utilise --stat.')
# 3b. git diff / git show non bornés : index.html (généré) y figure et fait des Mo
if re.search(r'(^|[\s;&|(])git\s+(diff|show)\b', sans) and not re.search(r'--(stat|name-only|name-status|shortstat|numstat|quiet|exit-code)|\s--\s|:!|\s-q\b|\|\s*(wc|head\s+-c|cut)', sans) and 'HEAD:' not in sans:
    stop('git diff/show sans limite : index.html (généré, plusieurs Mo) serait inclus. Utilise --stat, --name-only, ou `git diff -- src tools docs CLAUDE.md`.')
sys.exit(0)
