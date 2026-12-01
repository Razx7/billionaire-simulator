boot();bootT=s.t;document.documentElement.dataset.ready='1';titleStart();
/* La copie IndexedDB est lue en arrière-plan : le jeu démarre tout de suite depuis localStorage. Si IndexedDB contient une sauvegarde
   plus récente (localStorage vidé ou saturé) et que le joueur n'a encore rien fait, on la recharge. Les sauvegardes sont suspendues
   tant que IndexedDB n'a pas répondu (2,5 s maximum) pour ne jamais écraser une copie plus récente. */
idbInit().then(reconcileIdb);
setTimeout(()=>{idbSettled=true;},2500);
