#!/usr/bin/env python3
"""Cartographie du code de src/js : symboles de premier niveau, dépendances entre fichiers, doublons, code mort probable.
Usage : python3 tools/analyze.py            -> écrit docs/SYMBOLS.md et docs/FILES.md, affiche un résumé
Lecture seule sur le code du jeu : n'écrit que dans docs/."""
import re, glob, os, json, collections, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, js_files
files=[f for f,_ in js_files()]
SHORT=dict(js_files())
decl=re.compile(r'^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=|^(?:const|let|var)\s+\[?\{?\s*([A-Za-z_$][\w$,\s]*)\}?\]?\s*=')
syms=[]            # (nom, genre, fichier, ligne)
src={}
for f in files:
    name=SHORT[f]; text=open(f,encoding='utf8').read(); src[name]=text
    for n,line in enumerate(text.split('\n'),1):
        m=re.match(r'^(async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(',line)
        if m: syms.append((m.group(2),'fn',name,n));continue
        m=re.match(r'^(const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?:=|;|,|$)',line)
        if m: syms.append((m.group(2),m.group(1),name,n));continue
        m=re.match(r'^(const|let|var)\s+\[([^\]]+)\]\s*=',line)
        if m:
            for x in m.group(2).split(','):
                x=x.strip()
                if x: syms.append((x,m.group(1),name,n))
by=collections.defaultdict(list)
for s_ in syms: by[s_[0]].append(s_)
# doublons de déclaration
dups={k:v for k,v in by.items() if len(v)>1}
# usages : nombre d'occurrences du mot dans tout le code (hors commentaires de ligne simples non traités)
alltext='\n'.join(src.values())
def count(w): return len(re.findall(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))'+re.escape(w)+r'(?![\w$])',alltext))
dead=[(k,v[0]) for k,v in by.items() if len(v)==1 and count(k)<=1 and v[0][1]=='fn']
# dépendances de fichier à fichier (symbole défini dans A, utilisé dans B)
owner={k:v[0][2] for k,v in by.items() if len(k)>3}
dep=collections.defaultdict(lambda:collections.Counter())
for name,text in src.items():
    words=set(re.findall(r'[A-Za-z_$][\w$]*',text))
    for w in words:
        o=owner.get(w)
        if o and o!=name: dep[name][o]+=1
# enveloppes de fonctions (patron de surcharge)
wrap=[]
for name,text in src.items():
    for n,line in enumerate(text.split('\n'),1):
        m=re.match(r'^(?:const|let)\s+(_[\w$]+)\s*=\s*([A-Za-z_$][\w$]*)\s*;',line)
        if m: wrap.append((m.group(2),name,n))
        m=re.match(r'^([A-Za-z_$][\w$]*)\s*=\s*function\b',line)
        if m: wrap.append((m.group(1)+' (réaffectation)',name,n))
pagesreg=[]
for name,text in src.items():
    for m in re.finditer(r'pages\.([A-Za-z_]\w*)\s*=',text): pagesreg.append((m.group(1),name))
    for m in re.finditer(r'Object\.assign\(pages,\{([^}]*)\}',text): 
        for k in re.findall(r'([A-Za-z_]\w*)\s*:',m.group(1)): pagesreg.append((k,name))
pg=collections.defaultdict(list)
for k,f in pagesreg: pg[k].append(f)
os.makedirs(os.path.join(ROOT,'docs'),exist_ok=True)
# SYMBOLS.md
out=['# Index des symboles de premier niveau','','Généré par `python3 tools/analyze.py`. **Ne pas lire en entier** : chercher avec `grep -n "nom" docs/SYMBOLS.md`.','Format : `nom · genre · fichier:ligne`','']
for name in src:
    out.append('## '+name)
    for s_ in [x for x in syms if x[2]==name]: out.append('%s · %s · %s:%d'%(s_[0],s_[1],name,s_[3]))
    out.append('')
open(os.path.join(ROOT,'docs/SYMBOLS.md'),'w',encoding='utf8').write('\n'.join(out))
# FILES.md
rows=['# Fichiers de src/js (dans l\'ordre de chargement)','','| Fichier | Lignes | Ko | Fonctions | Constantes | Dépend surtout de |','|---|---:|---:|---:|---:|---|']
for name,text in src.items():
    fs=[x for x in syms if x[2]==name]
    deps=', '.join(k.replace('.js','')+'('+str(v)+')' for k,v in dep[name].most_common(3))
    rows.append('| %s | %d | %d | %d | %d | %s |'%(name,text.count('\n')+1,len(text.encode())//1024,sum(1 for x in fs if x[1]=='fn'),sum(1 for x in fs if x[1]!='fn'),deps))
open(os.path.join(ROOT,'docs/FILES.md'),'w',encoding='utf8').write('\n'.join(rows)+'\n')
# résumé
print('fichiers',len(src),'symboles',len(syms),'fonctions',sum(1 for x in syms if x[1]=='fn'))
print('\nDOUBLONS DE DÉCLARATION (%d) :'%len(dups))
for k,v in sorted(dups.items()): print(' ',k,' | '.join('%s:%d(%s)'%(x[2],x[3],x[1]) for x in v))
print('\nENVELOPPES / RÉAFFECTATIONS (%d) :'%len(wrap))
for w in wrap: print(' ',w)
print('\nPAGES ENREGISTRÉES PLUSIEURS FOIS :')
for k,v in sorted(pg.items()):
    if len(v)>1: print(' ',k,v)
print('\nFONCTIONS JAMAIS APPELÉES (probable code mort) (%d) :'%len(dead))
for k,v in sorted(dead): print(' ',k,'%s:%d'%(v[2],v[3]))

# ---- actions (Object.assign(actions,{...}) et const actions={...}) ----
acts=[]
for name,text in src.items():
    lines=text.split('\n');inb=False
    for n,line in enumerate(lines,1):
        if re.match(r'^(?:const|let)\s+actions\s*=\s*\{|^Object\.assign\(actions,\s*\{',line): inb=True
        elif inb and re.match(r'^\}\)?;?\s*$',line): inb=False
        if inb:
            for m in re.finditer(r'(?:^ |,)\s*([A-Za-z_$][\w$]*)\s*:\s*(?=\(|[A-Za-z_$][\w$]*\s*=>|async|function)',line):
                if len(line)-len(line.lstrip())<=1: acts.append((m.group(1),name,n))
        m=re.match(r'^actions\.([A-Za-z_$][\w$]*)\s*=',line)
        if m: acts.append((m.group(1),name,n))
ab=collections.defaultdict(list)
for a in acts: ab[a[0]].append(a)
adup={k:v for k,v in ab.items() if len(v)>1}
# ---- onglets et hubs ----
tabsreg=[]
for name,text in src.items():
    for m in re.finditer(r"\[\s*'([a-z0-9]+)'\s*,\s*'([^']+)'\s*,\s*'[^']*'\s*\]",text):
        pass
out=open(os.path.join(ROOT,'docs/SYMBOLS.md'),'a',encoding='utf8')
out.write('\n# Actions (boutons data-action)\n\nFormat : `action · fichier:ligne`\n\n')
for a in sorted(acts): out.write('%s · %s:%d\n'%a)
out.close()
print('\nACTIONS :',len(acts),'uniques',len(ab),'| définies plusieurs fois :',{k:[(x[1],x[2]) for x in v] for k,v in adup.items()})

# ---- docs/OVERRIDES.md : quelle définition est la VRAIE (la dernière chargée l'emporte) ----
ov=['# Surcharges : la dernière définition est celle qui s\'exécute','',
    'Le jeu est assemblé par couches : une action, une page ou une fonction peut être redéfinie plus tard dans l\'ordre de chargement.',
    '**Modifier la définition EFFECTIVE (la dernière), jamais la première.** Généré par `python3 tools/analyze.py`.','','## Actions définies plusieurs fois','']
for k,v in sorted(adup.items()):
        ov.append('- `%s` : effective **%s:%d** · masquée(s) : %s'%(k,v[-1][1],v[-1][2],', '.join('%s:%d'%(x[1],x[2]) for x in v[:-1])))
ov+=['','## Pages enregistrées plusieurs fois (pages.nom = …)','']
reg=collections.defaultdict(list)
for name,text in src.items():
    for n,line in enumerate(text.split('\n'),1):
        for m in re.finditer(r'pages\.([A-Za-z_]\w*)\s*=\s*([A-Za-z_$][\w$.()=>:]*)',line): reg[m.group(1)].append((name,n,m.group(2)))
        m=re.match(r'^Object\.assign\(pages,\{(.*)\}\);?$',line)
        if m:
            for k2,v2 in re.findall(r'([A-Za-z_]\w*):\s*([A-Za-z_$][\w$]*|\(\)=>[^,}]+)',m.group(1)): reg[k2].append((name,n,v2))
for k,v in sorted(reg.items()):
    if len(v)>1:
        ov.append('- page `%s` : effective **%s:%d → %s** · masquée(s) : %s'%(k,v[-1][0],v[-1][1],v[-1][2],', '.join('%s:%d → %s'%x for x in v[:-1])))
ov+=['','## Chaînes d\'enveloppes (une fonction réaffectée appelle l\'ancienne)','','Ordre d\'exécution : la **dernière** enveloppe est appelée en premier, puis elle délègue à la précédente.','']
chains=collections.defaultdict(list)
for w in wrap:
    nm=w[0].replace(' (réaffectation)','')
    if '(réaffectation)' in w[0]: chains[nm].append((w[1],w[2]))
for k,v in sorted(chains.items()): ov.append('- `%s` : %s'%(k,' → '.join('%s:%d'%x for x in v)))
# fonctions de page remplacées et probablement mortes
ov+=['','## Fonctions de page remplacées (vérifier avant de modifier : probablement non utilisées)','']
for k,v in sorted(reg.items()):
    for name,n,fn in v[:-1]:
        if re.match(r'^[A-Za-z_$][\w$]*$',fn) and count(fn)<=len([1 for x in v if x[2]==fn])+1:
            ov.append('- `%s` (page `%s`, définie ailleurs puis remplacée)'%(fn,k))
open(os.path.join(ROOT,'docs/OVERRIDES.md'),'w',encoding='utf8').write('\n'.join(ov)+'\n')
print('docs/OVERRIDES.md écrit')
json.dump({'deps':{k:dict(v) for k,v in dep.items()}},open('/tmp/deps.json','w'))
