/* ===== Boutons à jour : un bouton grisé faute d'argent se réactive tout seul dès que l'argent arrive (et inversement) =====
   refreshLive (1×/s) ne met à jour que les nombres ; l'état « disabled » des boutons n'était recalculé qu'au prochain rendu
   (changement de page, clic). Ici, à chaque refreshLive, on régénère le HTML de la page (chaîne, sans toucher au DOM) et on
   compare la suite des boutons grisés à celle de la dernière vérification : si elle a changé, render(true) (fusion du DOM,
   la page ne saute pas). Aucun effet de jeu, rien de sauvegardé, aucun rng(). Coupé au rattrapage. Test btnlivetest.js. */
let btnSig=null,btnSigTab=null;
function btnSignature(html){
 let out='';const re=/<button\b[^>]*>/g;let m;
 while((m=re.exec(html)))out+=/\sdisabled[\s>=]/.test(m[0])?'1':'0';
 return out;
}
function btnCheck(){
 if(offlineRunning||!session||typeof pages[tab]!=='function')return false;
 let html='';try{html=pages[tab]();}catch(e){return false;}
 const sig=btnSignature(html),same=btnSigTab===tab;
 const changed=same&&btnSig!==null&&sig!==btnSig;
 btnSig=sig;btnSigTab=tab;
 if(changed){render(true);return true;}
 return false;
}
{const _rl=refreshLive;refreshLive=function(){const r=_rl.apply(this,arguments);try{btnCheck();}catch(e){}return r;};}
