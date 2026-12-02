/* ===== Dynastie (prestige) : échelle de seuils =====
   Le 1er prestige s'ouvre à 1 Md € ; chaque rang suivant demande ×10 (rang 6 : 100 000 Md €, sous LIMIT = 1e15). Progression volontairement lente : le jeu doit durer.
   Bonus par rang : +500 € de départ, +2,5 % de rémunération, −6,5 % de délai de permis, +4 % de chiffre d’affaires des sociétés
   (facteur `1+.04*s.prestige` dans businessFinance : exactement 1 au rang 0, la simulation d'origine est inchangée).
   Les parties déjà prestigiées gardent leur rang ; seul le seuil du rang suivant change.
   JALONS : entre deux rangs, 3 jalons de fortune (aux 1/4, 1/2 et 3/4 de l'échelle, soit need/10^¾, /10^½, /10^¼). Chacun donne +1,5 % de chiffre d'affaires
   des sociétés pour la partie en cours (facteur `dynJalonBoost()` dans businessFinance) ; la prestige remet les jalons à zéro (nouvel état `s.v4.dyn.marks`, assaini par ensureDyn).
   Désactivés en mode de test `x6Legacy` (simulation d'origine identique). Aucun rng(). */
const PRESTIGE_MAX=6, PRESTIGE_BASE=1e9, PRESTIGE_STEP=10;   /* validate() accepte toujours les rangs 0 à 12 des anciennes sauvegardes */
const prestigeNeed=(rank=s.prestige)=>PRESTIGE_BASE*PRESTIGE_STEP**Math.max(0,rank);
const JALON_N=3, JALON_BONUS=.015;
const dynJalon=(k,rank=s.prestige)=>prestigeNeed(rank)/Math.pow(10,(JALON_N+1-k)/4);   /* k = 1..3 */
const dynMarks=()=>x6Legacy?0:((s.v4&&s.v4.dyn&&s.v4.dyn.marks)|0);
const dynJalonBoost=()=>1+JALON_BONUS*dynMarks();
function ensureDyn(){
 const d=s.v4.dyn&&typeof s.v4.dyn==='object'?s.v4.dyn:(s.v4.dyn={});   /* sur place : worth() peut rappeler ensureV4 */
 d.marks=SAN.int(d.marks,0,JALON_N,0);
 if(typeof dynThemeSan==='function')dynThemeSan(d);   /* thèmes de dynastie (modules/dynastie-themes.js) */
}
function dynamieDay(){
 if(x6Legacy||s.prestige>=PRESTIGE_MAX||s.profile.mode==='sandbox')return;
 const w=worth(),d=s.v4.dyn;if(!d)return;   /* worth() d'abord : il peut rappeler ensureV4 */
 const before=d.marks;
 while(d.marks<JALON_N&&w>=dynJalon(d.marks+1))d.marks++;
 if(d.marks>before&&!offlineRunning)notice('Jalon de dynastie '+d.marks+' / '+JALON_N+' : '+compact(dynJalon(d.marks))+' atteints · +'+percent(JALON_BONUS*d.marks)+' de chiffre d’affaires pour cette partie.','good');
}
const prestigeReady=()=>s.profile.mode!=='sandbox'&&s.prestige<PRESTIGE_MAX&&worth()>=prestigeNeed();
function prestigeCard(){
 const r=s.prestige,max=r>=PRESTIGE_MAX,need=prestigeNeed(),w=worth(),pct=max?100:clip((Math.log10(Math.max(1,w))-Math.log10(need)+1)*100,0,100);   /* échelle logarithmique de need/10 à need */
 return '<section class="card section dyn-card"><h2>Dynastie</h2>'
  +'<p>Rang <strong>'+r+' / '+PRESTIGE_MAX+'</strong> · Record historique '+compact(s.legacyWorth)+'.</p>'
  +(max?'<p class="muted">Rang maximal atteint.</p>'
   :'<p>Prochain rang : fortune de <strong>'+compact(need)+'</strong> ('+(prestigeReady()?'atteinte':'actuelle : '+compact(w))+').</p>'
    +'<progress max="100" value="'+Math.round(pct)+'" aria-label="Progression vers le prochain prestige"></progress>')
  +(max?'':'<div class="dyn-jalons">'+Array.from({length:JALON_N},(_,k)=>'<span class="dyn-jalon'+(dynMarks()>k?' done':'')+'">'+(dynMarks()>k?'✓ ':'')+'Jalon '+(k+1)+' · '+compact(dynJalon(k+1))+'</span>').join('')+'</div><p class="muted">Chaque jalon : +'+percent(JALON_BONUS)+' de chiffre d’affaires jusqu’au prochain prestige (actuellement +'+percent(JALON_BONUS*dynMarks())+').</p>')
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
onEnsure(ensureDyn);
onDay(dynamieDay);
