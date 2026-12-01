#!/usr/bin/env python3
"""Étape B (une seule fois) : re-découpe src/js selon le contenu réel, crée src/manifest.json.
Garantit que l'assemblage reste IDENTIQUE octet pour octet à l'assemblage de l'ancien découpage."""
import os, re, json, glob, hashlib, shutil, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'src')
J='js/'
SPEC={
'00-prelude.js':[(1,'core/00-prelude.js')],
'01-audio.js':[(1,'core/audio.js'),(29,'data/societes.js')],
'02-metiers-donnees.js':[(1,'data/metiers-actifs-evenements.js'),(62,'core/emplacements-et-themes.js'),(87,'data/onglets-pays-regions.js'),(129,'data/catalogues-photos-recherche.js')],
'03-catalogues.js':[(1,'data/catalogues-revente-projets.js'),(29,'core/outils-formats.js'),(43,'core/aides-profil-et-modes.js')],
'04-etat-et-assainissement.js':[(1,'core/etat-v4-et-migration.js'),(89,'core/aides-economie.js'),(135,'core/simulation-evenements.js'),(247,'core/comptabilite-permis-codage.js'),(378,'core/etat-initial-et-valeurs.js'),(500,'core/objectifs-et-marches.js'),(566,'core/rivaux-exploitation-banque.js'),(735,'core/boucle-de-jeu.js'),(786,'core/operations-credit.js'),(837,'core/validation-sauvegarde.js')],
'05-sauvegarde-indexeddb.js':[(1,'core/sauvegarde-indexeddb.js')],
'06-rattrapage-hors-ligne.js':[(1,'core/rattrapage-et-chargement.js')],
'07-interface-et-actions.js':[(1,'ui/notifications.js'),(25,'ui/helpers-html.js'),(38,'pages/banque-et-actualites-anciennes.js'),(71,'ui/rendu-et-navigation.js'),(157,'ui/actions-de-base.js'),(320,'ui/dispatch-temps-demarrage.js'),(394,'ui/emplacements-et-operations.js'),(519,'ui/actions-etendues.js'),(775,'ui/helpers-formulaires.js'),(800,'pages/accueil-et-indicateurs.js')],
'08-tableau-de-bord-classique.js':[(1,'pages/tableau-de-bord-classique.js')],
'09-revente-et-projets.js':[(1,'pages/revente-et-projets.js'),(41,'pages/travail-v2-ancien.js'),(109,'pages/marches-et-immobilier.js'),(167,'pages/luxe-et-classement.js'),(190,'pages/objectifs-et-parametres.js'),(215,'data/carte-du-monde.js'),(220,'pages/monde-ancien.js'),(237,'pages/groupe-et-comptabilite.js')],
'10-chaine-logistique.js':[(1,'ui/logistique-actions-et-series.js'),(55,'ui/rafraichissement-et-saisies.js'),(120,'ui/helpers-calculs-affichage.js'),(165,'pages/societe-detail-et-alertes.js'),(191,'ui/registre-pages-et-actions.js')],
'11-vue-empire.js':[(1,'pages/vue-empire-canvas.js')],
'12-renovation-brevets-investisseurs.js':[(1,'modules/ext/etat.js'),(48,'core/hash32.js'),(53,'modules/ext/regles.js'),(123,'modules/ext/simulation-quotidienne.js'),(171,'modules/ext/actions.js'),(240,'modules/ext/pages.js'),(315,'modules/ext/rafraichissement.js'),(323,'ui/icones-navigation.js')],
'13-rivaux-marches-publics.js':[(1,'modules/x2/etat.js'),(60,'modules/x2/rivaux-actifs.js'),(149,'modules/x2/marches-publics.js'),(188,'modules/x2/decouvert-levier.js'),(209,'modules/x2/encheres-art.js'),(225,'modules/x2/studio-media.js'),(275,'modules/x2/actions.js'),(457,'modules/x2/pages.js')],
'14-navigation.js':[(1,'ui/navigation-domaines.js')],
'15-pages-rangees-1.js':[(1,'pages/societes-logistique-recherche.js')],
'16-pages-rangees-2.js':[(1,'pages/employes-catalogue-laboratoire-banque.js')],
'17-actifs-difficulte-commerce-studio.js':[(1,'modules/x3/etat.js'),(67,'modules/x3/actifs-en-difficulte.js'),(140,'modules/x3/commerce-international.js'),(198,'modules/x3/studio-de-production.js'),(239,'modules/x3/actions.js'),(327,'modules/x3/pages.js')],
'18-casino.js':[(1,'modules/casino/etat-et-donnees.js'),(75,'modules/casino/mises-et-paiements.js'),(116,'modules/casino/cartes-et-statistiques.js'),(261,'modules/casino/actions.js'),(448,'modules/casino/pages.js')],
'19-casino-holdem.js':[(1,'modules/casino/holdem.js')],
'20-casino-succes.js':[(1,'modules/casino/succes.js')],
'21-ia-laboratoire.js':[(1,'modules/ia/identite-et-logo.js'),(46,'modules/ia/rivaux-niveau-marche.js'),(61,'modules/ia/constantes-et-etat.js'),(132,'modules/ia/calcul-et-economie.js'),(222,'modules/ia/simulation-quotidienne.js'),(321,'modules/ia/actions-de-base.js')],
'22-ia-extensions-v65.js':[(1,'modules/ia/gammes-donnees-et-etat.js'),(46,'modules/ia/gammes-marche-b2b.js'),(104,'modules/ia/extensions-quotidien.js'),(206,'modules/ia/actions-extensions.js'),(377,'modules/ia/pages-base-cartes.js'),(529,'modules/ia/pages-base.js'),(629,'modules/ia/pages-extensions.js'),(744,'modules/ia/branchements.js')],
'23-revenus-carriere.js':[(1,'modules/revenus/etat.js'),(81,'modules/revenus/mecanique.js'),(209,'modules/revenus/contrats-et-enveloppes.js'),(237,'modules/revenus/actions.js'),(261,'modules/revenus/pages.js')],
'24-biens-d-exception.js':[(1,'modules/biens-d-exception.js')],
'25-multijoueur.js':[(1,'modules/multijoueur.js')],
'26-centre-de-commande.js':[(1,'modules/tableau-de-bord.js')],
'27-responsable-rh.js':[(1,'modules/responsable-rh.js')],
'28-parcours-de-demarrage.js':[(1,'modules/parcours-de-demarrage.js')],
'29-marches-vue-d-ensemble.js':[(1,'modules/vues/marches.js')],
'30-immobilier-entreprises.js':[(1,'modules/vues/immobilier-entreprises.js')],
'30-monde-carte-interactive.js':[(1,'modules/monde/carte.js')],
'30-monde-classement-rivalites.js':[(1,'modules/monde/classement-rivalites.js')],
'31-demarrage.js':[(1,'core/demarrage.js')],
}
old_files=sorted(glob.glob(os.path.join(SRC,'js','*.js')))
assert [os.path.basename(f) for f in old_files]==sorted(SPEC),'liste des fichiers différente'
def adjust(L,start):
    """remonte la coupure pour garder les commentaires collés au code qui suit"""
    k=start-1  # indice 0-based de la ligne de départ
    while k>0:
        prev=L[k-1].rstrip()
        if prev.startswith('//'): k-=1;continue
        if prev.endswith('*/'):
            j=k-1
            while j>=0 and '/*' not in L[j] and k-j<15: j-=1
            if j>=0 and '/*' in L[j] and L[j].lstrip().startswith('/*'): k=j;continue
        break
    return k
old_concat=''.join(open(f,encoding='utf8',newline='').read() for f in old_files)
newparts=[]  # (chemin, texte) dans l'ordre
for f in old_files:
    text=open(f,encoding='utf8',newline='').read(); L=text.splitlines(keepends=True)
    cuts=[adjust(L,s) if s>1 else 0 for s,_ in SPEC[os.path.basename(f)]]
    assert cuts==sorted(cuts) and len(set(cuts))==len(cuts),(f,cuts)
    for j,(s,path) in enumerate(SPEC[os.path.basename(f)]):
        e=cuts[j+1] if j+1<len(cuts) else len(L)
        newparts.append((path,''.join(L[cuts[j]:e])))
assert ''.join(t for _,t in newparts)==old_concat,'l\'assemblage diffère'
paths=[p for p,_ in newparts]; assert len(set(paths))==len(paths),'chemins en double'
print('OK : assemblage identique,',len(paths),'fichiers')
if '--write' not in sys.argv: sys.exit(0)
shutil.rmtree(os.path.join(SRC,'js'))
for p,t in newparts:
    full=os.path.join(SRC,'js',p); os.makedirs(os.path.dirname(full),exist_ok=True)
    open(full,'w',encoding='utf8',newline='').write(t)
# manifeste : html, css, js, html, assets, html (même ordre que l'ancien assemblage)
def rel(pattern): return sorted(os.path.relpath(x,SRC).replace(os.sep,'/') for x in glob.glob(os.path.join(SRC,pattern)))
manifest=rel('html/00-*.html')+rel('css/*.css')+rel('html/10-*.html')+['js/'+p for p in paths]+rel('html/20-*.html')+rel('assets/*.html')+rel('html/30-*.html')
json.dump({'parts':manifest},open(os.path.join(SRC,'manifest.json'),'w',encoding='utf8'),indent=1,ensure_ascii=False)
print('manifest.json écrit :',len(manifest),'entrées')
