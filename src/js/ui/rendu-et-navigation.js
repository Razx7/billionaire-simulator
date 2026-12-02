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
 const netCash=s.cash-(typeof lifeArrears==='function'?lifeArrears():0);
 updateCounter(byId('balance'),netCash);
 byId('balance').title=money(netCash)+(netCash!==s.cash?' (liquidités '+money(s.cash)+' − dette de vie)':'');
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
