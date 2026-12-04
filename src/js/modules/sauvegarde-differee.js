/* ===== Sauvegarde différée après un clic : l'écran d'abord, la sauvegarde juste après =====
   Après 100 jours de jeu, l'historique des marchés est plein et la sauvegarde encodée (encodeSave) coûte ~50 ms ; dispatch la faisait
   avant le rendu, à chaque clic. saveSoon() la lance après l'image suivante (ou 250 ms au plus, onglet caché) et regroupe les clics
   rapides en une seule sauvegarde. saveFlush() la force (fermeture de page, changement d'onglet du navigateur, avant toute autre save()).
   Rien ne change dans la partie : même contenu sauvegardé, même moment à quelques millisecondes près. Test sauvegardetest.js. */
let saveDue=0;
function saveFlush(){if(!saveDue)return false;saveDue=0;return save();}
function saveSoon(){
 if(saveDue)return;
 saveDue=1;
 const go=()=>{if(saveDue)saveFlush();};
 try{requestAnimationFrame(()=>setTimeout(go,0));}catch(e){}
 setTimeout(go,250);
}
/* toute sauvegarde immédiate (tick de 20 s, export, nouvelle partie…) absorbe celle en attente */
{const _save=save;save=function(){saveDue=0;return _save.apply(this,arguments);};}
window.addEventListener('pagehide',saveFlush,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveFlush();},{capture:true});
