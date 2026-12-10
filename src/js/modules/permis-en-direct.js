/* ===== Licences en direct =====
   Les textes « Licence commerciale dans … » et les boutons grisés par une licence étaient écrits au moment du rendu : ils restaient figés
   jusqu'à une action. Ici, chaque seconde de jeu : (1) les libellés `[data-permit]` se recalculent ; (2) dès qu'une licence arrive à échéance
   (`[data-unlock-at]` ≤ temps de jeu), la page est rafraîchie une fois pour dégriser le bouton. Rien ne bouge quand le jeu est en pause. */
function permitLive(){
 if(!session||s.paused||document.hidden)return;
 const v=byId('view');if(!v)return;
 v.querySelectorAll('[data-permit]').forEach(el=>{const t=permitLabel(Number(el.dataset.permit));if(el.textContent!==t)el.textContent=t;});
 for(const el of v.querySelectorAll('[data-unlock-at]'))if(s.t>=Number(el.dataset.unlockAt)){render(true);break;}
}
setInterval(permitLive,1000);
