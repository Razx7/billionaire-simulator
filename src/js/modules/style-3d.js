/* ===== Direction artistique 3D commune (« maquette nocturne ») =====
   Un seul langage pour toutes les vues en volume : scène d'empire du tableau de bord (SVG, scene-empire.js), Vue Empire
   (canvas 2D, pages/vue-empire-canvas.js), centrales d'énergie (WebGL, energie/modeles-3d.js) et statuettes (trophees-3d.js).
   - Lumière principale en haut à gauche, légèrement de face : face du dessus la plus claire, face gauche éclairée, face droite dans l'ombre
     (mêmes rapports partout : ART3D.light) ; ombre portée douce vers le bas à droite (ART3D.shadow).
   - Socle de maquette : dessus vert sauge, tranche en terre (gauche éclairée, droite sombre), liseré clair.
   - Ciel bleu nuit profond (jour = heure bleue, crépuscule = touche chaude à l'horizon), eau bleu franc, arbres stylisés.
   - Couleurs des secteurs : ART3D.sect (Commerce, Services, Industrie, Technologie, Finance, Énergie, Transport, Santé).
   Chargé avant la Vue Empire (manifeste) : ne contient que des constantes et des fonctions pures. */
const ART3D={
 sect:['#e3a046','#3fb9a8','#8f9bb0','#5a9ef5','#a98cec','#e8c64a','#f07a5a','#5cc98a'],
 light:{top:1.1,left:.86,right:.6},
 shadow:'rgba(3,6,16,.34)',
 ground:{top:'#4a8a5c',top2:'#3b7350',line:'#6aa97a',left:'#4b3d30',right:'#30271e',edge:'#7dbb8c'},
 water:{top:'#2f7fd6',deep:'#1b4f97',foam:'#a9d6ff'},
 tree:{leaf:['#3f8f5a','#4fa266','#367c4e'],trunk:'#5b4636'},
 sky:{
  night:['#050914','#0b1430','#16244a'],
  dusk:['#0a1230','#2a2552','#7a4f6c'],
  day:['#0e1f45','#1d3a6e','#4a75a6']
 },
 glow:'#4da3ff'
};
const art3dRgb=hex=>{const n=parseInt(hex.slice(1),16);return [n>>16,n>>8&255,n&255];};
/* teinte d'une couleur multipliée par k (k < 1 assombrit, k > 1 éclaircit en restant dans la même teinte) */
function art3dShade(hex,k){
 const c=art3dRgb(hex).map(v=>Math.round(Math.max(0,Math.min(255,k<=1?v*k:v+(255-v)*(k-1)*.9))));
 return 'rgb('+c.join(',')+')';
}
/* même teinte au format #rrggbb (le rendu WebGL n'accepte que l'hexadécimal) */
const art3dHex=(hex,k)=>'#'+art3dShade(hex,k).slice(4,-1).split(',').map(v=>(+v).toString(16).padStart(2,'0')).join('');
