/* ===== Squelettes de chargement =====
   - `skeletonPage()` : page fantôme (titre, tuiles, blocs) ; le même balisage est posé en dur dans html/10-body.html pour le démarrage.
   - Graphique principal sans assez de points : classe `sk-empty` (courbe fantôme + « Les données arrivent… », css/99-squelettes.css).
   Aucun rng(), aucune donnée de sauvegarde. */
function skeletonPage(tiles=4,blocks=2){
 return '<div class="sk-page" aria-busy="true" aria-label="Chargement"><div class="sk sk-title"></div>'
  +'<div class="sk-tiles">'+Array.from({length:tiles},()=>'<div class="sk sk-block"></div>').join('')+'</div>'
  +Array.from({length:blocks},()=>'<div class="sk sk-block" style="height:150px"></div>').join('')+'</div>';
}
{const _plot=plot;plot=function(){
 _plot();
 try{
  const cv=byId('view')&&byId('view').querySelector('canvas'), c=cv&&cv.closest('.chart');   // le même canvas que `plot` : le premier de la page
  if(c){const d=seriesData();c.classList.toggle('sk-empty',(d.candles?d.candles.length:d.points.length)<2);}
 }catch(e){}
};}
