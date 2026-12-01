/* === FACTORIO-LITE VISUAL SUPPLY CHAIN === */

Object.assign(actions,{
 country:i=>{selectedCountry=i;render();},
 focusFirm:i=>{activeCompany=i;listingMode='owned';navigate(tabIndex('business'));}
});
function seriesData(){
 if(tab==='stock'||tab==='crypto'){
  const m=s.market[marketIndex], candles=m.candles.slice(-periodLength);
  if(s.candle&&candles.length)return {candles,format:money};
  return {points:m.history.slice(-periodLength).map((value,i)=>[i,value]),format:money};
 }
 const source=tab==='accounts'?s.samples:s.history;
 return {points:source.slice(-periodLength).map(row=>[row[0],row[financeMetric]??row[1]]),format:tab==='accounts'&&financeMetric===5?number.format:compact};
}
plot=function(){
 const canvas=$('view').querySelector('canvas');
 if(!canvas)return;
 const {points=[],candles,format}=seriesData();
 const dpr=Math.max(1,window.devicePixelRatio||1), width=Math.max(180,canvas.clientWidth), height=215;
 canvas.width=width*dpr;canvas.height=height*dpr;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
 const count=candles?candles.length:points.length;
 if(count<2)return;
 const low=candles?Math.min(...candles.map(c=>c[2])):Math.min(...points.map(p=>p[1]));
 const high=candles?Math.max(...candles.map(c=>c[1])):Math.max(...points.map(p=>p[1]));
 const span=high-low||1, left=14, right=width-14, top=18, bottom=height-26, x=i=>left+i/(count-1)*(right-left), y=v=>bottom-(v-low)/span*(bottom-top);
 const style=getComputedStyle(document.body);
 const lineCol=style.getPropertyValue('--line').trim()||'#283c35';
 const goldCol=style.getPropertyValue('--gold').trim()||'#e9c47d';
 const greenCol=style.getPropertyValue('--green').trim()||'#6ee5ae';
 const redCol=style.getPropertyValue('--red').trim()||'#ff9c9c';
 const mutedCol=style.getPropertyValue('--muted').trim()||'#9eb2a9';
 ctx.strokeStyle=lineCol;for(let g=0;g<4;g++){const py=top+g*(bottom-top)/3;ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(right,py);ctx.stroke();}
 if(candles){
  const w=Math.max(2,(right-left)/count*.56);
  candles.forEach(([o,hi,lo,c],i)=>{
   const px=x(i), up=c>=o;ctx.strokeStyle=ctx.fillStyle=up?greenCol:redCol;
   ctx.beginPath();ctx.moveTo(px,y(lo));ctx.lineTo(px,y(hi));ctx.stroke();
   ctx.fillRect(px-w/2,y(Math.max(o,c)),w,Math.max(2,Math.abs(y(o)-y(c))));
  });
 }else{
  const up=points.at(-1)[1]>=points[0][1];ctx.strokeStyle=up?greenCol:redCol;ctx.lineWidth=2.4;
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(x(i),y(p[1])):ctx.moveTo(x(i),y(p[1])));ctx.stroke();
 }
 ctx.fillStyle=mutedCol;ctx.font='12px system-ui';ctx.fillText(format(high),18,13);ctx.fillText(format(low),18,height-7);
 const hint=$('view').querySelector('.hint');
 if(chartCursor===null){hint.hidden=true;return;}
 const index=clip(chartCursor,0,count-1), px=x(index), val=candles?candles[index][3]:points[index][1], py=y(val);
 ctx.strokeStyle=goldCol;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(px,top);ctx.lineTo(px,bottom);ctx.stroke();
 ctx.fillStyle=goldCol;ctx.beginPath();ctx.arc(px,py,4.2,0,Math.PI*2);ctx.fill();
 hint.hidden=false;hint.textContent=candles?'O '+format(candles[index][0])+' · C '+format(val)+' · V '+number.format(candles[index][4]):format(val);
};
function refreshLive(){
 const values=liveValues();
 for(const el of $('view').querySelectorAll('[data-live]')){
  const key=el.dataset.live;
  if(key in values){
   updateCounter(el,values[key]);
   el.classList.toggle('bad',values[key]<0);
  }
 }
 const quote=$('live-quote');if(quote)updateCounter(quote,s.market[marketIndex].price,money);
 const work=$('view').querySelector('[data-work]');if(work)work.textContent=s.xp+' missions terminées';
 const live=$('job-live');if(live&&((s.job?.end??null)!==renderedJob||s.job)){renderedJob=s.job?.end??null;live.innerHTML=jobStatus();}
 if(['dashboard','stock','crypto','accounts'].includes(tab))plot();
 if(tab==='dashboard')dzLive();
}
function handleChange(target){
 if(target.id==='catalogSearch'){catalogFilter=target.value;listingPage=0;render(true);}
 else if(target.id==='listingMode'){listingMode=target.value;listingPage=0;render();}
 else if(target.id==='newSlot'){gotoSlot(SLOTS.indexOf(target.value),false);}
 else if(target.id==='mineCoin'){s.mineCoin=target.value==='auto'?'auto':Number(target.value);render();if(session)save();}
 else if(target.id==='themeSelect'){
  applyTheme(target.value);
  writeThemePreference(s.theme);
  header();
  if(session)save();
 }
 else if(target.id==='newMode'){$('sandboxCash').closest('label').hidden=target.value!=='sandbox';}
 else if(target.id==='newCountry'||target.id==='firmCountry'||target.id==='estateCountry'||target.id==='worldCountry'){selectedCountry=Number(target.value);render();}
 else if(target.id==='financeMetric'){financeMetric=Number(target.value);render();}
 else if(target.id==='speed'&&canWrite()){s.speed=Number(target.value);save();}
 else if(['motion','compactUI','notifications','sound'].includes(target.id)&&canWrite()){s[target.id]=target.checked;save();render();}
 else if(target.id==='tradeQty'||target.id==='tradeTarget')updateOrderCost();
}
function updateOrderCost(){
 const target=$('order-cost');if(!target)return;
 const qty=Number(val('tradeQty')), price=Number(val('tradeTarget'))||s.market[marketIndex].price;
 target.textContent=qty>0?'Coût d’achat estimé : '+exact(marketOrderCost(marketIndex,qty,price)):'';
}
function wireV2(){
 const chartIndex=(canvas,clientX)=>{
  const {points=[],candles}=seriesData(), count=candles?candles.length:points.length, rect=canvas.getBoundingClientRect();
  return count>1?Math.round(clip((clientX-rect.left)/rect.width,0,1)*(count-1)):null;
 };
 $('view').addEventListener('input',e=>{if(['catalogSearch','tradeQty','tradeTarget'].includes(e.target.id))handleChange(e.target);});
 $('view').addEventListener('pointermove',e=>{
  const canvas=e.target.closest('canvas');if(!canvas)return;
  chartHover=true;chartCursor=chartIndex(canvas,e.clientX);plot();
 });
 $('view').addEventListener('pointerout',e=>{if(e.target.closest('canvas')){chartHover=false;chartCursor=null;plot();}});
 $('view').addEventListener('keydown',e=>{
  if(e.target.matches('circle[data-country]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectedCountry=Number(e.target.dataset.country);render();}
  const canvas=e.target.closest('canvas');if(!canvas)return;
  const {points=[],candles}=seriesData(), count=candles?candles.length:points.length;if(count<2)return;
  if(e.key==='ArrowLeft'){e.preventDefault();chartCursor=Math.max(0,(chartCursor??count-1)-1);plot();}
  if(e.key==='ArrowRight'){e.preventDefault();chartCursor=Math.min(count-1,(chartCursor??0)+1);plot();}
 });
 $('view').addEventListener('click',e=>{const c=e.target.closest('circle[data-country]');if(c){selectedCountry=Number(c.dataset.country);render();}});
 window.addEventListener('keydown',e=>{
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  if(e.key===' '&&session){e.preventDefault();syncTime(false);dispatch('pause');}
  if(e.altKey&&e.key==='1'){e.preventDefault();navigate(tabIndex('dashboard'));}
  if(e.altKey&&e.key==='2'){e.preventDefault();navigate(tabIndex('work'));}
  if(e.altKey&&e.key.toLowerCase()==='r'){e.preventDefault();navigate(tabIndex('research'));}
 });
}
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
 +'<span>Variation nette</span><span>'+exact(after.net-before.net)+' / s</span><span>Revenus après</span><span>'+exact(after.revenue)+' / s</span><span>Charges après</span><span>'+exact(after.expense)+' / s</span></div>';
const secondsLabel=t=>!Number.isFinite(t)||t<=0?'Indéterminé':t>=3600?Math.ceil(t/3600)+' h':t>=60?Math.ceil(t/60)+' min':Math.ceil(t)+' s';
const canAnimate=()=>s.motion&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const counterState=new WeakMap();
function updateCounter(el,target,format=compact){
 const prev=counterState.get(el);
 counterState.set(el,target);
 if(prev===undefined||prev===target){el.textContent=format(target);return;}
 if(Math.abs(target-prev)>0.01){
  const cls=target>prev?'flash-up':'flash-down';
  el.classList.remove('flash-up','flash-down');
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(()=>el.classList.remove(cls),450);
 }
 if(!canAnimate()){el.textContent=format(target);return;}
 const started=performance.now(), from=prev;
 const tick=now=>{
  const p=Math.min(1,(now-started)/280);
  el.textContent=format(from+(target-from)*(1-(1-p)**3));
  if(p<1&&counterState.get(el)===target)requestAnimationFrame(tick);
  else el.textContent=format(target);
 };
 requestAnimationFrame(tick);
}
function companyDetailPanel(i){
 const b=s.businesses[i];if(!b)return '';
 const o=b.office, f=businessFinance(b,i), upCost=upgradePrice(b,i), up=businessFinance({...b,level:b.level+1},i);
 const suppliers=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&stage(k)<stage(i)).map(([k,q])=>[k,businessName(q,k)]);
 const same=s.businesses.map((q,k)=>[k,q]).filter(([k,q])=>q&&k!==i&&k%companyCatalog.length===i%companyCatalog.length).map(([k,q])=>[k,businessName(q,k)]);
 const section=companyTab==='overview'?metrics([['Chiffre d’affaires / s',exact(f.revenue)],['Salaires / s',exact(f.payroll)],['Charges fixes / s',exact(f.fixed)],['Impôts / s',exact(f.tax)],['Bénéfice net / s',exact(f.net)],['Valeur estimée',exact(businessValue(b,i))],['Trésorerie professionnelle',exact(o.capital)],['Crédit professionnel',exact(o.loan)],['Effectif',b.staff.length+' / '+maxTeam(b)],['Réputation',Math.round(reputation(b))+' / 100'],['Stress',Math.round(b.stress)+' / 100'],['Clients / s',f.clients]])
  +'<div class="actions">'+button('Développer · '+exact(upCost),'upgrade',i,0,b.level>=20||s.t<permitSeconds(upCost),'primary')+button('Gérer les salariés','team',i)+button('Vendre la société','sellBusiness',i)+(hasRole(b,6)?button(b.automation?'Arrêter l’auto-développement':'Auto-développement','bizAuto',i):'')+'</div>'
  +'<details class="section"><summary>Estimation avant amélioration</summary>'+estimateHTML(upCost,{net:f.net,revenue:f.revenue,expense:f.payroll+f.fixed+f.tax},{net:up.net,revenue:up.revenue,expense:up.payroll+up.fixed+up.tax})+'</details>'
 :companyTab==='pricing'?'<div class="form-row">'+entry('Nom commercial','officeName',o.name,'text','maxlength="45"')+entry('Coefficient de prix','officePrice',o.price,'number','min=".65" max="1.55" step=".01"')+chooseCountry('officeCountry',o.country)
  +select('Exportation','officeExport',[[-1,'Marché national'],...positionOptions],o.exportTo)+select('Fournisseur interne','supplier',[[-1,'Marché externe'],...suppliers],o.supplier)+'</div><div class="actions">'+button('Appliquer la stratégie','configure',i,0,false,'primary')+'</div>'
 :companyTab==='upgrades'?'<div class="actions">'+companyDecision.map(([label,key,share,limit],j)=>button(label+' · '+o[key]+'/'+limit,'decision',i,j,o[key]>=limit)).join('')+button(o.efficient?'Frais optimisés':'Optimiser les frais','lean',i,0,o.efficient)+button(o.green?'Transition verte active':'Transition verte (ESG)','greenInvest',i,0,o.green)+'</div>'
  +'<div class="grid section">'+companyDecision.map(([label,key,,limit],j)=>o[key]<limit?'<article class="card"><h3>'+label+'</h3>'+estimateHTML(decisionCost(i,j),{net:f.net,revenue:f.revenue,expense:f.payroll+f.fixed+f.tax},businessFinance({...b,office:{...o,[key]:o[key]+1}},i))+'</article>':'').join('')+'</div>'
 :entry('Montant à transférer','officeAmount',100,'number','min=".01" step=".01"')+'<div class="actions">'+button('Alimenter la société','officeTransfer',i,1)+button('Transférer au groupe','officeTransfer',i,0)+button('Contracter un crédit','officeLoan',i,0,!!o.loan)+button('Rembourser le crédit','officeRepay',i,0,!o.loan)+'</div>'
  +(s.holding&&same.length?'<div class="section">'+select('Filiale du même secteur','mergeTarget',same,same[0][0])+button('Fusionner les deux sociétés','merge',i)+'</div>':'');
 return '<section class="card section panel-v3" id="company-panel"><div class="row"><h2>'+esc(businessName(b,i))+' · '+countryLabel(o.country)+'</h2>'+button('Fermer le panneau','closeCompany')+'</div><div class="actions">'+panelSections.map(([key,label],idx)=>button(label,'companyTab',idx,0,false,companyTab===key?'primary':'')).join('')+'</div>'+section+'</section>';
}
function alertsPage(){
 const unread=Math.max(0,s.log.length-alertSeen);
 const risky=s.businesses.map((b,i)=>b&&businessFinance(b,i).net<0?[b,i]:null).filter(Boolean);
 const disrupt=activeDisruption();
 return heading('Centre d’alertes',unread+' notification(s) récente(s) depuis la dernière consultation.')
  +'<div class="card row">'+button('Marquer comme lu','markAlerts',0,0,unread===0,'primary')+jump('Journal économique','news')+'</div>'
  +(disrupt?'<div class="card section" style="border-color:var(--red)"><h2>Incident logistique en cours</h2><p>'+esc(disrupt.label)+' ('+(disrupt.until-s.t)+' s restantes).</p>'+jump('Voir la chaîne logistique','logistics')+'</div>':'')
  +(risky.length?'<div class="card section"><h2>Sociétés en déficit</h2>'+risky.map(([b,i])=>'<p>'+esc(businessName(b,i))+' · '+exact(businessFinance(b,i).net)+' / s '+button('Ouvrir','focusFirm',i)+'</p>').join('')+'</div>':'')
  +'<div class="card section"><h2>Flux des événements</h2>'+[...s.log].reverse().slice(0,30).map(([t,title,body],k)=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+' · '+t+' s'+(s.log.length-1-k>=alertSeen?' · Nouveau':'')+'</small><h3>'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join('')+'</div>';
}
Object.assign(pages,{home:homeV2,dashboard:dashboardV2,work:workV2,sidehustle:sideHustlePage,business:businessCatalogV3,owned:ownedCompaniesPage,staff:employeePageV3,stock:()=>marketV2(false),crypto:()=>marketV2(true),estate:estateV2,bank:bankV2,research:labV2,luxury:luxuryV2,rank:rankingV2,news:newsV2,achievements:achievementV2,settings:settingsV2,world:worldPage,holding:holdingsPage,accounts:accountingPage,logistics:supplyPage,alerts:alertsPage,search:searchCenter});
Object.assign(actions,{
 companyPanel:i=>{activeCompany=i;companyTab='overview';render();$('company-panel')?.scrollIntoView({behavior:'smooth'});},
 closeCompany:()=>{activeCompany=-1;render();},
 companyTab:i=>{companyTab=panelSections[i]?.[0]||'overview';render();},
 hrFocus:j=>{hrOpen=j;render();},
 hrClose:()=>{hrOpen=-1;render();},
 hrSelectAll:()=>{const b=s.businesses[staffIndex];if(b){b.staff.forEach((_,j)=>hrSelection.add(j));render();}},
 hrClear:()=>{hrSelection.clear();render();},
 hrBatch:(i,op)=>{
  const b=getBusiness(i), base=companies[i].price;let count=0;
  for(const j of [...hrSelection].sort((a,c)=>c-a)){
   const e=b.staff[j];if(!e)continue;
   if(op===0&&e.skill<5&&spend(base*.085*e.skill)){e.skill++;e.happy=Math.min(100,e.happy+7);count++;}
   if(op===1&&e.raise<5){e.raise++;e.happy=Math.min(100,e.happy+10);count++;}
   if(op===2){b.staff.splice(j,1);hrSelection.delete(j);count++;}
  }
  if(!count)throw Error('Aucune opération applicable à la sélection.');
  notice(count+' salarié(s) mis à jour.','good');
 },
 recruitQty:n=>{recruitMulti=n;render();},
 recruitToggle:(i,j)=>{
  const b=getBusiness(i), count=Math.min(recruitMulti,maxTeam(b)-b.staff.length);
  if(count<=0)throw Error('Aucun poste libre.');
  for(let k=0;k<count;k++)actions.hire(i,j);
 },
 collapseNav:()=>{navCompact=!navCompact;document.body.classList.toggle('nav-compact',navCompact);byId('nav').innerHTML=navLayout();},
 markAlerts:()=>{alertSeen=s.log.length;render();},
 searchPage:d=>{searchPage=Math.max(0,searchPage+d);render();}
});
const prevNav=navigate, prevChange=handleChange;
navigate=function(index){
 if(tabs[index]?.[0]==='alerts')alertSeen=s.log.length;
 {const id=tabs[index]?.[0],h=id&&hubOfTab(id);if(h)hubLast[h[0]]=id;}
 prevNav(index);
 byId('nav').innerHTML=navLayout();
};
handleChange=function(target){
 if(target.id==='fleetFilter'){fleetFilter=target.value;render();return;}
 if(target.id==='globalSearchInput'){searchQuery=target.value;searchPage=0;render(true);return;}
 if(target.dataset?.hr!==undefined){const idx=Number(target.dataset.hr);if(target.checked)hrSelection.add(idx);else hrSelection.delete(idx);render();return;}
 prevChange(target);
};
$('view').addEventListener('input',e=>{if(e.target.id==='globalSearchInput')handleChange(e.target);});
