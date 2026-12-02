/* ===== Tableaux de données → cartes =====
   Après chaque rendu, les tableaux « à actions » (≥ 4 colonnes et au moins un bouton ; sur téléphone : tous les tableaux ≥ 4 colonnes) : catalogue, employés, recherche,
   rivalités, production, commerce, groupe…) sont présentés en grille de cartes : première cellule = titre, autres = « libellé : valeur »,
   boutons = pied de carte. Le HTML des pages ne change pas (les tests et les modules continuent de voir un <table>).
   Les listes de cours, journaux, classements et tableaux de paiement du casino restent des tableaux (voir CARD_SKIP). */
const CARD_SKIP=['stock','crypto','accounts','rank','casino','roulette','blackjack','slots','baccarat','vpoker','craps','chold'];
const CARD_SECT={Commerce:'#e8a33d',Services:'#3fc1b0',Industrie:'#8b97ab',Technologie:'#5aa0ff',Finance:'#b48af2','Énergie':'#f1cf3a',Transport:'#ff7a59','Santé':'#58d38c'};
function cardifyTables(){
 if(!session||CARD_SKIP.includes(tab))return;
 const view=byId('view');if(!view)return;
 view.querySelectorAll('table').forEach(t=>{
  if(t.classList.contains('cards')||t.dataset.plain!==undefined)return;
  const heads=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());
  const mob=innerWidth<=700;   // sur téléphone, tout tableau de 4 colonnes ou plus devient cartes (plus de défilement latéral)
  if(heads.length<4||!(mob||t.querySelector('tbody button')))return;
  t.classList.add('cards');
  t.querySelectorAll('tbody tr').forEach(tr=>{
   const tds=[...tr.children].filter(c=>c.tagName==='TD');
   if(tds.length!==heads.length){tr.classList.add('c-wide');return;}
   tds.forEach((td,i)=>{
    if(i===0){td.classList.add('c-title');const sec=(td.querySelector('small,.muted')||{}).textContent;const col=sec&&CARD_SECT[sec.trim()];if(col)tr.style.setProperty('--cc',col);}
    else if(td.querySelector('button')&&!heads[i])td.classList.add('c-act');
    else td.dataset.label=heads[i]||'';
   });
  });
 });
}
{const _render=render;render=function(...a){const r=_render.apply(this,a);try{cardifyTables();}catch(e){}return r;};}
matchMedia('(max-width:700px)').addEventListener('change',()=>{if(session)render(true);});
