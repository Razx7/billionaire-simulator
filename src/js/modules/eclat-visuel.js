/* Éclat visuel (thème Empire, style dans css/99-eclat.css) : dégradés SVG partagés, injectés une seule fois hors de #view
   (render() ne les touche jamais) — #axAurora (saphir → améthyste → lagon : anneau de progression du tableau de bord)
   et #axGround (sol bleu nuit de la scène de l'empire). Aucun état sauvegardé, aucune boucle, aucun tirage. */
const AX_DEFS='<svg id="axDefs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>'
 +'<linearGradient id="axAurora" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d8cff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>'
 +'<linearGradient id="axGround" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2d63"/><stop offset=".6" stop-color="#121d47"/><stop offset="1" stop-color="#0c1434"/></linearGradient>'
 +'</defs></svg>';
function axDefs(){
 if(!document.body||document.getElementById('axDefs'))return;
 document.body.insertAdjacentHTML('afterbegin',AX_DEFS);
}
if(document.body)axDefs();else document.addEventListener('DOMContentLoaded',axDefs);
