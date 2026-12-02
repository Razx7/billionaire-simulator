/* ===== Dynastie (prestige) : échelle de seuils =====
   Le 1er prestige s'ouvre à 1 Md € ; chaque rang suivant demande ×10 (rang 6 : 100 000 Md €, sous LIMIT = 1e15). Progression volontairement lente : le jeu doit durer.
   Bonus par rang : +500 € de départ, +2,5 % de rémunération, −6,5 % de délai de permis, +4 % de chiffre d’affaires des sociétés
   (facteur `1+.04*s.prestige` dans businessFinance : exactement 1 au rang 0, la simulation d'origine est inchangée).
   Les parties déjà prestigiées gardent leur rang ; seul le seuil du rang suivant change. Aucune donnée ajoutée à la sauvegarde. */
const PRESTIGE_MAX=6, PRESTIGE_BASE=1e9, PRESTIGE_STEP=10;   /* validate() accepte toujours les rangs 0 à 12 des anciennes sauvegardes */
const prestigeNeed=(rank=s.prestige)=>PRESTIGE_BASE*PRESTIGE_STEP**Math.max(0,rank);
const prestigeReady=()=>s.profile.mode!=='sandbox'&&s.prestige<PRESTIGE_MAX&&worth()>=prestigeNeed();
function prestigeCard(){
 const r=s.prestige,max=r>=PRESTIGE_MAX,need=prestigeNeed(),w=worth(),pct=max?100:clip(Math.log10(Math.max(1,w))/Math.log10(need)*100,0,100);
 return '<section class="card section dyn-card"><h2>Dynastie</h2>'
  +'<p>Rang <strong>'+r+' / '+PRESTIGE_MAX+'</strong> · Record historique '+compact(s.legacyWorth)+'.</p>'
  +(max?'<p class="muted">Rang maximal atteint.</p>'
   :'<p>Prochain rang : fortune de <strong>'+compact(need)+'</strong> ('+(prestigeReady()?'atteinte':'actuelle : '+compact(w))+').</p>'
    +'<progress max="100" value="'+Math.round(pct)+'" aria-label="Progression vers le prochain prestige"></progress>')
  +'<p class="muted">Chaque nouveau rang : +500 € de départ, +2,5 % de rémunération, +4 % de chiffre d’affaires des sociétés, −6,5 % de délai de permis. Les actifs et contrats sont abandonnés.</p>'
  +(s.profile.mode==='sandbox'?'<p class="muted">Indisponible en mode bac à sable.</p>':'')
  +button('Recommencer avec prestige','prestige',0,0,!prestigeReady())+'</section>';
}
/* rappel (une fois par session et par rang) quand le seuil est atteint */
let dynNotified=-1;
onDay(()=>{
 if(offlineRunning||!prestigeReady()||dynNotified===s.prestige)return;
 dynNotified=s.prestige;
 notice('Prestige disponible : ta fortune atteint '+compact(prestigeNeed())+' (Paramètres › Dynastie).','good');
});
