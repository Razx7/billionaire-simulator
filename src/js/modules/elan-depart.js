/* ===== Élan de départ =====
   Bonus de chiffre d'affaires des sociétés qui s'estompe avec la fortune : maximal sous ELAN_LOW (1 000 €), nul à partir de ELAN_HIGH (10 M€),
   interpolé en échelle logarithmique entre les deux (continu, sans à-coup). But : atteindre 10 M€ en 2 à 3 h de jeu (mesure : tools/mesure-rythme.js).
   PERMIS : les délais de permis des sociétés jusqu'à 6,7 M€ de création sont multipliés par PERMIT_EARLY (les paliers supérieurs ne changent pas), sinon le délai
   de permis (jusqu'à 14 h) empêche d'atteindre 10 M€ en 2 à 3 h.
   La fortune est lue dans un cache mis à jour chaque jour (worth() appelle businessFinance : pas de lecture directe) ; le cache est lié à l'objet `s`
   (nouvelle partie / prestige : pas de bonus tant qu'il n'est pas recalculé, soit au plus 30 s). Désactivé en mode de test `x6Legacy`. Aucun rng(), rien de sauvegardé. */
let PERMIT_EARLY=.25, ELAN_MAX=1.5, ELAN_LOW=1e3, ELAN_HIGH=1e7;
let elanCache={ref:null,w:Infinity};
function elanBoost(){
 if(x6Legacy||elanCache.ref!==s)return 1;
 const w=elanCache.w;if(!(w<ELAN_HIGH))return 1;
 const f=clip((Math.log10(ELAN_HIGH)-Math.log10(Math.max(w,ELAN_LOW)))/(Math.log10(ELAN_HIGH)-Math.log10(ELAN_LOW)),0,1);
 return 1+ELAN_MAX*f;
}
function elanDay(){const w=worth();elanCache={ref:s,w:Number.isFinite(w)?w:Infinity};}
onDay(elanDay);

const permitEarly=limit=>(x6Legacy||limit>6700000)?1:PERMIT_EARLY;
