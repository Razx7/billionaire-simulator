"""Utilitaires communs aux outils : liste ordonnée des fichiers (ordre du manifeste = ordre de chargement)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
def parts():
    return json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf8'))['parts']
def js_files():
    """[(chemin absolu, nom court 'dossier/fichier.js')] dans l'ordre de chargement"""
    return [(os.path.join(SRC, p), p[3:]) for p in parts() if p.startswith('js/')]
def css_files():
    return [(os.path.join(SRC, p), p) for p in parts() if p.startswith('css/')]
