#!/usr/bin/env python3
"""Assemble les fichiers listés dans src/manifest.json en un seul index.html (le jeu reste un fichier unique).

Usage :
    python3 build.py            # écrit index.html
    python3 build.py --check    # vérifie que index.html est à jour ET que le manifeste est cohérent (code retour 1 sinon)

L'ordre est celui du MANIFESTE (src/manifest.json, section "parts"), pas l'ordre alphabétique.
Le code du jeu est en portée globale (pas de modules) : l'ordre compte. Pour ajouter un fichier : le créer puis
l'insérer dans le manifeste à l'endroit voulu (avant core/demarrage.js pour du code qui doit être chargé avant le démarrage).
"""
import json, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')

def manifest():
    with open(os.path.join(SRC, 'manifest.json'), encoding='utf8') as fh:
        return json.load(fh)['parts']

def problems(parts):
    out = []
    listed = set(parts)
    if len(listed) != len(parts): out.append('entrées en double dans le manifeste')
    for p in parts:
        if not os.path.isfile(os.path.join(SRC, p)): out.append('listé mais absent : ' + p)
    for base, _, files in os.walk(SRC):
        for f in files:
            rel = os.path.relpath(os.path.join(base, f), SRC).replace(os.sep, '/')
            if rel != 'manifest.json' and rel not in listed: out.append('présent mais non listé dans le manifeste : ' + rel)
    return out

def assemble(parts):
    out = []
    for p in parts:
        with open(os.path.join(SRC, p), encoding='utf8', newline='') as fh:
            out.append(fh.read())
    return ''.join(out)

if __name__ == '__main__':
    parts = manifest()
    pb = problems(parts)
    if pb:
        print('\n'.join(pb)); sys.exit(1)
    built = assemble(parts)
    target = os.path.join(ROOT, 'index.html')
    if '--check' in sys.argv:
        current = open(target, encoding='utf8', newline='').read() if os.path.exists(target) else ''
        if current != built:
            print('index.html n’est pas à jour : lance « python3 build.py »'); sys.exit(1)
        print('index.html est à jour (%d octets, %d fichiers).' % (len(built.encode('utf8')), len(parts)))
    else:
        with open(target, 'w', encoding='utf8', newline='') as fh: fh.write(built)
        print('index.html écrit : %d octets, %d fichiers.' % (len(built.encode('utf8')), len(parts)))
