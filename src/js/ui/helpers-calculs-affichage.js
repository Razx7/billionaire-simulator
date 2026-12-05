const exactFmt=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2});
/* Montants lisibles : au-dessus d'un million on écrit « 156,35 Md € » au lieu de 156 349 830 000,00 € */
const exact=n=>Math.abs(n)>=1e6?compact(n):exactFmt.format(n);
const marketOrderCost=(i,qty,price)=>round(qty*price*(1+tradeFee(i)));
const officeFee=(i,ratio)=>round(companies[i].price*ratio);
const hireCost=(i,j)=>round(companies[i].price*roles[j].pay);
const decisionCost=(i,j)=>round(companies[i].price*companyDecision[j][2]*1.32**s.businesses[i].office[companyDecision[j][1]]);
let alertSeen=0, lastCatalog=[0,0], catalogHistory=[], searchQuery='', searchPage=0, fleetFilter='all', hrOpen=-1, hrSelection=new Set(), recruitMulti=1, navCompact=false, companyTab='overview';
const v3Owned=()=>s.businesses.map((b,i)=>b?i:-1).filter(i=>i>=0);
const navGroups=[
 ['Navigation',['home','dashboard','alerts','search']],
 ['Travail & Actifs',['work','sidehustle','business','owned','staff','logistics']],
 ['Finance & Marchés',['stock','crypto','estate','bank','accounts']],
 ['Stratégie & Monde',['world','holding','research','luxury','rank']],
 ['Système',['news','achievements','settings']]
];
tabs.push(['owned','Mes sociétés','▣'],['alerts','Centre d’alertes','!'],['search','Recherche globale','⌕']);
const panelSections=[['overview','Vue d’ensemble'],['pricing','Prix et implantation'],['upgrades','Investissements & ESG'],['finance','Compte et crédit']];
const estimateHTML=(cost,before,after)=>'<div class="detail"><span>Coût immédiat</span><span>'+exact(cost)+'</span><span>Solde après opération</span><span>'+exact(round(s.cash-cost))+'</span>'
 +'<span>Résultat avant</span><span>'+exact(before.net)+' / s</span><span>Résultat après</span><span>'+exact(after.net)+' / s</span>'
 +'<span>Variation nette</span><span>'+exact(after.net-before.net)+' / s</span><span>Revenus après</span><span>'+exact(after.revenue)+' / s</span><span>Charges après</span><span>'+exact(estExpense(after))+' / s</span></div>';
/* charges : champ expense, sinon salaires + frais fixes + impôt (résultat brut de businessFinance) — sans lui, « NaN € / s » */
const estExpense=f=>Number.isFinite(f.expense)?f.expense:(f.payroll||0)+(f.fixed||0)+(f.tax||0);
const secondsLabel=t=>!Number.isFinite(t)||t<=0?'Indéterminé':t>=3600?Math.ceil(t/3600)+' h':t>=60?Math.ceil(t/60)+' min':Math.ceil(t)+' s';
const canAnimate=()=>s.motion&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const counterState=new WeakMap();
function updateCounter(el,target,format=compact){
 const prev=counterState.get(el);
 counterState.set(el,target);
 if(prev===undefined||prev===target){el.textContent=format(target);return;}
 if(Math.abs(target-prev)>0.01){
  const cls=target>prev?'flash-up':'flash-down';
  // le reflow forcé ne sert qu'à relancer un flash encore affiché : inutile (et coûteux) quand il est déjà retombé
  if(el.classList.contains('flash-up')||el.classList.contains('flash-down')){el.classList.remove('flash-up','flash-down');void el.offsetWidth;}
  el.classList.add(cls);
  setTimeout(()=>el.classList.remove(cls),1400);
 }
 if(!canAnimate()){el.textContent=format(target);return;}
 /* gros écart : défilement plus long (chiffres-vivants.js) et éclat si la hausse dépasse 3 % */
 const rel=Math.abs(target-prev)/Math.max(Math.abs(prev),1), dur=rel>.02?900:rel>.002?550:280;
 if(target>prev&&rel>=.03&&typeof cvSurge==='function')cvSurge(el);
 const started=performance.now(), from=prev;
 const tick=now=>{
  const p=Math.min(1,(now-started)/dur);
  el.textContent=format(from+(target-from)*(1-(1-p)**3));
  if(p<1&&counterState.get(el)===target)requestAnimationFrame(tick);
  else el.textContent=format(target);
 };
 requestAnimationFrame(tick);
}
