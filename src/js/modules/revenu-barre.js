/* ===== Barre du haut : revenu moyen par seconde, TOUTES sources confondues =====
   Mesuré, pas additionné : tout argent gagné passe par give() ou ajoute à s.stats.earned (sociétés, loyers, digital, dividendes, carrière,
   contrats, énergie, brevets, médias, IA, grands rachats, coentreprises, bourse des amis, duels…). Les ventes d'actifs et retraits (transferIn) n'y comptent pas.
   Moyenne glissante sur ~60 secondes de jeu (les versements quotidiens arrivent par à-coups). Rien de sauvegardé, aucun rng(). */
const RB_WIN=60;
let rbSamples=[];
/* affiché par pvTop (pilotage-courbes.js) dans #balance-flow, à gauche du solde */
/* valeur unique pour la barre du haut ET le tableau de bord : revenu mesuré, sinon la perte des sociétés si négative */
function incomeRate(){let n=typeof offlineRunning!=='undefined'&&offlineRunning?0:rbRate();if(!n)n=Math.min(0,operating().net);return n;}
function rbRate(){
 const t=s.t,e=s.stats.earned,last=rbSamples[rbSamples.length-1];
 if(last&&(t<last[0]||t-last[0]>3600))rbSamples=[];            /* nouvelle partie, chargement ou rattrapage : on repart */
 if(!rbSamples.length||t>rbSamples[rbSamples.length-1][0])rbSamples.push([t,e]);
 while(rbSamples.length>2&&t-rbSamples[1][0]>=RB_WIN)rbSamples.shift();
 const a=rbSamples[0],b=rbSamples[rbSamples.length-1];
 return b[0]>a[0]?Math.max(0,(b[1]-a[1])/(b[0]-a[0])):0;
}
