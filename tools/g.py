#!/usr/bin/env python3
"""Recherche économe : python3 tools/g.py MOTIF [-i] [-F] [-d CHEMIN] [-n 40] [-a]
Cherche (regex, ou texte brut avec -F) dans src/js, src/css et docs. Sans dépendance.
Exclut index.html, node_modules, tests, et tout fichier contenant une ligne > 3000 caractères
(base64, tracés, polices : voir EXCLUS) sauf avec -a. Lignes coupées à 160 caractères autour de la 1re occurrence ;
au plus 40 résultats (-n pour changer). Sortie : chemin:ligne: texte."""
import os, re, sys, argparse, signal
if hasattr(signal, 'SIGPIPE'): signal.signal(signal.SIGPIPE, signal.SIG_DFL)  # `| head` sans erreur
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAUT = ['src/js', 'src/css', 'docs']
EXCLUS = {'index.html'}                      # noms de fichiers toujours ignorés
SKIP_DIRS = {'.git', 'node_modules', '__pycache__', 'shots'}
EXT = {'.js', '.css', '.md', '.html', '.json'}
LIGNE_MAX = 3000                             # une ligne plus longue = fichier de données, ignoré
W = 160

def fichiers(bases):
    for b in bases:
        p = b if os.path.isabs(b) else os.path.join(ROOT, b)
        if os.path.isfile(p):
            yield p; continue
        for d, ds, fs in os.walk(p):
            ds[:] = sorted(x for x in ds if x not in SKIP_DIRS)
            for f in sorted(fs):
                if f in EXCLUS or os.path.splitext(f)[1] not in EXT: continue
                yield os.path.join(d, f)

def coupe(ligne, m):
    s = ligne.strip()
    if len(s) <= W: return s
    i = max(0, (m.start() - ligne.find(s[:1])) - W // 3) if m else 0
    return ('…' if i else '') + s[i:i + W - 1] + '…'

def main():
    a = argparse.ArgumentParser(add_help=True)
    a.add_argument('motif'); a.add_argument('-i', action='store_true', help='insensible à la casse')
    a.add_argument('-F', action='store_true', help='texte brut (pas de regex)')
    a.add_argument('-d', action='append', help='dossier ou fichier (répétable) ; défaut : src/js src/css docs')
    a.add_argument('-n', type=int, default=40, help='nombre max de résultats (défaut 40)')
    a.add_argument('-a', action='store_true', help='inclure aussi les fichiers de données (lignes > 3000 car.)')
    o = a.parse_args()
    fl = re.I if o.i else 0
    try: rx = re.compile(re.escape(o.motif) if o.F else o.motif, fl)
    except re.error: rx = re.compile(re.escape(o.motif), fl)
    n = 0; plus = 0; ignores = []
    for p in fichiers(o.d or DEFAUT):
        try: txt = open(p, encoding='utf8', errors='replace').read()
        except OSError: continue
        rel = os.path.relpath(p, ROOT)
        lignes = txt.split('\n')
        if not o.a and any(len(l) > LIGNE_MAX for l in lignes):
            ignores.append(rel); continue
        for k, l in enumerate(lignes, 1):
            m = rx.search(l)
            if not m: continue
            if n < o.n: print('%s:%d: %s' % (rel, k, coupe(l, m)))
            else: plus += 1
            n += 1
    if n == 0: print('Aucun résultat pour %r (fichiers de données ignorés : %d ; -a pour les inclure, -i pour la casse).' % (o.motif, len(ignores)))
    elif plus: print('… %d résultat(s) de plus : affine le motif, ajoute -d CHEMIN ou -n N.' % plus)
    if ignores and n: print('[ignorés car données : %s]' % ', '.join(os.path.basename(x) for x in ignores[:6]))

if __name__ == '__main__': main()
