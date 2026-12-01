#!/usr/bin/env python3
"""Assemble les fichiers de src/ en un seul index.html (le jeu reste un fichier unique).

Usage :
    python3 build.py            # écrit index.html
    python3 build.py --check    # vérifie que index.html est à jour (code retour 1 sinon)

L'ordre est celui des noms de fichiers : html/00, css/*, html/10, js/*, html/20, assets/*, html/30.
Le code du jeu est en portée globale (pas de modules) : l'ordre des fichiers js/ compte.
"""
import glob, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
ORDER = ['html/00-*.html', 'css/*.css', 'html/10-*.html', 'js/*.js', 'html/20-*.html', 'assets/*.html', 'html/30-*.html']

def assemble():
    out = []
    for pattern in ORDER:
        files = sorted(glob.glob(os.path.join(SRC, pattern)))
        if not files:
            raise SystemExit('Aucun fichier pour ' + pattern)
        for f in files:
            with open(f, encoding='utf8', newline='') as fh:
                out.append(fh.read())
    return ''.join(out)

if __name__ == '__main__':
    built = assemble()
    target = os.path.join(ROOT, 'index.html')
    if '--check' in sys.argv:
        current = open(target, encoding='utf8', newline='').read() if os.path.exists(target) else ''
        if current != built:
            print('index.html n’est pas à jour : lance « python3 build.py »')
            sys.exit(1)
        print('index.html est à jour (%d octets).' % len(built.encode('utf8')))
    else:
        with open(target, 'w', encoding='utf8', newline='') as fh:
            fh.write(built)
        print('index.html écrit : %d octets.' % len(built.encode('utf8')))
