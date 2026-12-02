/* ===== Ambiance selon la richesse =====
   `body[data-tier]` (0 à 5) suit la fortune : Départ < 1 M€ · Millionnaire · Fortuné (≥ 100 M€) · Milliardaire · Magnat (≥ 10 Md€) · Empire (≥ 1 000 Md€).
   Le décor (halo du fond), les bannières de page (liseré, reflet) et les titres s'enrichissent par palier : css/99-ambiance-richesse.css.
   Purement visuel : rien n'est sauvegardé, aucun rng(), recalculé toutes les 1,5 s (jamais au rattrapage hors connexion). */
const WEALTH_TIERS=[[0,'Départ'],[1e6,'Millionnaire'],[1e8,'Fortuné'],[1e9,'Milliardaire'],[1e10,'Magnat'],[1e12,'Empire']];
function wealthTier(w){let t=0;for(let i=1;i<WEALTH_TIERS.length;i++)if(w>=WEALTH_TIERS[i][0])t=i;return t;}
function applyWealthTier(){
 const b=document.body;if(!b)return;
 if(typeof session==='undefined'||!session){delete b.dataset.tier;return;}
 if(offlineRunning)return;
 const w=worth(),t=wealthTier(Number.isFinite(w)?w:0);
 if(b.dataset.tier!==String(t))b.dataset.tier=String(t);
}
setInterval(()=>{try{applyWealthTier();}catch(e){}},1500);
