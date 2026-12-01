#!/usr/bin/env python3
"""Affiche le code d'un symbole de premier niveau (fonction ou constante) sans ouvrir le fichier entier :
    python3 tools/show.py NOM [--max 120]      (si plusieurs définitions, affiche la DERNIÈRE chargée = effective)
    python3 tools/show.py NOM --all            (toutes les définitions)
Heuristique : s'arrête quand les accolades/parenthèses se referment. Vérifier avec tools/where.py en cas de doute."""
import re, glob, os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args=[a for a in sys.argv[1:] if not a.startswith('--')]
mx=120
if '--max' in sys.argv: mx=int(sys.argv[sys.argv.index('--max')+1]); args=[a for a in args if a!=str(mx)]
if not args: sys.exit(__doc__)
name=args[0]; found=[]
for f in sorted(glob.glob(os.path.join(ROOT,'src/js/*.js'))):
    L=open(f,encoding='utf8').read().split('\n')
    for n,line in enumerate(L):
        if re.match(r'^(async\s+)?function\s*\*?\s*'+re.escape(name)+r'\s*\(',line) or re.match(r'^(const|let|var)\s+'+re.escape(name)+r'\b\s*[=;]',line):
            found.append((f,n,L))
if not found: sys.exit('introuvable : '+name)
for f,n,L in (found if '--all' in sys.argv else found[-1:]):
    depth=0;started=False;out=[]
    for k in range(n,min(len(L),n+mx)):
        line=L[k];out.append('%5d  %s'%(k+1,line))
        stripped=re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|`(?:\\.|[^`\\])*`",'',line)
        depth+=stripped.count('{')+stripped.count('(')+stripped.count('[')-stripped.count('}')-stripped.count(')')-stripped.count(']')
        if depth>0:started=True
        if started and depth<=0: break
        if not started and (line.rstrip().endswith(';')): break
    print('// %s:%d'%(os.path.relpath(f,ROOT),n+1));print('\n'.join(out))
