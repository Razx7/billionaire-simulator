/* ===== Énergie : page « energy » (domaine Entreprises) — style css/99-energie.css =====
   Vitrine 3D animée de la centrale choisie (modeles-3d.js), jauge d'autonomie, bilan du jour, mix de production face à la
   consommation, détail de la consommation, 30 derniers jours, puis une carte par centrale (vignette 3D, chiffres, rentabilité, achat). */
const nrgFmt=v=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:v<10?1:0}).format(v);
const nrgMWh=v=>v>=1e6?nrgFmt(v/1e6)+' TWh':v>=1e3?nrgFmt(v/1e3)+' GWh':nrgFmt(v)+' MWh';
const nrgMW=v=>v>=1000?nrgFmt(v/1000)+' GW':nrgFmt(v)+' MW';
/* rentabilité estimée d'une unité de plus (€/jour de jeu) et délai de retour */
function nrgUnitValue(k,st){
 const t=NRG_T[k],mwh=t.mw*t.cf*24,P=st.P,usable=Math.max(0,st.demMWh-st.prodMWh);
 const inUse=Math.min(mwh,usable),extra=mwh-inUse;
 const gain=inUse*P*NRG_SAVE+extra*P*NRG_SELL-t.price*t.maint/NRG_Y-(t.fuel?mwh*P*t.fuel:0);
 return {gain,days:gain>0?t.price/gain:Infinity};
}
const nrgDelay=d=>!isFinite(d)?'jamais (perte)':d<=360?'≈ '+Math.max(1,Math.round(d))+' jours de jeu':'≈ '+nrgFmt(d/360)+' ans de jeu';
function nrgGauge(p){
 const r=58,c=2*Math.PI*r,v=Math.max(0,Math.min(1,p));
 return '<div class="nrg-gauge"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="'+r+'" class="nrg-g-bg"/>'
  +'<circle cx="70" cy="70" r="'+r+'" class="nrg-g-fg" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-v)).toFixed(1)+'" transform="rotate(-90 70 70)"/></svg>'
  +'<div class="nrg-g-t"><b>'+Math.round(v*100)+' %</b><small>autonomie</small></div></div>';
}
function nrgMix(st){
 const max=Math.max(st.prodMWh,st.demMWh,1),segs=st.prod.map((v,k)=>v>0?'<i style="width:'+(v/max*100).toFixed(2)+'%;background:'+NRG_T[k].col+'" title="'+esc(NRG_T[k].short+' : '+nrgMWh(v))+'"></i>':'').join('');
 return '<div class="nrg-mix"><div class="nrg-mix-bar">'+segs+'<span class="nrg-mix-dem" style="left:'+(st.demMWh/max*100).toFixed(2)+'%" title="Consommation"></span></div>'
  +'<div class="nrg-mix-leg">'+NRG_T.map((t,k)=>st.prod[k]>0?'<span><i style="background:'+t.col+'"></i>'+t.short+' '+nrgMWh(st.prod[k])+'</span>':'').join('')
  +'<span class="dem"><i></i>Consommation '+nrgMWh(st.demMWh)+'</span></div></div>';
}
function nrgHist(){
 const h=nrg().hist;if(h.length<2)return '<p class="muted">L’historique se remplit jour après jour dès ta première centrale.</p>';
 const W=600,H=120,m=Math.max(1,...h.map(x=>Math.max(x[0],x[1]))),bw=W/h.length;
 const bars=h.map((x,i)=>'<rect x="'+(i*bw+1).toFixed(1)+'" y="'+(H-x[0]/m*H).toFixed(1)+'" width="'+Math.max(1,bw-2).toFixed(1)+'" height="'+(x[0]/m*H).toFixed(1)+'" rx="2"/>').join('');
 const line=h.map((x,i)=>(i?'L':'M')+(i*bw+bw/2).toFixed(1)+' '+(H-x[1]/m*H).toFixed(1)).join('');
 return '<svg class="nrg-hist" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-label="Production et consommation des '+h.length+' derniers jours"><g class="nrg-h-bars">'+bars+'</g><path d="'+line+'" class="nrg-h-dem"/></svg>'
  +'<div class="nrg-mix-leg"><span><i class="p"></i>Production</span><span class="dem"><i></i>Consommation</span></div>';
}
function nrgCard(k,st){
 const t=NRG_T[k],e=nrg(),n=e.n[k],lock=nrgLocked(k),full=n>=t.max,u=nrg3dThumb(k),v=nrgUnitValue(k,st);
 const img=u?'<div class="nrg-th n3"><img src="'+esc(u)+'" alt="" draggable="false"></div>':'<div class="nrg-th"'+(nrg3dOk?' data-n3="'+k+'"':'')+'>'+svgIcon(NAV_ICONS.bolt,42)+'</div>';
 const w=k<2?'<span class="nrg-chip">Météo du jour ×'+nrgFmt(nrgWeather(k))+'</span>':'';
 return '<article class="nrg-card'+(lock?' locked':'')+(nrgView.sel===k?' sel':'')+'" style="--nc:'+t.col+'">'
  +'<button class="nrg-pick" data-action="nrgPick" data-i="'+k+'" aria-label="Voir '+esc(t.name)+' en 3D">'+img+'</button>'
  +'<div class="nrg-cb"><div class="nrg-ch"><h3>'+esc(t.name)+'</h3><span class="nrg-own">'+n+' / '+t.max+'</span></div>'
  +'<p class="muted">'+esc(t.txt)+'</p>'
  +'<div class="nrg-chips"><span class="nrg-chip">'+nrgMW(t.mw)+'</span><span class="nrg-chip">'+nrgMWh(t.mw*t.cf*24)+' / jour</span>'
  +'<span class="nrg-chip '+(t.esg<0?'bad':'good')+'">ESG '+(t.esg<0?'−':'+')+'</span>'+w+'</div>'
  +'<dl class="nrg-dl"><div><dt>Prix</dt><dd>'+compact(t.price)+'</dd></div><div><dt>Gain estimé</dt><dd class="'+(v.gain>0?'good':'bad')+'">'+compact(v.gain)+' / jour</dd></div><div><dt>Rentabilisée</dt><dd>'+nrgDelay(v.days)+'</dd></div></dl>'
  +(lock?'<p class="nrg-lock">'+svgIcon(NAV_ICONS.research||NAV_ICONS.bolt,16)+' Recherche requise : '+esc(techs[t.req][0])+'</p>'
   :'<div class="actions">'+button('Construire',  'nrgBuy',k,1,full||s.cash<t.price,'primary')+button('×5','nrgBuy',k,5,full||s.cash<t.price*Math.min(5,t.max-n))+button('Revendre','nrgSell',k,0,!n)+'</div>')
  +'</div></article>';
}
function energyPage(){
 if(!nrgOn())return heading('Énergie','Tes propres centrales électriques.')+'<div class="card"><p class="muted">Les centrales ne sont pas disponibles dans le mode « Simulation d’origine ».</p></div>';
 const st=nrgState&&nrgState.day===nrgDay()&&!nrgDirty?nrgState:nrgCalc(),e=nrg(),units=nrgUnits(),t=NRG_T[nrgView.sel];
 const tile=(l,v,c)=>'<div class="nrg-kpi"><small>'+l+'</small><b class="'+(c||'')+'">'+v+'</b></div>';
 const d=st.dem,dt=Math.max(1,d.total),part=(l,v)=>'<div class="nrg-part"><span>'+l+'</span><div><i style="width:'+(v/dt*100).toFixed(1)+'%"></i></div><b>'+compact(v)+'</b></div>';
 return heading('Énergie','Produis ta propre électricité : chaque MWh produit allège les frais d’énergie de tes sociétés, de tes fermes de minage et de tes labos d’IA (jusqu’à −60 %), le surplus est revendu au réseau. Une centrale compte pour 60 % de son prix dans ta fortune (sa valeur de revente).')
  +'<section class="nrg-hero">'
  +'<div class="nrg-stage"><canvas id="nrgStage" width="720" height="440" aria-label="Maquette 3D : '+esc(t.name)+'"></canvas>'
  +'<div class="nrg-stage-t" style="--nc:'+t.col+'"><b>'+esc(t.name)+'</b><small>'+nrgMW(t.mw)+' · '+e.n[nrgView.sel]+' en service · glisse pour tourner</small></div>'
  +'<div class="nrg-sel" role="tablist">'+NRG_T.map((x,k)=>'<button class="nrg-sel-b'+(k===nrgView.sel?' on':'')+'" data-action="nrgPick" data-i="'+k+'" style="--nc:'+x.col+'" aria-pressed="'+(k===nrgView.sel)+'">'+esc(x.short)+'</button>').join('')+'</div>'
  +(nrg3dOk?'':'<p class="nrg-nogl">Ton navigateur n’affiche pas la 3D (WebGL indisponible).</p>')+'</div>'
  +'<div class="nrg-side">'+nrgGauge(st.cover)
  +'<div class="nrg-kpis">'+tile('Production',nrgMWh(st.prodMWh)+' / j')+tile('Consommation',nrgMWh(st.demMWh)+' / j')
  +tile('Économie',compact(st.saved)+' / j','good')+tile('Revente',compact(st.sold)+' / j','good')
  +tile('Entretien et gaz','−'+compact(st.maint+st.fuel)+' / j','bad')+tile('Bilan net',compact(st.net)+' / j',st.net>=0?'good':'bad')+'</div>'
  +'<p class="nrg-wx"><span>Soleil ×'+nrgFmt(nrgWeather(0))+'</span><span>Vent ×'+nrgFmt(nrgWeather(1))+'</span><span>Prix '+compact(st.P)+' / MWh</span></p></div></section>'
  +'<div class="nrg-grid2"><section class="card"><h2>Mix électrique du jour</h2>'+(units?nrgMix(st):'<p class="muted">Aucune centrale pour l’instant : ta consommation est entièrement achetée au réseau ('+compact(d.total)+' par jour).</p>')
  +'<h3 class="nrg-sub">Ce que consomme ton groupe</h3>'+part('Sociétés',d.biz)+part('Minage',d.mine)+part('Labos d’IA',d.ai)+'</section>'
  +'<section class="card"><h2>30 derniers jours</h2>'+nrgHist()
  +'<p class="muted nrg-tot">Depuis le début : '+compact(e.saved)+' économisés · '+compact(e.sold)+' revendus · '+compact(e.cost)+' d’entretien et de gaz.</p></section></div>'
  +'<h2 class="nrg-title">Tes centrales</h2><div class="nrg-cards">'+NRG_T.map((x,k)=>nrgCard(k,st)).join('')+'</div>';
}
Object.assign(actions,{nrgPick:k=>{if(NRG_T[k]){nrgView.sel=k;render(true);}}});
uiActions('nrgPick');
pages.energy=energyPage;tabs.push(['energy','Énergie','⚡']);
{const hub=HUBS.find(h=>h[0]==='firms');if(hub){const i=hub[3].findIndex(x=>x[0]==='research');hub[3].splice(i<0?hub[3].length:i+1,0,['energy','Énergie']);}}
if(typeof TAB_ICON!=='undefined')TAB_ICON.energy='bolt';
