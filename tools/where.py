#!/usr/bin/env python3
"""Localise un symbole sans rien lire d'autre :  python3 tools/where.py NOM [NOM…]
Affiche : définition(s) de premier niveau, action éventuelle, pages/enveloppes liées, et les fichiers qui l'utilisent (avec le nombre d'occurrences)."""
import re, glob, os, sys, collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, js_files, css_files
files=[f for f,_ in js_files()]+[f for f,_ in css_files()]
for name in sys.argv[1:]:
    pat=re.compile(r'(?<![\w$.])'+re.escape(name)+r'(?![\w$])')
    print('==',name)
    uses=collections.Counter()
    for f in files:
        base=os.path.relpath(f,ROOT)
        for n,line in enumerate(open(f,encoding='utf8').read().split('\n'),1):
            if not pat.search(line) and not (f.endswith('.js') and re.search(r'(?:^ |,)\s*'+re.escape(name)+r'\s*:\s*(?:\(|[A-Za-z_$][\w$]*\s*=>|async|function)',line)): continue
            uses[base]+=1
            if re.match(r'^(async\s+)?function\s*\*?\s*'+re.escape(name)+r'\s*\(',line) or re.match(r'^(const|let|var)\s+'+re.escape(name)+r'\b',line):
                print('  définition  %s:%d  %s'%(base,n,line.strip()[:110]))
            elif re.match(r'^ ?'+re.escape(name)+r'\s*:',line) or re.search(r'(?:^ |,)\s*'+re.escape(name)+r'\s*:\s*(?:\(|[A-Za-z_$][\w$]*\s*=>|async|function)',line) and len(line)-len(line.lstrip())<=1:
                print('  action/clé  %s:%d  %s'%(base,n,line.strip()[:110]))
            elif re.match(r'^'+re.escape(name)+r'\s*=\s*function',line) or re.match(r'^(const|let)\s+_\w+\s*=\s*'+re.escape(name)+r'\s*;',line):
                print('  enveloppe   %s:%d  %s'%(base,n,line.strip()[:110]))
            elif re.search(r'pages\.[A-Za-z_]\w*\s*=\s*'+re.escape(name)+r'\b',line):
                print('  page        %s:%d  %s'%(base,n,line.strip()[:110]))
    print('  utilisé dans :',', '.join('%s×%d'%(k.replace('src/js/',''),v) for k,v in sorted(uses.items())) or '—')
