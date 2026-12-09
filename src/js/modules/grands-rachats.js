/* ===== Grands rachats : des achats à la taille d'une fortune de 10 à 100 M€ et plus =====
   Constat (mesure du rythme) : entre 10 et 100 M€, le plus gros achat de société disponible pèse 0,4 à 1,9 % de la fortune (les sociétés de 9 à 65 M€
   attendent un permis de 29 h de jeu en Normal) ; un joueur qui ne fait que quelques achats par visite garde alors plus de 30 % de sa fortune en liquidités.
   Ici : dès ACQ_MIN de fortune, trois offres de rachat d'un groupe existant (pas de permis : le vendeur l'a déjà), à 8, 15 et 25 % de la fortune
   au moment de l'offre, renouvelées tous les ACQ_EVERY jours de jeu. Un groupe racheté verse un dividende net chaque jour de jeu
   (≈ ACQ_RATE du prix, ±20 % selon le jour, × marge du mode ; chaque rachat déjà détenu réduit de 4 % le taux du suivant) ; il compte pour
   ACQ_RESALE de son prix dans la fortune et se revend à ce prix. Au plus ACQ_MAX groupes.
   Tirages : hash32 (graine, période, rang) ; aucun rng(). État s.v4.acq {own:[{k,p,r,d,e}], offers:[{k,p,r}], next, earned} assaini sur place par ensureAcq.
   Neutre en x6Legacy (aucune offre, aucun revenu, 0 dans la fortune). Page `acq` (domaine Entreprises), lien dans la carte « Ton argent dort ». */
const ACQ_MIN=1e7, ACQ_EVERY=5, ACQ_RATE=.006, ACQ_RESALE=.9, ACQ_MAX=12, ACQ_PCT=[.08,.15,.25];
const ACQ_CAT=[ /* nom, activité */
 ['Hôtels Belvédère','chaîne hôtelière'],['Cliniques Hippocrate','réseau de cliniques'],['Brasseries du Nord','brasseur régional'],
 ['Laboratoires Orion','laboratoire pharmaceutique'],['Transalpine Logistique','transporteur international'],['Le Matin','groupe de presse'],
 ['Vignobles Castel','maison de vins'],['Fonderie Vauban','métallurgie'],['Studios Marceau','production audiovisuelle'],
 ['Quartz Logiciels','éditeur de logiciels'],['Compagnie Lenoir','armateur'],['Maison Sorel','enseigne de mode']];
function ensureAcq(){
 const v=s.v4.acq&&typeof s.v4.acq==='object'&&!Array.isArray(s.v4.acq)?s.v4.acq:(s.v4.acq={});
 const N=ACQ_CAT.length;
 const clean=(arr,max,own)=>{
  if(!Array.isArray(arr))return [];
  const out=[],seen=new Set(); /* assaini sur place (worth() rappelle ensureV4 au milieu des actions) */
  for(const x of arr){
   if(out.length>=max)break;
   if(!x||typeof x!=='object'||Array.isArray(x))continue;
   const k=x.k;if(!Number.isInteger(k)||k<0||k>=N||seen.has(k))continue;seen.add(k);
   const o={k,p:SAN.num(x.p,0,1e15,0),r:SAN.num(x.r,0,.02,0)};
   if(!(o.p>0))continue;
   if(own){o.d=SAN.int(x.d,0,1e9,0);o.e=SAN.num(x.e,0,1e18,0);}
   for(const key of Object.keys(x))if(!(key in o))delete x[key];
   out.push(Object.assign(x,o));
  }
  arr.length=0;arr.push(...out);return arr;
 };
 v.own=clean(v.own,ACQ_MAX,true);
 v.offers=clean(v.offers,ACQ_PCT.length,false);
 for(let j=v.offers.length-1;j>=0;j--)if(v.own.some(h=>h.k===v.offers[j].k))v.offers.splice(j,1);
 v.next=SAN.int(v.next,0,1e9,0);v.earned=SAN.num(v.earned,0,1e18,0);
}
const acqState=()=>{if(!s.v4)return null;if(!s.v4.acq||!Array.isArray(s.v4.acq.own)||!Array.isArray(s.v4.acq.offers))ensureAcq();return s.v4.acq;};
const acqSalt=()=>(s.v4&&s.v4.ext&&s.v4.ext.salt)||17;
const acqNice=x=>{if(!(x>0))return 0;const e=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/e)*e;};
const acqMargin=()=>{const m=modes();return m&&m.margin>0?m.margin:1;};
/* dividende estimé d'un jour de jeu (sans l'aléa du jour) */
const acqDaily=h=>h.p*h.r*acqMargin();
function acqWorth(){if(x6Legacy)return 0;const v=s.v4&&s.v4.acq;if(!v||!Array.isArray(v.own))return 0;let t=0;for(const h of v.own)t+=h.p*ACQ_RESALE;return t;}
function acqOffers(day,w){
 const v=acqState(),per=Math.floor(day/ACQ_EVERY),used=new Set(v.own.map(h=>h.k)),out=[];
 for(let j=0;j<ACQ_PCT.length;j++){
  let k=Math.floor(hash32(acqSalt()+700,per,j)*ACQ_CAT.length);
  for(let n=0;n<ACQ_CAT.length&&used.has(k);n++)k=(k+1)%ACQ_CAT.length;
  if(used.has(k))break;used.add(k);
  out.push({k,p:acqNice(w*ACQ_PCT[j]),r:ACQ_RATE*(.85+.3*hash32(acqSalt()+701,per,j))});
 }
 v.offers=out;v.next=day+ACQ_EVERY;
}
function acqDay(){
 if(x6Legacy||!s.v4)return;
 const v=acqState(),day=Math.floor(s.t/DAY);
 let t=0;
 v.own.forEach((h,i)=>{const d=Math.round(acqDaily(h)*(.8+.4*hash32(acqSalt()+702,day,h.k)));if(d>0){h.e+=d;t+=d;}});
 if(t>0){give(t);v.earned+=t;}
 if(day>=v.next){
  const w=worth();
  if(w>=ACQ_MIN&&v.own.length<ACQ_MAX)acqOffers(day,w);else{v.offers=[];v.next=day+1;}
 }
}
Object.assign(actions,{
 acqBuy:j=>{
  if(x6Legacy)throw Error('Les grands rachats sont désactivés dans ce mode de jeu.');
  const v=acqState(),o=v.offers[Number(j)];
  if(!o)throw Error('Cette offre n’est plus disponible.');
  if(v.own.length>=ACQ_MAX)throw Error('Tu détiens déjà '+ACQ_MAX+' groupes : revends-en un pour en racheter un autre.');
  requireCash(o.p);
  const r=o.r*Math.max(.5,1-.04*v.own.length);
  v.own.push({k:o.k,p:o.p,r,d:Math.floor(s.t/DAY),e:0});v.offers.splice(Number(j),1);
  log('Grand rachat',ACQ_CAT[o.k][0]+' racheté pour '+compact(o.p)+'.','good');
  if(typeof achatMoment==='function')achatMoment(ACQ_CAT[o.k][0],o.p,'Un groupe établi rejoint ton empire : il verse un dividende chaque jour.');
 },
 acqSell:i=>{
  const v=acqState(),h=v.own[Number(i)];
  if(!h)throw Error('Groupe introuvable.');
  const back=Math.floor(h.p*ACQ_RESALE);
  if(session&&!offlineRunning&&!confirmOp('Revendre '+ACQ_CAT[h.k][0]+' pour '+compact(back)+' ?'))return;
  v.own.splice(Number(i),1);give(back);journal('Revente',back,'Grand rachat : '+ACQ_CAT[h.k][0]);
  log('Grand rachat',ACQ_CAT[h.k][0]+' revendu pour '+compact(back)+'.','info');
 }
});
function acqPage(){
 const head=heading('Grands rachats','Rachète un groupe déjà établi, sans attendre de permis : une seule opération à la taille de ta fortune, qui verse un dividende chaque jour de jeu.');
 if(x6Legacy)return head+'<section class="card section"><p class="muted">Les grands rachats sont désactivés dans ce mode de jeu.</p></section>';
 const v=acqState(),w=worth(),day=Math.floor(s.t/DAY),daily=sum(v.own,acqDaily);
 let h=head+'<div class="tiles">'+tile('Groupes rachetés',v.own.length+' / '+ACQ_MAX)+tile('Valeur de revente',compact(acqWorth()))
  +tile('Dividende / seconde',compact(daily/DAY),daily?'good':'')+tile('Dividendes cumulés',compact(v.earned))+'</div>';
 h+='<section class="card section"><h2>Offres du moment</h2>';
 if(w<ACQ_MIN&&!v.offers.length)h+='<p class="muted">Les vendeurs de groupes établis ne parlent qu’aux fortunes de '+compact(ACQ_MIN)+' et plus (la tienne : '+compact(w)+').</p>';
 else if(v.own.length>=ACQ_MAX)h+='<p class="muted">Tu détiens le maximum de '+ACQ_MAX+' groupes : revends-en un pour recevoir de nouvelles offres.</p>';
 else if(!v.offers.length)h+='<p class="muted">Pas d’offre pour l’instant : de nouveaux vendeurs se présentent dans '+Math.max(1,v.next-day)+' jour(s).</p>';
 else h+='<div class="table"><table><thead><tr><th>Groupe</th><th>Prix</th><th>Dividende estimé / seconde</th><th>Rendement</th><th></th></tr></thead><tbody>'
  +v.offers.map((o,j)=>{const r=o.r*Math.max(.5,1-.04*v.own.length),d=o.p*r*acqMargin();
   return '<tr><td><strong>'+esc(ACQ_CAT[o.k][0])+'</strong><br><small class="muted">'+esc(ACQ_CAT[o.k][1])+'</small></td><td>'+compact(o.p)+'</td><td class="good">+'+compact(d/DAY)+'/s</td><td>'+percent(r*acqMargin())+' / jour</td><td>'
    +button('Racheter','acqBuy',j,0,o.p>s.cash,'primary')+'</td></tr>';}).join('')
  +'</tbody></table></div><p class="muted">Nouvelles offres dans '+Math.max(1,v.next-day)+' jour(s). Prix fixés à 8, 15 et 25 % de ta fortune le jour de l’offre ; frais de rachat de '+percent(1-ACQ_RESALE)+' (valeur de revente).</p>';
 h+='</section><section class="card section"><h2>Mes groupes</h2>';
 if(!v.own.length)h+='<p class="muted">Aucun groupe racheté pour l’instant.</p>';
 else h+='<div class="table"><table><thead><tr><th>Groupe</th><th>Prix payé</th><th>Dividende / seconde</th><th>Déjà versé</th><th></th></tr></thead><tbody>'
  +v.own.map((o,i)=>'<tr><td><strong>'+esc(ACQ_CAT[o.k][0])+'</strong><br><small class="muted">'+esc(ACQ_CAT[o.k][1])+'</small></td><td>'+compact(o.p)+'</td><td class="good">+'+compact(acqDaily(o)/DAY)+'/s</td><td>'+compact(o.e)+'</td><td>'
   +button('Revendre ('+compact(o.p*ACQ_RESALE)+')','acqSell',i)+'</td></tr>').join('')+'</tbody></table></div>';
 return h+'<p class="muted">Le dividende est versé chaque jour de jeu (affiché ici par seconde) et varie de ±20 % d’un jour à l’autre. Chaque groupe déjà détenu réduit de 4 % le rendement du suivant.</p></section>';
}
pages.acq=acqPage;tabs.push(['acq','Grands rachats','◆']);
{const hub=HUBS.find(h=>h[0]==='firms');if(hub){const at=hub[3].findIndex(t=>t[0]==='business');hub[3].splice(at<0?hub[3].length:at+1,0,['acq','Grands rachats']);}}
if(typeof TAB_ICON!=='undefined')TAB_ICON.acq='holding';
onEnsure(ensureAcq);onDay(acqDay);onWorth(acqWorth);
