/* Éclat visuel (tous les thèmes, style dans css/99-eclat.css ; couleurs des dégradés = variables --ax-* du thème) : dégradés SVG partagés, injectés une seule fois hors de #view
   (render() ne les touche jamais) — #axAurora (--ax-c1 → --ax-c2 → --ax-c3 : anneau de progression du tableau de bord)
   et #axGround (sol de la scène de l'empire). Aucun état sauvegardé, aucune boucle, aucun tirage. */
const AX_DEFS='<svg id="axDefs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>'
 +'<linearGradient id="axAurora" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ax-c1)"/><stop offset=".55" style="stop-color:var(--ax-c2)"/><stop offset="1" style="stop-color:var(--ax-c3)"/></linearGradient>'
 +'<linearGradient id="axGround" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ax-g1)"/><stop offset=".6" style="stop-color:var(--ax-g2)"/><stop offset="1" style="stop-color:var(--ax-g3)"/></linearGradient>'
 +'</defs></svg>';
function axDefs(){
 if(!document.body||document.getElementById('axDefs'))return;
 document.body.insertAdjacentHTML('afterbegin',AX_DEFS);
}
if(document.body)axDefs();else document.addEventListener('DOMContentLoaded',axDefs);
