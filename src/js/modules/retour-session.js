/* ===== Retour de session : « Pendant ton absence : +X € » =====
   À partir du journal « Retour dans la simulation » (rattrapage hors connexion). L'écran attend la fin de l'écran-titre
   et n'apparaît que pour une absence d'au moins 2 minutes simulées. Rien n'est sauvegardé, aucun rng(). */
let retourPending=null;
function retourDuree(n){return n<3600?Math.max(1,Math.round(n/60))+' min':(n/3600).toFixed(1).replace('.',',')+' h';}
{const _log=log;log=function(title,detail,tone){
 const r=_log.apply(this,arguments);
 try{if(title==='Retour dans la simulation'&&offlineReport&&offlineReport.elapsed>=120)retourPending={...offlineReport};}catch(e){}
 return r;
};}
setInterval(()=>{
 if(!retourPending||typeof moment!=='function'||byId('moment')||byId('dilemme'))return;
 const t=byId('title');if(t&&t.getBoundingClientRect().width>0&&getComputedStyle(t).display!=='none')return;
 const r=retourPending;
 if(moment({kind:'fortune',level:4,title:'Pendant ton absence',value:r.cash,text:'En '+retourDuree(r.elapsed)+', ta fortune a varié de '+r.net+'.'}))retourPending=null;
},1500);
