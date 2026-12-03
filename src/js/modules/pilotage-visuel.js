/* ---------- Pilotage visuel : chiffres clés, portefeuille, actualités, actions rapides ----------
   Illustrations : variables --img-* de css/95-images-pilotage.css (WebP intégrés). Injecté dans dashboardWow() par +pvBlocks(). */
const PV_MONTH=DAY*30;
/* frais de vie du mois (module carrière) : comptés dans les dépenses mensuelles du tableau de bord */
const pvLife=()=>{try{return x6LifeCost()*30;}catch(e){return 0;}};
const pvExp=v=>v.expense*PV_MONTH+pvLife();
function pvSpark(vals,col){
 if(vals.length<2)return '';
 let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo)hi=lo+1;
 const W=96,H=34,pts=vals.map((v,i)=>[i/(vals.length-1)*W,H-3-(H-6)*(v-lo)/(hi-lo)]),d=chPath(pts);
 return '<svg class="pv-spark" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="'+d+'L'+W+' '+H+'L0 '+H+'Z" style="fill:'+col+';opacity:.16"/><path d="'+d+'" style="fill:none;stroke:'+col+';stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/></svg>';
}
const PV_ICO={
 gem:'<path d="M6 4h12l4 5-10 12L2 9z"/><path d="M2 9h20M9 4l-2 5 5 12 5-12-2-5"/>',
 coins:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
 wallet:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l3-3h11v3M16 13h5"/>',
 city:'<path d="M4 21V8l6-3v16M10 21V3l10 4v14M2 21h20M13 9h3M13 13h3M13 17h3M6 11h2M6 15h2"/>'
};
const pvIco=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+PV_ICO[k]+'</svg>';
function pvKpiData(){
 const v=liveValues(), h=s.history.map(r=>r[1]), prev=h.length>30?h.at(-31):(h[0]||0), cur=h.at(-1)||v.net;
 return {v,h,ch:prev>1e3?(cur-prev)/prev:null};
}
function pvKpis(){
 const {v,h,ch}=pvKpiData();
 const K=[['gem','Fortune nette',v.net,'pvK0'],['coins','Revenus mensuels',v.revenue*PV_MONTH,'pvK1'],['wallet','Dépenses mensuelles',pvExp(v),'pvK2'],['city','Valorisation des entreprises',v.business,'pvK3']];
 const sub=[
  ch==null?'<small class="muted">en construction</small>':'<small class="'+(ch>=0?'good':'bad')+'">'+(ch>=0?'▲ ':'▼ ')+dzPct(ch).replace(/^[+−]\s?/,'')+' sur 30 jours</small>',
  '<small class="muted">'+compact(v.revenue)+' / s</small>',
  '<small class="muted">'+(pvLife()>0?'dont frais de vie '+compact(pvLife()):compact(v.expense)+' / s')+'</small>',
  '<small class="muted">'+s.businesses.filter(Boolean).length+' société'+(s.businesses.filter(Boolean).length>1?'s':'')+'</small>'];
 const col=['var(--cyan)','var(--green)','#c77dff','var(--gold)'];
 return '<div class="pv-kpis">'+K.map((k,i)=>'<article class="pv-kpi" style="--c:'+col[i]+'"><span class="pv-ico">'+pvIco(k[0])+'</span><div><small class="muted">'+k[1]+'</small><b id="'+k[3]+'">'+compact(k[2])+'</b>'+sub[i]+'</div>'+(i===0?pvSpark(h.slice(-60),col[0]):'')+'</article>').join('')+'</div>';
}
const PV_SECT=[
 [32,'<path d="M3 10l2-6h14l2 6M4 10v10h16V10M9 20v-6h6v6"/>'],
 [190,'<path d="M5 21V6l7-3v18M12 9l7 3v9M3 21h18M8 9h1M8 13h1M8 17h1"/>'],
 [215,'<path d="M3 21V11l6 4v-4l6 4V6h3v15zM6 21v-3M12 21v-3M18 9V4"/>'],
 [265,'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'],
 [150,'<path d="M4 20V10M10 20V5M16 20v-8M22 20H2M13 5l4-2 3 3"/>'],
 [120,'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>'],
 [8,'<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7M6 19a1.6 1.6 0 1 0 0-.01M17 19a1.6 1.6 0 1 0 0-.01"/>'],
 [340,'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11zM12 9v5M9.5 11.5h5"/>']
];
function pvBiz(){
 const all=s.businesses.map((b,i)=>b?[b,i,businessValue(b,i)]:null).filter(Boolean).sort((a,c)=>c[2]-a[2]), list=all.slice(0,4);
 const head='<div class="row"><h2>Ton portefeuille d’entreprises</h2>'+jump('Voir toutes mes entreprises →','owned')+'</div>';
 if(!list.length)return '<section class="card pv-card">'+head+'<p class="muted">Aucune société pour l’instant. Achète la première dans le catalogue : elle te versera des revenus passifs.</p><div class="actions">'+jump('Voir le catalogue','business',true)+'</div></section>';
 return '<section class="card pv-card">'+head+'<div class="pv-biz-grid">'
  +list.map(([b,i,val])=>{
   const f=businessFinance(b,i), sec=companies[i][2]%8, [hue,ico]=PV_SECT[sec], profit=(f.revenue-f.payroll-f.fixed-f.tax)*PV_MONTH, hp=Math.round(clip(100-(b.stress||0),0,100));
   const ret=f.revenue>0?(f.revenue-f.payroll-f.fixed-f.tax)/f.revenue:0;
   return '<button class="pv-biz" data-action="focusFirm" data-i="'+i+'" style="--h:'+hue+'"><span class="pv-biz-art s'+sec+'" aria-hidden="true"><em>Niv. '+(b.level||1)+'</em></span>'
    +'<span class="pv-biz-id"><i class="pv-logo"><svg viewBox="0 0 24 24" aria-hidden="true">'+ico+'</svg></i><strong>'+esc(businessName(b,i))+'</strong></span>'
    +'<small class="muted">Profit mensuel</small><span class="pv-biz-profit"><b class="'+(profit>=0?'good':'bad')+'">'+compact(profit)+'</b><small class="'+(ret>=0?'good':'bad')+'" title="Marge : profit rapporté au chiffre d’affaires">'+(ret>=0?'▲ ':'▼ ')+fmtFr(Math.abs(ret)*100,1)+' % de marge</small></span>'
    +'<span class="pv-biz-health"><span class="pv-bar" title="État de la société (100 − stress)"><i style="width:'+hp+'%"></i></span><small>'+hp+' %</small></span></button>';
  }).join('')+'</div>'+(all.length>4?'<p class="muted pv-more">+ '+(all.length-4)+' autre'+(all.length>5?'s':'')+' société'+(all.length>5?'s':'')+' dans « Mes entreprises ».</p>':'')+'</section>';
}
function pvNews(){
 const items=s.log.slice(-4).reverse();
 return '<section class="card pv-card"><div class="row"><h2>Actualités récentes</h2>'+jump('Voir tout →','news')+'</div>'
  +(items.length?'<ul class="pv-news">'+items.map(e=>{const [ic,h]=pvNewsKind(e[1]);return '<li style="--h:'+h+'"><span class="pv-thumb t-'+ic+'" aria-hidden="true">'+pvI(ic)+'</span><div><small class="muted">'+pvAgo(e[0])+'</small><p>'+esc(e[1])+(e[2]?' <span class="muted">'+esc(e[2])+'</span>':'')+'</p></div></li>';}).join('')+'</ul>':'<p class="muted">Rien à signaler pour le moment.</p>')+'</section>';
}
function pvActions(){
 const q=(label,k,ic,cls)=>'<button class="pv-q '+(cls||'')+'" data-action="go" data-i="'+tabIndex(k)+'">'+pvI(ic)+'<span>'+label+'</span></button>';
 return '<section class="card pv-card"><h2>Actions rapides</h2><div class="pv-quick">'
  +q('Investir en Bourse','stock','chart','main')+q('Créer une entreprise','business','building')+q('Recruter du personnel','staff','users')+q('Emprunter à la banque','bank','bank')+q('Lancer une recherche','research','rocket','violet')+'</div></section>';
}
function pvBlocks(){return pvKpis()+'<div class="pv-split">'+pvChart()+pvNews()+'</div><div class="pv-split pv-split2">'+pvBiz()+pvActions()+'</div>';}
function pvLive(){
 const {v}=pvKpiData(), set=(id,x)=>{const e=byId(id);if(e&&e.textContent!==x)e.textContent=x;};
 set('pvK0',compact(v.net));set('pvK1',compact(v.revenue*PV_MONTH));set('pvK2',compact(pvExp(v)));set('pvK3',compact(v.business));
}
