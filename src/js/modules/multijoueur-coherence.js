/* ===== Cohérence du multijoueur =====
   1. Fortune publiée = fortune nette affichée : worth() − dette de vie (frais de vie impayés, x6), comme le tableau de bord (liveValues).
      Utilisée aussi pour « Premier de la salle » et les encarts « Tu dépasses X » (mpNet). worth() lui-même ne change pas.
   2. Règlements avant publication : juste après chaque échange avec le serveur, duels et coentreprises sont rapprochés (duelTick, jvTick)
      et les cours de la bourse mis à jour (bxRefresh) ; si un duel ou une coentreprise a changé, la fortune est republiée aussitôt
      (sinon les amis la voyaient avec un cycle de retard).
   3. Pendant un duel (proposé ou en cours), impossible d'acheter ou de vendre des parts de l'adversaire à la Bourse des amis :
      la croissance du duel exclut déjà ces parts (duW), le blocage empêche d'encaisser par la vente la croissance de l'adversaire.
   Rien de sauvegardé ; neutre en x6Legacy (pas de dette de vie, duels et bourse inactifs). */
function mpNet(){return worth()-(typeof lifeArrears==='function'?lifeArrears():0);}
{const _st=mpStats;mpStats=function(){const o=_st.apply(this,arguments);o.worth=Math.round(mpNet());return o;};}
{const _sync=mpSync;mpSync=async function(post){
 await _sync.apply(this,arguments);
 if(x6Legacy||!mp.room||mp.err||!s||!s.v4)return;
 let ch=false;
 try{if(typeof duelTick==='function')ch=!!duelTick()||ch;}catch(e){}
 try{if(typeof jvTick==='function')ch=!!jvTick()||ch;}catch(e){}
 try{if(typeof bxRefresh==='function')bxRefresh();}catch(e){}
 if(ch){
  await _sync(true);
  if(typeof session!=='undefined'&&session&&!document.hidden&&['duels','jv','dashboard','bourse'].includes(tab))render(true);
 }
};}
/* blocage de la bourse pendant un duel contre le même ami */
const duAgainst=id=>typeof duList==='function'&&duList().some(x=>x.op===id&&(x.st===0||x.st===1));
for(const [name,who] of [['bxBuy',i=>bxView[i]&&bxView[i].id],['bxSell',i=>{ensureBx();return bxHeld[i];}]]){
 const orig=actions[name];if(typeof orig!=='function')continue;
 actions[name]=function(i,j){
  const id=who(i);
  if(!x6Legacy&&id&&duAgainst(id)){const p=bxPos()[id],nm=(p&&p.name)||(bxView[i]&&bxView[i].name)||'cet ami';throw Error('Duel en cours contre '+nm+' : impossible d’acheter ou de vendre ses parts avant la fin du duel.');}
  return orig.apply(this,arguments);
 };
}
