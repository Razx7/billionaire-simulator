/* === STACKED TOAST NOTIFICATIONS === */
function notice(message, tone='info'){
 const stack = byId('toast-stack');
 if (!stack) return;
 if (tone === 'bad') sfx.play('alert');
 else if (tone === 'good') sfx.play('cash');
 const key = tone + '|' + message;
 const dup = [...stack.children].find(el => el.dataset.k === key);
 if (dup) {
  dup.dataset.n = String((+dup.dataset.n || 1) + 1);
  dup.querySelector('span').textContent = message + ' (×' + dup.dataset.n + ')';
  clearTimeout(dup._t); dup._t = setTimeout(() => dup.remove(), 5200);
  return;
 }
 const toast = document.createElement('div');
 toast.dataset.k = key;
 toast.className = 'toast ' + tone;
 toast.innerHTML = '<span>' + esc(message) + '</span><button aria-label="Fermer">✕</button>';
 toast.querySelector('button').onclick = () => toast.remove();
 stack.appendChild(toast);
 while (stack.children.length > 3) stack.firstChild.remove();
 toast._t = setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5200);
}

const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let button=(label,action,i=0,j=0,disabled=false,cls='')=>
 '<button class="'+cls+'" data-action="'+action+'" data-i="'+i+'" data-j="'+j+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const heading=(title,description)=>'<div class="heading"><h1>'+title+'</h1><p class="muted">'+description+'</p></div>';
const metrics=items=>'<div class="detail">'+items.map(([k,v])=>'<span>'+k+'</span><span>'+v+'</span>').join('')+'</div>';
const tile=(k,v,cls='')=>'<div class="card"><small>'+k+'</small><strong class="metric '+cls+'">'+v+'</strong></div>';
const cards=items=>'<div class="grid">'+items.join('')+'</div>';
const chart=()=>'<div class="chart"><canvas tabindex="0" aria-label="Graphique interactif. Utilisez les flèches gauche et droite pour explorer les valeurs."></canvas><span class="hint" hidden></span></div>';
const jobDuration=()=>s.job?.duration??duration(s.job.i);
const jobStatus=()=>s.job?'<div class="card section"><strong>'+jobs[s.job.i].name+'</strong> · '+(s.job.end-s.t)+' s restantes<progress max="'+jobDuration()+'" value="'+(jobDuration()-(s.job.end-s.t))+'"></progress></div>':'';
const nextGoal=()=>goals.findIndex((g,i)=>!s.claimed.includes(i));
const renoCost=(p,i)=>round(properties[i][1]*(.12+p.level*.064));

function bank(){
 ensureV4();
 const limit=loanLimit(), rate=s.credit>=650?.004:.0065;
 return heading('Banque & Livrets','Un jour bancaire dure 30 secondes de simulation. Gère tes livrets réglementés, ton épargne et tes investissements programmés.')
 +'<div class="tiles">'+tile('Compte courant',compact(s.cash))+tile('Livret Réglementé',compact(s.v4.livretA)+' / 22 950 €')+tile('Épargne libre',compact(s.saving))+tile('Dette totale',compact(totalDebt()))+tile('Score de solvabilité',s.credit+' / 900')+'</div>'
 +'<div class="grid section">'
 +'<section class="card"><h2>Livret Réglementé (Taux garanti)</h2><p class="muted">Épargne sécurisée avec intérêts garantis de 0,045 % par jour bancaire (plafond 22 950 €).</p><label>Montant en € <input id="livretAmount" type="number" min="1" step="1" value="100"></label>'
 +'<div class="actions">'+button('Déposer sur Livret','livretDeposit',0,0,s.v4.livretA>=22950,'primary')+button('Retirer du Livret','livretWithdraw',0,0,s.v4.livretA<=0)+'</div></section>'
 +'<section class="card"><h2>Épargne libre</h2><p class="muted">Sans plafond, intérêt jusqu’à 0,024 % par jour bancaire.</p><label>Montant en € <input id="bankAmount" type="number" min="0.01" step="0.01" value="100"></label>'
 +'<div class="actions">'+button('Déposer','deposit',0,0,false,'primary')+button('Retirer','withdraw')+'</div></section>'
 +'<section class="card"><h2>Investissement Programmé (DCA ETF)</h2><p class="muted">Acheter automatiquement des parts d’ETF chaque jour bancaire pour capitaliser sur le long terme.</p>'
 +'<div class="form-row">'+select('Support ETF','dcaAsset',[[listedCount,'Indice Global 104 (GLBX)'],[listedCount+1,'ETF Technologie (TCHX)'],[listedCount+2,'ETF Industrie (INDX)']],s.v4.dca.asset)
 +'<label>Budget / jour (€) <input id="dcaAmount" type="number" min="20" max="100000" step="10" value="'+s.v4.dca.amount+'"></label></div>'
 +'<div class="actions">'+button(s.v4.dca.active?'Désactiver le DCA':'Activer le DCA automatique','toggleDCA',0,0,false,s.v4.dca.active?'':'primary')+'</div></section>'
 +'<section class="card"><h2>Prêt professionnel</h2><p class="muted">Disponible à partir de 555 points de solvabilité et 100 € de capacité.</p>'
 +metrics([['Capacité actuelle',compact(limit)],['Intérêt journalier',percent(rate)],['Durée prévue','18 jours']])+'<div class="section"><label>Montant en € <input id="loanAmount" type="number" value="'+Math.max(100,Math.min(1000,limit))+'" min="100" step="1"></label></div>'
 +'<div class="actions">'+button('Contracter le prêt','loan',0,0,s.credit<555||limit<100||s.debt.length>=12,'primary')+'</div></section></div>'
 +'<h2 class="section">Échéances</h2>'+(s.debt.length||s.taxDue?cards([
  ...s.debt.map((d,i)=>'<article class="card"><h3>'+(d.collateral<0?'Prêt professionnel':properties[d.collateral][0]+' · Crédit immobilier')+'</h3>'
   +metrics([['Capital restant',compact(d.balance)],['Prochain prélèvement',compact(loanPayment(d))],['Échéance',Math.max(0,d.due-s.t)+' s'],['Retards consécutifs',d.missed+' / 4']])
   +'<div class="actions">'+button('Rembourser le solde','repay',i,0,s.cash<d.balance)+'</div></article>'),
  ...(s.taxDue?['<article class="card"><h3>Frais d’exploitation impayés</h3><p>'+compact(s.taxDue)+'</p>'+button('Régulariser','arrears',0,0,s.cash<=0)+'</article>']:[])
 ]):'<p class="muted">Aucune dette en cours.</p>');
}

function news(){
 const ev=activeEvent(), disrupt=activeDisruption();
 return heading('Actualités','Suis les événements macroéconomiques, les incidents logistiques et la conjoncture.')
 +'<div class="card"><h2>'+macro()[0]+'</h2><p class="muted">Prochaine phase dans '+(420-s.t%420)+' s. Prochain événement dans '+(270-s.t%270)+' s.</p>'
 +(ev?'<p class="gold">'+ev[0]+' · '+(s.eventUntil-s.t)+' s restantes</p><p>'+ev[1]+'</p>':'<p>Aucun événement macroéconomique temporaire en cours.</p>')
 +(disrupt?'<p class="bad section">Incident logistique actif : '+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes)</p>':'')+'</div>'
 +'<div class="card section"><h2>Journal économique</h2>'+[...s.log].reverse().map(([t,title,body])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+' · '+t+' s</small><h3>'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join('')+'</div>';
}
const pages={bank,news};
let chartCursor=null, chartHover=false, lastTick=Date.now();
let plot;

function renderDock(){}  /* la barre d'actions rapides a été supprimée : missions dans Revenus > Travail, développement dans Entreprises > Mes sociétés, alertes dans la pastille du menu */

function header(){
 ensureV4();
 document.body.dataset.theme=s.theme||'original';
 byId('cycle').textContent=macro()[0];
 const esgBadge=byId('esg-badge');
 if(esgBadge){
  esgBadge.textContent='ESG '+s.v4.esg+'/100';
  esgBadge.className='pill '+(s.v4.esg>=65?'good':s.v4.esg<35?'bad':'cyan');
 }
 byId('clock').textContent='Jour '+day()+' · '+(s.t%DAY)+' / 30 s';
 updateCounter(byId('balance'),s.cash);
 byId('balance').title=money(s.cash);
 byId('pause').disabled=!session;
 byId('pause').innerHTML=(s.paused?ICON_PLAY:ICON_PAUSE)+(s.paused?'Reprendre':'Pause');
 renderDock();
}
/* Met à jour #view en place au lieu de le reconstruire : les éléments inchangés restent (focus, scroll interne, <details> ouverts,
   canvas). Les champs de formulaire non focalisés sont remplacés comme avant, render() restaure ensuite leurs valeurs. */
let renderedTab=null;
function syncAttrs(o,w){
 for(const a of [...o.attributes])if(!w.hasAttribute(a.name)&&!(o.tagName==='DETAILS'&&a.name==='open'))o.removeAttribute(a.name);
 for(const a of [...w.attributes]){
  if(o.tagName==='DETAILS'&&a.name==='open')continue;
  if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value);
 }
}
function morphChildren(oldP,newP){
 const olds=[...oldP.childNodes],news=[...newP.childNodes],n=Math.max(olds.length,news.length);
 for(let i=0;i<n;i++){
  const o=olds[i],w=news[i];
  if(!w){oldP.removeChild(o);continue;}
  if(!o){oldP.appendChild(w);continue;}
  if(o.nodeType!==w.nodeType||(o.nodeType===1&&(o.tagName!==w.tagName||o.id!==w.id))){oldP.replaceChild(w,o);continue;}
  if(o.nodeType!==1){if(o.nodeValue!==w.nodeValue)o.nodeValue=w.nodeValue;continue;}
  const tag=o.tagName;
  if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA'){
   if(o===document.activeElement)syncAttrs(o,w);
   else oldP.replaceChild(w,o);
   continue;
  }
  if(tag==='CANVAS'){
   for(const name of ['aria-label','class','tabindex'])if(w.hasAttribute(name)&&o.getAttribute(name)!==w.getAttribute(name))o.setAttribute(name,w.getAttribute(name));
   continue;
  }
  syncAttrs(o,w);morphChildren(o,w);
 }
}
function morphInto(host,html){
 const tpl=document.createElement('template');tpl.innerHTML=html;
 morphChildren(host,tpl.content);
}
function render(preserve=false){
 renderedJob=s.job?.end??null;
 header();
 const inputIds=['tradeQty','tradeTarget','bankAmount','livretAmount','dcaAmount','loanAmount','firmCountry','estateCountry','officeName','officePrice','officeCountry','officeExport','supplier','officeAmount','employeeOp','termAmount','rateMode','coinName','marginAsset','marginSide','marginAmount','marginLev','tenderCo0','tenderCo1','tenderCo2','bid0','bid1','bid2','tradeAmount','studioType','studioTier','aiQty','aiDataQty','aiCodeIn','mpName','mpRoom'];
 const values=preserve?Object.fromEntries(inputIds.filter(id=>byId(id)).map(id=>[id,byId(id).value])):{};
 const previous=document.activeElement;
 const action=preserve&&previous?.dataset.action?{...previous.dataset}:null;
 {const html=hubNav()+pages[tab]();if(preserve&&renderedTab===tab)morphInto(byId('view'),html);else byId('view').innerHTML=html;renderedTab=tab;}
 document.body.classList.toggle('compact-ui',s.compactUI);
 document.body.classList.toggle('start-screen',tab==='home'&&!session);
 for(const [id,value] of Object.entries(values))if(byId(id)&&(!['firmCountry','estateCountry'].includes(id)||Number(value)===selectedCountry))byId(id).value=value;
 if(action){
  const candidate=[...byId('view').querySelectorAll('[data-action]')].find(b=>b.dataset.action===action.action&&b.dataset.i===action.i&&b.dataset.j===action.j);
  if(candidate&&!candidate.disabled)candidate.focus({preventScroll:true});
 }
 plot();
}
function navigate(index){
 tab=tabs[index][0];chartCursor=null;chartHover=false;
 for(const link of byId('nav').querySelectorAll('button')){
  if(link.dataset.i===String(index)){link.setAttribute('aria-current','page');const group=link.closest('details');if(group)group.open=true;}else link.removeAttribute('aria-current');
 }
 byId('sidebar').classList.remove('open');byId('menu').setAttribute('aria-expanded','false');
 render();
 if(canAnimate()){
  byId('view').animate([{opacity:.78,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'ease-out'});
 }
 window.scrollTo(0,0);
}
const confirmOp=(message)=>window.confirm(message);
const actions={
 go:i=>navigate(i),selectAsset:i=>{marketIndex=i;chartCursor=null;chartHover=false;render(true);byId('view').scrollIntoView({block:'start',behavior:'smooth'});},
 team:i=>{staffIndex=i;navigate(tabIndex('staff'));},
 job:i=>startJob(i),
 auto:()=>{if(!hasManager()&&!s.auto)throw Error('Il faut recruter un manager ou un directeur général.');s.auto=!s.auto;},
 buyBusiness,
 upgrade:i=>{const b=s.businesses[i];if(!b||b.level>=20)throw Error('Amélioration indisponible.');const cost=upgradePrice(b,i);allowExpansion(cost);requireCash(cost);b.level++;sfx.play('cash');},
 sellBusiness:i=>{
  const b=s.businesses[i];if(!b)return;
  if(confirmOp('Vendre '+companies[i].name+' ? Son équipe quittera l’entreprise.')){
   transferIn(businessProceeds(b,i));s.businesses[i]=null;
  }
 },
 bizAuto:i=>{const b=s.businesses[i];if(b&&hasRole(b,6))b.automation=!b.automation;},
 hire:(i,j)=>{
  const b=s.businesses[i],r=roles[j];
  if(!b||b.staff.length>=maxTeam(b)||b.level<r[3])throw Error('Vérifie le niveau et les postes disponibles.');
  requireCash(hireCost(i,j));b.staff.push({role:j,xp:0,happy:73,premium:false});
 },
 premium:(i,j)=>{const e=s.businesses[i]?.staff[j];if(e)e.premium=!e.premium;},
 fire:(i,j)=>{
  if(s.businesses[i]?.staff[j]&&confirmOp('Licencier ce salarié ?'))s.businesses[i].staff.splice(j,1);
 },
 buy:i=>marketTrade('buy',i,Number(byId('tradeQty').value)),
 sell:i=>marketTrade('sell',i,Number(byId('tradeQty').value)),
 stake:i=>marketTrade('stake',i,Number(byId('tradeQty').value)),
 unstake:i=>marketTrade('unstake',i,Number(byId('tradeQty').value)),
 rig:()=>{if(s.rig>=28)throw Error('Parc de minage complet.');requireCash(rigCost());s.rig++;},
 franchiseSign:i=>{const b=s.businesses[i];if(!b)throw Error('Société introuvable.');if(b.level<3)throw Error('La franchise demande un niveau 3 minimum.');const n=frCount(i);if(n>=3)throw Error('Maximum 3 contrats par société.');requireCash(franchiseCost(b,n));s.v4.franchise={...(s.v4.franchise||{}),[i]:n+1};log('Contrat de franchise',businessName(b,i)+' ouvre une franchise sous ta marque.','good');},
 franchiseCancel:i=>{const n=frCount(i);if(!n)throw Error('Aucun contrat à résilier.');s.v4.franchise={...(s.v4.franchise||{}),[i]:n-1};},
 saasToggle:i=>{const b=s.businesses[i];if(!b)throw Error('Société introuvable.');if(companies[i].sector!==3)throw Error('Les abonnements sont réservés aux entreprises technologiques.');b.saas=!b.saas;b.subs=b.subs||0;},
 buyEstate:i=>{
  if(s.estates[i])throw Error('Vous possédez déjà ce type de bien.');
  requireCash(estatePrice(i));s.estates[i]={level:0,factor:1,lease:false,empty:0};
 },
 mortgage,
 lease:i=>{const p=s.estates[i];if(p)p.lease=!p.lease;},
 renovate:i=>{const p=s.estates[i];if(!p||p.level>=5)throw Error('Rénovation indisponible.');requireCash(renoCost(p,i));p.level++;},
 sellEstate:i=>{
  const p=s.estates[i];if(!p)return;
  const credit=s.debt.find(d=>d.collateral===i), proceeds=round(estateValue(p,i)*.91-(credit?.balance||0));
  if(proceeds<0&&s.cash<-proceeds)throw Error('Le solde courant doit couvrir le capital restant après la vente.');
  if(confirmOp('Revendre '+properties[i][0]+' ? Effet sur le compte '+compact(proceeds)+'.')){
   if(proceeds<0)requireCash(-proceeds);else transferIn(proceeds);
   s.debt=s.debt.filter(d=>d!==credit);s.estates[i]=null;
  }
 },
 deposit:()=>{
  const n=positive(round(Number(byId('bankAmount').value)));
  if(s.saving+n>LIMIT)throw Error('Plafond du compte épargne atteint.');
  if(n>s.cash)throw Error('Fonds insuffisants sur le compte courant.');
  s.cash=round(s.cash-n);s.saving=round(s.saving+n);
 },
 withdraw:()=>{
  const n=positive(round(Number(byId('bankAmount').value)));
  if(n>s.saving||n+s.cash>LIMIT)throw Error('Vérifie le solde de ton épargne et le plafond du compte courant.');
  s.saving=round(s.saving-n);transferIn(n);
 },
 /* V4.5: Livret Réglementé & DCA Actions */
 livretDeposit:()=>{
  ensureV4();
  const n=positive(round(Number(byId('livretAmount').value)));
  if(s.v4.livretA+n>22950)throw Error('Plafond légal du Livret Réglementé : 22 950 €.');
  if(n>s.cash)throw Error('Fonds insuffisants sur le compte courant.');
  s.cash=round(s.cash-n);s.v4.livretA=round(s.v4.livretA+n);
  notice('Dépôt de '+compact(n)+' sur le Livret Réglementé.','good');
 },
 livretWithdraw:()=>{
  ensureV4();
  const n=positive(round(Number(byId('livretAmount').value)));
  if(n>s.v4.livretA)throw Error('Solde insuffisant sur le Livret.');
  s.v4.livretA=round(s.v4.livretA-n);transferIn(n);
 },
 toggleDCA:()=>{
  ensureV4();
  s.v4.dca.asset=Number(val('dcaAsset'));
  s.v4.dca.amount=positive(round(Number(val('dcaAmount'))),100000);
  s.v4.dca.active=!s.v4.dca.active;
  notice(s.v4.dca.active?'Investissement programmé (DCA) activé.':'Investissement programmé arrêté.','info');
 },
 /* V4.5: Side Hustles (Achat-revente, Digital Assets, Projets Personnels) */
 buyResale:i=>{
  ensureV4();
  if(s.v4.resaleStock.length>=12)throw Error('Stock d’occasion plein (12 lots max). Revends un lot avant d’en chiner un autre.');
  const [name,buyPrice,baseSell]=resaleCatalog[i];
  const discount=round(buyPrice*(.88+rng()*.2));
  requireCash(discount);
  s.v4.resaleStock.push({i,name,buyPrice:discount,baseSell,boughtAt:s.t});
  notice('Lot chiné : '+name+' acheté pour '+compact(discount)+'.','good');
 },
 sellResale:k=>{
  ensureV4();
  const item=s.v4.resaleStock[k];
  if(!item)return;
  const marketMult=macro()[1]*(.92+rng()*.25);
  const sellPrice=round(item.baseSell*marketMult);
  s.v4.resaleStock.splice(k,1);
  transferIn(sellPrice);
  const profit=round(sellPrice-item.buyPrice);
  journal('Achat-revente',profit,item.name);
  notice('Vendu '+compact(sellPrice)+' (Marge : '+(profit>=0?'+':'')+compact(profit)+').','good');
 },
 upgradeDigitalAsset:i=>{
  ensureV4();
  const lvl=s.v4.digitalAssets[i];
  if(lvl>=25)throw Error('Niveau maximum atteint pour ce produit numérique.');
  const cost=round(digitalAssetCatalog[i][1]*1.38**lvl);
  requireCash(cost);
  s.v4.digitalAssets[i]++;
  notice(digitalAssetCatalog[i][0]+' · Niveau '+s.v4.digitalAssets[i],'good');
 },
 upgradePersonalProject:i=>{
  ensureV4();
  const lvl=s.v4.personalProjects[i];
  if(lvl>=25)throw Error('Niveau maximum atteint pour ce projet.');
  const cost=round(personalProjectCatalog[i][1]*1.45**lvl);
  requireCash(cost);
  s.v4.personalProjects[i]++;
  notice(personalProjectCatalog[i][0]+' · Niveau '+s.v4.personalProjects[i],'good');
 },
 buyRentalAsset:i=>{
  ensureV4();
  const asset=rentalAssetCatalog[i];
  if(!asset)throw Error('Actif introuvable.');
  const lvl=s.v4.rentalAssets[i];
  const cost=round(asset[1]*1.32**lvl);
  requireCash(cost);
  s.v4.rentalAssets[i]++;
  journal('Investissement locatif',-cost,asset[0]+' installé');
  notice(asset[0]+' installé : +'+compact(asset[2]*macro()[1])+'/s estimé.','good');
 },
 loan:()=>{
  const n=positive(round(Number(byId('loanAmount').value)),loanLimit());
  if(n<100||s.credit<555||s.debt.length>=12||s.cash+n>LIMIT)throw Error('Ce prêt dépasse les conditions bancaires.');
  addLoan(n,s.credit>=650?.004:.0065,18,-1);transferIn(n);
 },
 repay:i=>{const d=s.debt[i];if(d){requireCash(d.balance);s.debt.splice(i,1);}},
 arrears:()=>{const n=Math.min(s.cash,s.taxDue);requireCash(n);s.taxDue=round(s.taxDue-n);},
 tech:i=>{
  const [,cost,requires]=techs[i];
  if(s.tech[i]||!requires.every(k=>s.tech[k]))throw Error('Recherche indisponible.');
  requireCash(cost);s.tech[i]=true;
 },
 luxury:i=>{if(s.lux[i])return;requireCash(luxuries[i].price);s.lux[i]=true;},
 sellLuxury:i=>{if(s.lux[i]){s.lux[i]=false;transferIn(round(luxuries[i].price*.58));}},
 claim:i=>{
  if(!s.marks.includes(i)||s.claimed.includes(i))throw Error('Cette récompense est indisponible.');
  if(s.cash+goals[i][2]>LIMIT)throw Error('Le compte courant est au plafond.');
  s.claimed.push(i);give(goals[i][2]);notice('Récompense reçue · '+compact(goals[i][2]),'good');
 },
 pause:()=>{s.paused=!s.paused;lastTick=Date.now();},
 save:()=>notice(save()?'Partie enregistrée.':'Sauvegarde automatique indisponible.','good'),
 export:()=>{
  const data={...s,stamp:Date.now()};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Billionaire_Simulator_V4_5_Sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 },
 import:()=>byId('import').click(),
 reset:()=>{
  if(confirmOp('Effacer cette partie et recommencer avec 0 € ?')){s=fresh();offlineMessage='';lastTick=Date.now();navigate(0);}
 }
};
const estatePrice=i=>round(properties[i][1]*macro()[3]*(activeEvent()?.[6]||1));
function dispatch(name,i=0,j=0){
 userActed=true;
 const readOnly=['companyPanel','closeCompany','companyList','catalogList','hrList','hrClose','hrFocus','hrSelectAll','hrClear','recruitQty','collapseNav','markAlerts','focusFirm','go','team','selectAsset','filterPrev','filterNext','gotoSlot','period','full','recover','navigateAsset','catalogItem','searchPage','toggleWidget','casChip','rouBet','rouClear','rouUndo','rouRepeat','rouDouble','x6Tab'].includes(name)||name==='export';
 if(!readOnly&&name!=='newGame'&&!canWrite())return;
 sfx.play('click');
 try{
  actions[name](i,j);
  if(!readOnly&&!['import','save','newGame'].includes(name)){ensureV4();s.v4.esg=computeESG();refreshLuxury();technologyBonuses();save();render(true);}
 }catch(err){notice(err.message,'bad');}
}
function syncTime(repaint=true){
 if(!session||blocked||catchUp)return;
 const now=Date.now();
 if(s.paused){lastTick=now;return;}
 const elapsed=clip(Math.floor((now-lastTick)*s.speed/1000),0,modes().away);
 if(elapsed===0)return;
 lastTick=elapsed===modes().away?now:lastTick+elapsed*1000/s.speed;
 if(elapsed>CATCHUP_SYNC){
  startCatchUp(elapsed,()=>{if(s.t-lastSavedTick>=20){save();lastSavedTick=s.t;}render(true);});
  return;
 }
 for(let i=0;i<elapsed;i++)step(elapsed>8);
 if(s.t-lastSavedTick>=20){save();lastSavedTick=s.t;}
 header();
 const focus=document.activeElement;
 const editing=focus&&byId('view').contains(focus)&&['INPUT','SELECT','CANVAS'].includes(focus.tagName);
 if(repaint&&!editing&&!chartHover&&!byId('view').querySelector('details[open]'))refreshLive();
}
function boot(){
 const initialTheme=readThemePreference();
 if(initialTheme)document.body.dataset.theme=initialTheme;
 load();
 byId('nav').innerHTML=navLayout();
 byId('nav').addEventListener('click',e=>{
  const b=e.target.closest('button[data-i]');
  if(!b)return;
  syncTime(false);
  navigate(Number(b.dataset.i));
  byId('sidebar')?.classList.remove('open');
  byId('menu')?.setAttribute('aria-expanded','false');
 });
 navigate(tabs.findIndex(t=>t[0]==='home'));
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(b&&!b.disabled){
   syncTime(false);dispatch(b.dataset.action,Number(b.dataset.i),Number(b.dataset.j));
  }
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='staffIndex'){staffIndex=Number(e.target.value);render();return;}
  if(e.target.id==='autoJob'&&canWrite()){s.autoJob=Number(e.target.value);save();return;}
  handleChange(e.target);
 });
 byId('pause').onclick=()=>{syncTime(false);dispatch('pause');};
 byId('menu').onclick=()=>byId('menu').setAttribute('aria-expanded',String(byId('sidebar').classList.toggle('open')));
 byId('import').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file||!canWrite())return;
  try{
   if(file.size>4200000)throw Error('Sauvegarde trop volumineuse.');
   const imported=validate(decodeSave(await file.text()));
   importSave(imported);
  }catch(err){notice(err instanceof SyntaxError?'Le fichier ne contient pas de JSON valide.':err.message,'bad');}
 };
 window.addEventListener('resize',plot);
 window.addEventListener('storage',e=>{
  if(e.key===KEY&&session&&e.newValue!==editToken){blocked=true;notice('Partie ouverte ailleurs. Recharge cette page pour retrouver la dernière sauvegarde.','bad');}
 });
 window.addEventListener('pagehide',()=>{syncTime();save();});
 document.addEventListener('visibilitychange',()=>{syncTime();if(document.hidden)save();});
 wireV2();
 lastTick=Date.now();setInterval(syncTime,250);
}
let offlineRunning=false, skipDamagedBackup=false, renderedJob=null, lastSavedTick=0, manualBackup=false, activeCompany=0, selectedCountry=0, periodLength=30;
let newSlot='1', catalogFilter='', listingPage=0, listingMode='all', lastFullDay=-1, financeMetric=1, workCategory='all';
const slotKey=value=>SAVE_GROUP+':'+value;
const readSlot=key=>{let v=null;try{v=localStorage.getItem(key);}catch{}return v||idbCache[key]||null;};
function gotoSlot(value,confirmChange=true){
 const target=SLOTS[value];
 if(!target)return;
 if(session&&target!==slot&&confirmChange&&!confirmOp('Ouvrir l’emplacement '+target+' ? La partie actuelle sera enregistrée.'))return;
 if(session&&target!==slot&&!blocked)save();
 slot=target;newSlot=target;KEY=slotKey(slot);blocked=false;session=false;s=fresh();load();
 lastTick=Date.now();lastSavedTick=s.t;
 navigate(tabs.findIndex(t=>t[0]==='home'));
}
function importSave(data){
 const desired=data.profile.mode==='sandbox'?'sandbox':slot==='sandbox'?'1':slot;
 if(!confirmOp('Importer dans l’emplacement '+desired+' ? Une copie de secours de la partie actuelle sera conservée.'))return;
 if(desired!==slot){if(!blocked&&session)save();slot=desired;KEY=slotKey(slot);editToken=currentRaw();blocked=false;}
 if(!canWrite())return;
 s=data;ensureV4();session=true;offlineReport=null;offlineMessage='';lastTick=Date.now();lastSavedTick=s.t;
 refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;save();navigate(0);notice('Sauvegarde importée.','good');
}
const val=id=>byId(id)?.value??'';
const numericInput=(id,min,max)=>{
 const n=Number(val(id));
 if(!val(id).trim()||!Number.isFinite(n)||n<min||n>max)throw Error('Valeur attendue entre '+min+' et '+max+'.');
 return n;
};
const clean=(v,max)=>v.trim().replace(/[\u0000-\u001f]/g,'').slice(0,max);
const countryInput=id=>Math.floor(numericInput(id,0,countries.length-1));
const getBusiness=i=>s.businesses[i]??(()=>{throw Error('Entreprise indisponible.');})();
const getEstate=i=>s.estates[i]??(()=>{throw Error('Bien indisponible.');})();
const reservedUnits=i=>sum(s.orders,o=>o.i===i&&o.kind!=='limitBuy'?o.qty:0);
function activateSlot(target){
 if(target!==slot&&session&&!blocked)save();
 slot=target;KEY=slotKey(slot);editToken=currentRaw();blocked=false;
}
function startNew(){
 const mode=val('newMode');
 if(!difficulty[mode])throw Error('Choisis une difficulté.');
 const desired=mode==='sandbox'?'sandbox':newSlot==='sandbox'?'1':newSlot;
 if((readSlot(slotKey(desired))||(desired===slot&&session))&&!confirmOp('Remplacer la partie de l’emplacement '+desired+' ?'))return;
 const allowance=mode==='sandbox'?round(numericInput('sandboxCash',0,1e13)):0;
 const profile={name:clean(val('newName'),32),group:clean(val('newGroup'),45)||'Groupe Horizon',logo:val('newLogo'),
  country:countryInput('newCountry'),mode};
 if(!['◆','✦','△','◈','⬡','●'].includes(profile.logo))throw Error('Logo invalide.');
 const selectedTheme=readThemePreference()||s.theme||'original';
 activateSlot(desired);s=fresh();s.theme=selectedTheme;s.profile=profile;s.cash=allowance;session=true;lastTick=Date.now();lastSavedTick=s.t;
 offlineReport=null;offlineMessage='';selectedCountry=profile.country;refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;save();navigate(0);
}
const originalHire=actions.hire, originalSale=actions.sellEstate;
const closeOffice=(i,forced=false)=>{
 const b=getBusiness(i), office=b.office;
 const net=round(office.capital+businessProceeds(b,i)-office.loan);
 if(!forced&&net<0&&s.cash<-net)throw Error('La trésorerie est insuffisante pour solder le prêt professionnel.');
 if(!forced&&!confirmOp('Vendre '+businessName(b,i)+' et mettre fin aux contrats ? Impact '+compact(net)+'.'))return;
 if(net>=0)transferIn(net);
 else if(!spend(-net))s.taxDue=Math.min(LIMIT,s.taxDue-net);
 s.businesses[i]=null;
};
function order(i,kind){
 if(!projectAvailable(i)||s.orders.length>=32)throw Error('Marché indisponible ou carnet plein.');
 const quantity=numericInput('tradeQty',.000001,Math.min(1e10,assets[i].supply));
 const qty=assets[i].crypto?Math.round(quantity*1e6)/1e6:quantity;
 if(qty<=0||(!assets[i].crypto&&!Number.isInteger(qty)))throw Error('Quantité invalide.');
 const target=numericInput('tradeTarget',assets[i].base*.008,assets[i].base*500);
 if(qty*target<.1)throw Error('Ordre inférieur à 0,10 €.');
 let reserve=0;
 if(kind==='limitBuy'){
  reserve=marketOrderCost(i,qty,target);
  requireCash(reserve);
 }else if(qty>s.hold[i].qty-reservedUnits(i)+1e-10){
  throw Error('Quantité non réservée insuffisante.');
 }
 s.orders.push({i,kind,qty,target,reserve});
 notice('Ordre enregistré pour la prochaine séance.','info');
}
function setOwnership(i){
 if(i>=listedCount||s.hold[i].qty<assets[i].supply*.5)throw Error('Au moins 50 % du capital est requis.');
 const eligible=companyCatalog.findIndex((def,j)=>def[2]===assets[i].sector&&freeCompany(j)!==undefined&&(def[3]===undefined||s.tech[def[3]]));
 if(eligible===-1)throw Error('Aucun emplacement de filiale disponible.');
 if(s.businesses.some(b=>b?.office.name===assetName(i)+' Exploitation'))throw Error('Cette participation est déjà structurée.');
 const qty=Math.ceil(assets[i].supply*.5);
 if(s.hold[i].qty-reservedUnits(i)<qty)throw Error('Des titres sont réservés par un ordre.');
 const before=s.hold[i].qty+s.hold[i].stake;
 s.hold[i].qty-=qty;s.hold[i].basis*=1-qty/before;
 const index=freeCompany(eligible);
 s.businesses[index]={level:Math.min(12,Math.max(1,Math.floor(Math.log10(assets[i].supply)))),rep:22,stress:0,staff:[],automation:false,
  office:{...newOffice(s.profile.country),cost:qty*s.market[i].price,name:assetName(i)+' Exploitation'}};
 log('Contrôle majoritaire',assetName(i)+' a été convertie en filiale opérationnelle contre un bloc majoritaire de titres.','good');
}
function createEstate(i,mode){
 const target=freeEstate(i);
 if(target===undefined)throw Error('Quatre biens de cette catégorie sont déjà détenus.');
 const country=countryInput('estateCountry');
 if(mode===1){mortgage(target,country);return;}
 const cost=propertyCost(target,country);
 requireCash(mode===2?cost*.79:cost);
 s.estates[target]={level:0,factor:1,lease:false,empty:0,...newProperty(country),
  ready:mode===2?s.t+Math.round(65+Math.log2(cost)*7):0};
}
const companyDecision=[
 ['Accroître la production','production',.12,8],['Campagne marketing','marketing',.085,6],
 ['Développer un produit','product',.21,8],['Ouvrir un établissement','branches',.48,12]
];
function signedTransfer(i,direction){
 const o=getBusiness(i).office, n=round(numericInput('officeAmount',.01,LIMIT));
 if(direction===1){
  if(n+o.capital>LIMIT||n>s.cash)throw Error('Trésorerie insuffisante ou plafond atteint.');
  s.cash=round(s.cash-n);o.capital=round(o.capital+n);
 }else{
  if(n>o.capital||n+s.cash>LIMIT)throw Error('Trésorerie insuffisante ou plafond atteint.');
  o.capital=round(o.capital-n);transferIn(n);
 }
 journal('Transfert interne',direction===1?-n:n,businessName(s.businesses[i],i));
}
const periodObjectives=[
 {key:'daily',window:DAY*30,target:8,reward:38,label:'Effectuer 8 opérations de carrière, de marché ou de gestion'},
 {key:'weekly',window:DAY*210,target:35,reward:450,label:'Effectuer 35 opérations de carrière, de marché ou de gestion'}
];
function periodProgress(i){
 const goal=periodObjectives[i], period=Math.floor(s.t/goal.window);
 if(!s.periodBase[i]||s.periodBase[i][0]!==period)s.periodBase[i]=[period,progressCount()];
 return Math.max(0,progressCount()-s.periodBase[i][1]);
}
const progressCount=()=>s.stats.jobs+s.stats.trades+s.tech.filter(Boolean).length+s.businesses.filter(Boolean).length+s.estates.filter(Boolean).length;
Object.assign(actions,{
 gotoSlot:i=>gotoSlot(i),
 newGame:startNew,
 continue:()=>{if(!session)throw Error('Aucune partie disponible sur cet emplacement.');navigate(0);},
 reset:()=>navigate(tabs.findIndex(t=>t[0]==='home')),
 recover:()=>{
  const raw=readSlot(KEY+':recovery'), backup=readSlot(KEY+':backup');
  if(!raw&&!backup)throw Error('Aucune copie disponible.');
  let payload=raw||backup;
  if(payload.startsWith('BS2Z:')){try{payload=JSON.stringify(decodeSave(payload));}catch{}}
  const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Billionaire_Simulator_Recuperation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 },
 manualSave:()=>{manualBackup=true;notice(save()?'Copie manuelle enregistrée.':'Sauvegarde locale indisponible.','good');},
 full:()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>notice('Plein écran indisponible.','info'));else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Plein écran indisponible.','info'));else notice('Plein écran indisponible.','info');},
 auto:()=>{if(!hasManager()&&s.xp<3&&!s.auto){const remaining=Math.max(0,3-s.xp);throw Error('Automatisation verrouillée : il te manque '+remaining+' mission'+(remaining>1?'s':'')+' terminée'+(remaining>1?'s':'')+'. Termine 3 missions au total ou recrute un manager pour débloquer cette option.');}s.auto=!s.auto;},
 contract:i=>{if(!licensed(i)||s.xp<jobs[i].xp)throw Error('Expérience ou diplôme requis.');s.contract=i;s.autoJob=i;s.auto=true;},
 train:i=>{if(s.training||s.diplomas[i])throw Error('Une formation est déjà en cours, ou ce diplôme est acquis.');requireCash(diplomas[i][1]);s.training={i,end:s.t+diplomas[i][2]};},
 skill:i=>{const level=s.skills[i];if(level>=5)throw Error('Compétence maximale.');requireCash(careerSkills[i][1]*(level+1)**2);s.skills[i]++;},
 firm:(i,count)=>{
  const country=countryInput('firmCountry'), available=companies.map((_,j)=>j).filter(j=>j%companyCatalog.length===i&&!s.businesses[j]);
  if(available.length<count||s.cash<round(companyCost(i,country)*count))throw Error('Emplacements ou liquidités insuffisants.');
  if(companyCatalog[i][3]!==undefined&&!s.tech[companyCatalog[i][3]])throw Error('Recherche requise.');
  available.slice(0,count).forEach(j=>buyBusiness(j,country));activeCompany=available[0];listingMode='owned';listingPage=0;
  notice((count===1?'Entreprise créée':'Entreprises créées')+' · '+companyCatalog[i][0],'good');
 },
 selectOffice:i=>{activeCompany=i;listingMode='owned';},
 configure:i=>{
  const b=getBusiness(i),o=b.office;
  const next={name:clean(val('officeName'),45),price:numericInput('officePrice',.65,1.55),country:countryInput('officeCountry'),
   exportTo:Math.floor(numericInput('officeExport',-1,countries.length-1)),supplier:Math.floor(numericInput('supplier',-1,companies.length-1))};
  if(next.supplier>=0&&(!s.businesses[next.supplier]||stage(next.supplier)>=stage(i)))throw Error('Ce fournisseur ne produit aucun intrant compatible.');
  if(next.country!==o.country)requireCash(companies[i].price*.12);
  if(next.exportTo!==o.exportTo&&next.exportTo>=0)requireCash(companies[i].price*.055);
  Object.assign(o,next);notice('Stratégie mise à jour.','good');
 },
 decision:(i,j)=>{
  const b=getBusiness(i),o=b.office,[label,key,share,limit]=companyDecision[j];
  if(o[key]>=limit)throw Error('Capacité maximale.');
  const cost=decisionCost(i,j);
  allowExpansion(cost);requireCash(cost);o[key]++;notice(label+' · niveau '+o[key],'good');
 },
 lean:i=>{
  const o=getBusiness(i).office;
  if(o.efficient)throw Error('Optimisation déjà active.');
  requireCash(officeFee(i,.19));o.efficient=true;
 },
 greenInvest:i=>{
  const o=getBusiness(i).office;
  if(o.green)throw Error('Transition écologique déjà réalisée.');
  requireCash(officeFee(i,.24));o.green=true;s.v4.esg=computeESG();
  notice('Transition verte validée · ESG amélioré.','good');
 },
 lobbyCountry:c=>{
  ensureV4();
  if(!s.holding)throw Error('Une société mère est requise pour mener des campagnes de lobbying.');
  const cost=round(45000*place(c).demand);
  requireCash(cost);
  s.v4.lobby[c]=s.t+600;
  journal('Campagne de lobbying',-cost,place(c).name);
  notice('Allègement fiscal négocié en '+place(c).name+' pendant 600 s.','good');
 },
 toggleWidget:i=>{
  ensureV4();
  const keys=['chart','empire','market','logistics'];
  const k=keys[i];if(k){s.v4.widgets[k]=!s.v4.widgets[k];save();render(true);}
 },
 sellBusiness:i=>closeOffice(i),
 officeTransfer:(i,j)=>signedTransfer(i,j),
 officeLoan:i=>{
  const o=getBusiness(i).office, cap=companies[i].price*.48;
  if(o.loan>0||o.capital+cap>LIMIT||s.credit<555)throw Error('Entreprise déjà endettée ou score insuffisant.');
  o.loan=round(cap);o.capital=round(o.capital+o.loan);journal('Prêt professionnel',o.loan,businessName(s.businesses[i],i));
 },
 officeRepay:i=>{
  const o=getBusiness(i).office;if(!o.loan)return;
  const reserve=Math.min(o.loan,o.capital);
  requireCash(o.loan-reserve);o.capital=round(o.capital-reserve);o.loan=0;
 },
 holding:()=>{
  if(s.holding)throw Error('Société mère déjà créée.');
  requireCash(28000);s.holding=true;log('Création de la société mère','Les comptes, le lobbying et les budgets sont consolidés dans le groupe.','good');
 },
 merge:i=>{
  const a=getBusiness(i),j=Math.floor(numericInput('mergeTarget',0,companies.length-1)),b=getBusiness(j);
  if(!s.holding||i===j||i%companyCatalog.length!==j%companyCatalog.length)throw Error('Choisis deux filiales du même secteur d’activité.');
  if(a.office.capital+b.office.capital>LIMIT||a.office.loan+b.office.loan>LIMIT)throw Error('Montants hors plafond.');
  const level=Math.min(20,a.level+Math.max(1,Math.floor(b.level*.65)));
  if(a.staff.length+b.staff.length>Math.min(25,level+2))throw Error('Les postes disponibles après fusion ne couvrent pas les deux équipes.');
  if(!confirmOp('Fusionner ces deux sociétés et réunir leurs équipes ?'))return;
  requireCash(companies[i].price*.06);a.level=level;a.staff.push(...b.staff);
  a.office.capital=round(a.office.capital+b.office.capital);a.office.loan=round(a.office.loan+b.office.loan);
  a.office.production=Math.min(8,Math.max(a.office.production,b.office.production));
  a.office.cost=Math.min(LIMIT,a.office.cost+b.office.cost);s.businesses[j]=null;
  log('Fusion finalisée',businessName(a,i)+' absorbe '+businessName(b,j)+'.','good');
 },
 ipo:()=>{
  if(!s.holding||s.publicShare||worth()<2e6)throw Error('Introduction réservée aux groupes valorisés au moins 2 M €.');
  const share=round(Math.min(1e10,worth()*.065));
  if(s.cash+share*.95>LIMIT)throw Error('Plafond du compte courant.');
  if(!confirmOp('Ouvrir le capital et verser un dividende quotidien aux actionnaires ?'))return;
  s.publicShare=share;transferIn(round(share*.95));log('Introduction en Bourse',s.profile.group+' ouvre son capital à des actionnaires externes.','good');
 },
 buyback:()=>{if(!s.publicShare)return;requireCash(round(s.publicShare*1.06));s.publicShare=0;},
 rivalDeal:(i,j)=>{
  const r=s.rivals[i];if(!r||r.failed||i<0)throw Error('Concurrent indisponible.');
  if(!s.holding)throw Error('Une société mère est requise.');
  if(j===1){
   if(s.partner===i)throw Error('Partenariat déjà actif.');
   const price=Math.max(1000,round(rivalValue(r)*.008));
   requireCash(price);s.partner=i;r.cash=Math.min(LIMIT,r.cash+price);log('Accord commercial',rivalName(i)+' soutient l’export du groupe.','good');
  }else{
   const candidate=companyCatalog.findIndex((c,k)=>c[2]===i%8&&freeCompany(k)!==undefined&&c[1]<rivalValue(r)*.95&&c[3]===undefined);
   if(candidate<0)throw Error('Aucune filiale compatible disponible pour ce rachat.');
   const cost=round(Math.max(companyCatalog[candidate][1]*1.15,rivalValue(r)*1.23));
   if(!confirmOp('Acquérir une filiale auprès de '+rivalName(i)+' pour '+compact(cost)+' ?'))return;
   requireCash(cost);
   const target=freeCompany(candidate);
   s.businesses[target]={level:1,rep:11,stress:0,staff:[],automation:false,office:{...newOffice(s.profile.country),cost}};
   const sold=Math.min(r.biz,rivalValue(r)*.2);r.biz-=sold;r.cash=Math.min(LIMIT,r.cash+cost);r.owned=Math.max(0,r.owned-1);
   log('Rachat finalisé',businessName(s.businesses[target],target)+' entre dans le groupe.','good');
  }
 },
 hire:(i,j)=>{const b=getBusiness(i),key=b.staff.length;originalHire(i,j);b.staff[key]=makeEmployee(j,i,key);},
 hireGroup:(i,j)=>{
  const b=getBusiness(i);const r=roles[j];const count=Math.min(3,maxTeam(b)-b.staff.length);
  if(count<=0||b.level<r[3]||s.cash<Math.ceil(companies[i].price*r[1]*count*100)/100)throw Error('Capacité, niveau ou liquidités insuffisants.');
  for(let k=0;k<count;k++)actions.hire(i,j);
 },
 employee:(i,j)=>{
  const b=getBusiness(i),e=b.staff[j];if(!e)throw Error('Salarié indisponible.');
  const operation=val('employeeOp'), base=companies[i].price;
  if(operation==='train'&&e.skill<5){requireCash(base*.085*e.skill);e.skill++;e.happy=Math.min(100,e.happy+7);}
  else if(operation==='raise'&&e.raise<5){e.raise++;e.happy=Math.min(100,e.happy+10);}
  else if(operation==='promote'&&e.role<6&&b.level>=roles[e.role+1].level){
   requireCash(base*.07);e.role++;e.division=presets[e.role];e.happy=Math.min(100,e.happy+8);
  }else throw Error('Niveau, poste ou plafond atteint.');
 },
 officeHR:i=>{const b=getBusiness(i);if(!hasRole(b,4))throw Error('Un manager est nécessaire.');b.office.autoHR=!b.office.autoHR;},
 limit:i=>order(i,'limitBuy'),stop:i=>order(i,'stop'),take:i=>order(i,'take'),
 cancelOrder:k=>{
  const o=s.orders[k];if(!o)return;
  if(s.cash+o.reserve>LIMIT)throw Error('Plafond de liquidités. Libère de la place avant d’annuler.');
  transferIn(o.reserve);s.orders.splice(k,1);
 },
 candle:()=>{s.candle=!s.candle;},
 watch:i=>{const k=s.watch.indexOf(i);if(k>=0)s.watch.splice(k,1);else s.watch.push(i);},
 control:setOwnership,
 farm:()=>{
  if(s.farms>=12)throw Error('Capacité de ferme maximale.');
  requireCash(68000*1.65**s.farms);s.farms++;
 },
 issueCoin:()=>{
  if(s.coinName)throw Error('Un projet existe déjà.');
  const name=clean(val('coinName'),26);
  if(name.length<3)throw Error('Le projet doit avoir un nom.');
  requireCash(49000);s.coinName=name;s.hold[customAsset].qty=9000;s.hold[customAsset].basis=49000;
  log('Lancement de '+name,'Le réseau émet sa première réserve. Les cours dépendent des cycles et des ordres.','good');
 },
 property:createEstate,
 sellEstate:i=>{const p=getEstate(i);if(p.ready>s.t)throw Error('Le chantier doit être terminé.');originalSale(i);},
 insure:i=>{const p=getEstate(i);p.insured=!p.insured;},
 manageProperty:i=>{const p=getEstate(i);if(!p.manager)requireCash(properties[i][1]*.011);p.manager=!p.manager;},
 refinance:i=>{
  const d=s.debt[i];if(!d||s.credit<610||d.missed>0)throw Error('Refinancement indisponible.');
  const variable=val('rateMode')==='variable', newRate=s.macroData.rate+(variable?.0019:.0024);
  if(newRate>=d.rate&&variable===!!d.variable)throw Error('Aucune baisse de taux disponible.');
  requireCash(round(d.balance*.013));d.rate=newRate;d.variable=variable;
 },
 term:()=>{
  if(s.fixedSaving)throw Error('Un placement est déjà ouvert.');
  const amount=round(numericInput('termAmount',50,1e9));
  requireCash(amount);s.fixedSaving={amount,end:s.t+600,yield:Math.min(.021,.009+s.macroData.rate)};
 },
 tech:i=>{
  const [,cost,requires,,duration]=techs[i];
  if(s.tech[i]||!requires.every(k=>s.tech[k])||s.lab.some(r=>r.i===i))throw Error('Recherche indisponible.');
  const capacity=1+Math.min(3,s.businesses.filter(b=>b&&b.office.division==='Recherche').length);
  if(s.lab.length>=capacity)throw Error('Toutes les équipes de recherche sont occupées.');
  requireCash(cost);
  s.lab.push({i,end:s.t+Math.max(20,Math.round((duration||50)/(1+(capacity-1)*.15)))});
 },
 department:i=>{
  const o=getBusiness(i).office, name=val('division');
  if(!presets.includes(name))throw Error('Département inconnu.');
  o.division=name;
 },
 luxury:i=>{
  if(s.lux[i])return;
  if(i>=9&&luxuries[i].price>10000000&&worth()<luxuries[i].price*1.2)throw Error('Fortune insuffisante pour accéder à cette collection.');
  requireCash(luxuries[i].price);s.lux[i]=true;s.luxSince[i]=s.t;
 },
 sellLuxury:i=>{if(s.lux[i]){const value=luxValue(i);s.lux[i]=false;transferIn(round(value));}},
 periodic:i=>{
  const g=periodObjectives[i],period=Math.floor(s.t/g.window);
  if(periodProgress(i)<g.target||s.periodClaims[g.key]===period)throw Error('Objectif indisponible.');
  s.periodClaims[g.key]=period;give(g.reward);
 },
 prestige:()=>{
  if(s.profile.mode==='sandbox'||worth()<1e12||s.prestige>=12)throw Error('Une fortune de 1 000 Md € est requise.');
  if(!confirmOp('Recommencer avec un rang de prestige supplémentaire ? Les actifs et contrats actuels seront abandonnés.'))return;
  const old=s, wealth=worth();
  s=fresh();s.profile={...old.profile};s.prestige=old.prestige+1;s.lifetimeJobs=old.lifetimeJobs;
  s.legacyWorth=Math.max(old.legacyWorth,wealth);s.cash=500*s.prestige;s.prestigeTech=old.prestigeTech;
  s.motion=old.motion;s.compactUI=old.compactUI;s.notifications=old.notifications;s.sound=old.sound;s.theme=old.theme;lastSavedTick=0;
  refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;log('Nouvelle dynastie','Rang '+s.prestige+' · bonus de rémunération et budget de départ.','good');
 },
 legacyTech:()=>{if(!s.prestige||s.prestigeTech)throw Error('Technologie de dynastie indisponible.');requireCash(2500);s.prestigeTech=true;},
 period:i=>{periodLength=[15,30,90,240][i]||30;plot();},
 filterPrev:()=>{listingPage=Math.max(0,listingPage-1);render(true);},
 filterNext:()=>{listingPage++;render(true);},
 navigateAsset:i=>{marketIndex=i;navigate(tabIndex(assets[i].crypto?'crypto':'stock'));},
 tutorial:()=>{
  const destinations=[1,2,3,5,8];
  if(s.tutorial<destinations.length){navigate(destinations[s.tutorial]);s.tutorial++;}
 }
});
const globalItems=()=>{
 const keys=[
  ...tabs.map(([id,name])=>[name,'Menu','go',tabIndex(id)]),
  ...companyCatalog.map(([name,,sector],i)=>[name,sectors[sector],'catalogItem',i,tabIndex('business')]),
  ...estateCatalog.map(([name],i)=>[name,'Immobilier','catalogItem',i,tabIndex('estate')]),
  ...assets.map((d,i)=>[projectAvailable(i)?assetName(i):'',d.ticker,'navigateAsset',i]),
  ...techs.map(([name],i)=>[name,'Technologie','catalogItem',i,tabIndex('research')]),
  ...jobs.map(([name],i)=>[name,'Carrière & Freelance','catalogItem',i,tabIndex('work')]),
  ...luxuries.map(([name],i)=>[name,'Luxe','catalogItem',i,tabIndex('luxury')])
 ];return keys;
};
Object.assign(actions,{
 searchPage:()=>navigate(tabIndex('search')),
 workCategory:i=>{workCategory=['all','local','freelance','commerce'][i]||'all';listingPage=0;catalogFilter='';render();},
 catalogItem:(i,page)=>{
  const definitions={[tabIndex('work')]:jobs,[tabIndex('business')]:companyCatalog,[tabIndex('estate')]:estateCatalog,[tabIndex('research')]:techs,[tabIndex('luxury')]:luxuries};
  navigate(page);catalogFilter=definitions[page][i][0];listingPage=0;render();
 },
 groupBudget:()=>{
  if(!s.holding)throw Error('Une société mère est nécessaire.');
  const members=s.businesses.filter(Boolean), amount=round(numericInput('groupBudget',.01,LIMIT));
  if(!members.length||amount>s.cash||amount/members.length<.01)throw Error('Liquidités ou filiales insuffisantes.');
  const per=Math.floor(amount/members.length*100)/100;
  const sumAmount=round(per*members.length);
  if(members.some(b=>b.office.capital+per>LIMIT))throw Error('Plafond de trésorerie atteint.');
  s.cash=round(s.cash-sumAmount);members.forEach(b=>{b.office.capital=round(b.office.capital+per);});
  journal('Budget des filiales',-sumAmount,'Compte central');
 },
 groupManagement:()=>{
  if(!s.holding)throw Error('Une société mère est nécessaire.');
  let count=0;for(const b of s.businesses){
   if(!b||!hasRole(b,6))continue;
   b.automation=true;count++;
  }
  if(!count)throw Error('Aucun directeur général dans les filiales.');
  notice(count+' filiale(s) gérée(s) par la direction.','good');
 }
});

const $=byId;
const entry=(label,id,value='',type='text',attrs='')=>'<label>'+label+'<input type="'+type+'" id="'+id+'" value="'+esc(value)+'" '+attrs+'></label>';
const opts=(list,selected)=>list.map(([i,label])=>'<option value="'+esc(i)+'"'+(String(i)===String(selected)?' selected':'')+'>'+esc(label)+'</option>').join('');
const select=(label,id,list,selected)=>'<label>'+label+'<select id="'+id+'">'+opts(list,selected)+'</select></label>';
const positionOptions=countries.map((c,i)=>[i,c.name]);
const chooseCountry=(id,selected=s.profile.country,label='Pays')=>select(label,id,positionOptions,selected);
const countryLabel=i=>esc(place(i).name);
const logoOptions=['◆','✦','△','◈','⬡','●'].map(x=>[x,x]);
const tabIndex=k=>tabs.findIndex(t=>t[0]===k);
const jump=(label,k,main=false)=>button(label,'go',tabIndex(k),0,false,main?'primary':'');
const checkLabel=(label,id,value)=>'<label><input id="'+id+'" type="checkbox"'+(value?' checked':'')+'>'+label+'</label>';
const newsStamp=()=>s.log.at(-1);
function filterList(rows,format,size=12){
 const q=catalogFilter.trim().toLocaleLowerCase('fr');
 let filtered=rows.filter(x=>!q||format(x).toLocaleLowerCase('fr').includes(q));
 if(listingMode==='asc')filtered=filtered.sort((a,b)=>format(a).localeCompare(format(b),'fr'));
 if(listingMode==='desc')filtered=filtered.sort((a,b)=>format(b).localeCompare(format(a),'fr'));
 const pages=Math.max(1,Math.ceil(filtered.length/size));listingPage=clip(listingPage,0,pages-1);
 const nav='<div class="filterbar">'+button('Précédent','filterPrev',0,0,listingPage===0)+'<small>Page '+(listingPage+1)+' / '+pages+' · '+filtered.length+' résultats</small>'+button('Suivant','filterNext',0,0,listingPage+1>=pages)+'</div>';
 return [filtered.slice(listingPage*size,(listingPage+1)*size),nav];
}
function filters(extra=[]){
 return '<div class="filterbar">'+entry('Rechercher','catalogSearch',catalogFilter,'search','placeholder="Nom, secteur ou catégorie"')
  +select('Afficher','listingMode',[['all','Catalogue'],...extra,['asc','Tri A à Z'],['desc','Tri Z à A']],listingMode)+'</div>';
}
function homeV2(){
 const populated=SLOTS.map((key,i)=>[key,browserSlotLabel(key,i)]);
 const guide='<section class="card"><h2>Guide de démarrage</h2><ol><li>Démarre par des <strong>petits contrats clients</strong> dans <em>Revenus › Carrière</em> : surveille ton énergie, tes frais de vie et tes échéances.</li><li>Fais de l’<strong>achat-revente</strong> et crée des <strong>produits numériques & projets personnels</strong> dans <em>Actifs & Revente</em> pour générer tes premiers revenus passifs.</li><li>Place ton épargne sur le <strong>Livret Réglementé</strong> ou active le <strong>DCA sur ETF</strong> dans <em>Banque & Livrets</em>.</li><li>Développe ensuite ton empire industriel, relie tes chaînes de valeur dans <em>Production</em> et gère ton <em>Score ESG</em>.</li></ol><p class="muted">Raccourcis : Espace (Pause) · Alt + 1 (Tableau de bord) · Alt + 2 (Travail) · Alt + R (Recherche).</p></section>';
 return '<section class="hero"><div class="hero-mark">'+esc(s.profile.logo)+'</div><h1 class="hero-title">Billionaire Simulator</h1><p class="muted">Édition Empire · version 7.3</p>'
  +'<div class="actions">'+button('Continuer','continue',0,0,!session,'primary')+button('Charger une sauvegarde','import')+jump('Statistiques générales','achievements')+jump('Paramètres','settings')+'</div></section>'
  +'<div class="split"><section class="card"><h2>Nouvelle partie</h2><div class="setup">'
  +entry('Nom du joueur','newName','','text','maxlength="32"')+entry('Nom du groupe','newGroup','Groupe Horizon','text','maxlength="45"')
  +select('Logo','newLogo',logoOptions,'◆')+chooseCountry('newCountry',selectedCountry,'Pays de départ')
  +select('Difficulté','newMode',Object.entries(difficulty).map(([k,v])=>[k,v.name]),newSlot==='sandbox'?'sandbox':'normal')
  +entry('Budget Sandbox','sandboxCash',25000,'number','min="0" max="10000000000000" step="1"')
  +select('Emplacement de la nouvelle partie','newSlot',populated,newSlot)+'</div><div class="actions">'+button('Lancer une nouvelle partie','newGame',0,0,false,'primary')+'</div></section>'
  +'<section class="card"><h2>Emplacements & Thème</h2><div class="actions">'+populated.map(([k,label],i)=>button(label,'gotoSlot',i,0,false,slot===k?'primary':'')).join('')+'</div>'
  +'<div class="section">'+select('Thème visuel','themeSelect',[['original','Original (vert & or)'],['slate','Galerie (clair)'],['emerald','Nuit (bleu)'],['terminal','Terminal'],['neon','Néon']],s.theme||'original')+'</div>'
  +'<p class="muted section">Compatibilité totale avec les sauvegardes précédentes.</p></section></div><div class="section">'+guide+'</div>';
}
function browserSlotLabel(key,i){
 const raw=readSlot(slotKey(key))||(key==='1'?readSlot(LEGACY):null);
 let group='libre';
 if(raw){try{const x=decodeSave(raw);group=x.profile?.group||'carrière V1';}catch{group='récupération';}}
 return (key==='sandbox'?'Sandbox':'Partie '+(i+1))+' · '+group;
}
function liveValues(){
 const f=operating(), net=worth(), debt=totalDebt();
 return {cash:s.cash,net,gross:net+debt+s.publicShare,passive:f.net,revenue:f.revenue,expense:f.expense,taxes:f.tax,debt,
  business:sum(s.businesses,businessValue),market:stakeValue(),returns:stakeValue()-sum(s.hold,p=>p.basis),
  saving:s.saving+(s.v4?.livretA||0),property:sum(s.estates,(p,i)=>p?estateValue(p,i):0)};
}
function fiscalCards(){
 const values=liveValues();
 return '<div class="tiles">'+[
 ['Liquidités','cash'],['Patrimoine brut','gross'],['Revenus passifs / s','passive'],['Chiffre d’affaires / s','revenue'],
 ['Charges / s','expense'],['Impôts / s','taxes'],['Dettes','debt'],['Performance latente','returns']
 ].map(([label,key])=>tile(label,'<span data-live="'+key+'">'+compact(values[key])+'</span>',values[key]<0?'bad':'')).join('')+'</div>';
}
function quickStats(){
 const values=liveValues(), owned=s.businesses.filter(Boolean).length;
 const stock=[['Liquidités & Livrets',s.cash+s.saving+(s.v4?.livretA||0)+professionalFunds(), 'var(--green)'],['Entreprises',values.business,'var(--gold)'],
  ['Titres',values.market,'var(--cyan)'],['Immobilier',values.property,'#9aab81']];
 const total=Math.max(1,sum(stock,x=>x[1]));
 return '<h2>Répartition des actifs</h2><div class="breakdown" aria-hidden="true">'+stock.map(([k,v,c])=>'<i style="width:'+v/total*100+'%;background:'+c+'"></i>').join('')
  +'</div>'+metrics(stock.map(([k,v])=>[k,compact(v)]).concat([['Revenus digitaux / s',compact(sideHustleIncome())],['Entreprises',owned],['Classement',s.lastRank+' / '+(s.rivals.length+1)],['Score ESG',s.v4.esg+' / 100']]));
}
const graphTools=()=>'<div class="chart-tools">'+[15,30,90,240].map((n,i)=>button(n+' relevés','period',i,0,false,periodLength===n?'primary':'')).join('')+'</div>';
function reportPanel(){
 if(!offlineReport)return '';
 const r=offlineReport;
 return '<div class="card section"><h2>Rapport hors connexion</h2><p>'+Math.round(r.elapsed/60)+' min simulées. Le plafonnement dépend de la difficulté.</p>'+metrics([
  ['Compte courant',r.cash],['Patrimoine',r.net],['Loyers encaissés',r.rent],['Intérêts reçus',r.interest],
  ['Charges cumulées',r.expenses],['Variation des dettes',r.debt],['Technologies terminées',r.research],['Missions achevées',r.jobs],['Salaires',r.payroll],['Fiscalité',r.tax],['Capital remboursé',r.repaid],['Production',r.production+' unités'],['Valeur des titres',r.market]
 ])+'</div>';
}

