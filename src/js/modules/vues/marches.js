/* ================= Marchés : vue d'ensemble interactive ================= */
let mk={mode:0};
const MK_COL=['var(--gold)','var(--green)','var(--cyan)','#c78ae6','#ff9f43','#9aab81','#7fc9e6','#f06595'];
const mkChg=i=>{const m=s.market[i];if(!m||!m.history||m.history.length<2)return 0;const p=m.price/(m.history.at(-2)||m.price)-1;return Number.isFinite(p)?p:0;};
const mkBg=c=>{const a=Math.round(18+62*Math.min(1,Math.abs(c)/.06));return 'color-mix(in srgb,'+(c>=0?'var(--green)':'var(--red)')+' '+a+'%,var(--panel))';};
const mkKind=d=>d.kind?({etf:'ETF',bond:'Obligations',index:'Indice'}[d.kind]||String(d.kind)):sectors[d.sector];
function mkSpark(i,w=120,h=34){
 const hs=s.market[i].history.slice(-40);if(hs.length<2)return '';
 const lo=Math.min(...hs),hi=Math.max(...hs),sp=hi-lo||1, up=hs.at(-1)>=hs[0];
 const pts=hs.map((v,k)=>[k/(hs.length-1)*w,h-3-(v-lo)/sp*(h-7)]), e=pts.at(-1);
 return '<svg class="mk-spark" viewBox="0 0 '+w+' '+h+'" aria-hidden="true" style="color:'+(up?'var(--green)':'var(--red)')+'"><path d="'+chArea(pts,h)+'" fill="currentColor" opacity=".14"/><path d="'+chPath(pts)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+chF(e[0])+'" cy="'+chF(e[1])+'" r="2.6" fill="currentColor"/></svg>';
}
function mkDonut(slices,total,label='investi'){
 const R=55, C=2*Math.PI*R, gap=slices.length>1?3:0;let off=0,g='<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="15" opacity=".45"/>';
 slices.forEach((x,k)=>{const len=x[1]/total*C, vis=Math.max(.5,len-gap);g+='<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+MK_COL[k%MK_COL.length]+'" stroke-width="15" stroke-linecap="butt" class="mk-seg" stroke-dasharray="'+vis.toFixed(2)+' '+(C-vis).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 70 70)"><title>'+esc(x[0])+' : '+compact(x[1])+' ('+Math.round(x[1]/total*100)+' %)</title></circle>';off+=len;});
 return '<svg class="mk-donut" viewBox="0 0 140 140" role="img" aria-label="Répartition du portefeuille">'+g+'<text x="70" y="68" text-anchor="middle" class="mk-dn">'+compact(total)+'</text><text x="70" y="84" text-anchor="middle" class="mk-ds">'+esc(label)+'</text></svg>';
}
function mkOverview(crypto,eligible){
 const pos=eligible.filter(k=>s.hold[k].qty+s.hold[k].stake>0).map(k=>({k,v:positionValue(s.hold[k],k),b:s.hold[k].basis,chg:mkChg(k)}));
 const total=sum(pos,x=>x.v), basis=sum(pos,x=>x.b), perf=total-basis;
 const withPerf=pos.filter(x=>x.b>0).map(x=>({...x,p:(x.v-x.b)/x.b})).sort((a,b)=>b.p-a.p);
 const list=eligible.filter(k=>mk.mode===0||(mk.mode===1&&s.hold[k].qty+s.hold[k].stake>0)||(mk.mode===2&&s.watch.includes(k)));
 const heat=list.length?'<div class="mk-heat" id="mkHeat">'+list.map(k=>{const c=mkChg(k),d=assets[k],held=s.hold[k].qty+s.hold[k].stake>0;return '<button class="mk-tile'+(held?' held':'')+(k===marketIndex?' cur':'')+'" data-action="selectAsset" data-i="'+k+'" data-j="0" data-k="'+k+'" style="background:'+mkBg(c)+'" title="'+esc(assetName(k)+' · '+money(s.market[k].price)+' · '+dzPct(c))+'"><b>'+esc(d.ticker)+'</b><small>'+dzPct(c)+'</small></button>';}).join('')+'</div>':'<p class="muted">Rien à afficher pour ce filtre.</p>';
 const movers=eligible.map(k=>[k,mkChg(k)]).sort((a,b)=>b[1]-a[1]);
 const mv=(arr,cls)=>arr.map(([k,c])=>'<div class="dz-row"><span>'+button(assetName(k),'selectAsset',k)+'</span><b class="'+cls+'">'+dzPct(c)+'</b></div>').join('');
 let slices=[];
 if(crypto)slices=pos.map(x=>[assetName(x.k),x.v]);
 else{const by={};for(const x of pos){const l=mkKind(assets[x.k]);by[l]=(by[l]||0)+x.v;}slices=Object.entries(by);}
 slices.sort((a,b)=>b[1]-a[1]);
 if(slices.length>7){const rest=sum(slices.slice(7),x=>x[1]);slices=slices.slice(0,7).concat([['Autres',rest]]);}
 const spark=pos.sort((a,b)=>b.v-a.v).slice(0,8).map(x=>'<article class="card mk-pos">'+'<div class="row"><b>'+button(assetName(x.k),'selectAsset',x.k)+'</b><span class="'+((x.v-x.b)>=0?'good':'bad')+'">'+(x.b>0?dzPct((x.v-x.b)/x.b):'—')+'</span></div>'+mkSpark(x.k)
  +'<div class="row"><small class="muted">Valeur</small><b>'+compact(x.v)+'</b></div><div class="mk-share"><i style="width:'+Math.round(x.v/Math.max(1,total)*100)+'%"></i></div></article>').join('');
 return '<div class="tiles">'+tile('Valeur du portefeuille',compact(total))+tile('Performance latente',(perf>=0?'+':'−')+compact(Math.abs(perf)),perf<0?'bad':perf>0?'good':'')
  +tile('Meilleure position',withPerf.length?esc(assetName(withPerf[0].k))+' '+dzPct(withPerf[0].p):'—','good')+tile('Pire position',withPerf.length?esc(assetName(withPerf.at(-1).k))+' '+dzPct(withPerf.at(-1).p):'—',withPerf.length&&withPerf.at(-1).p<0?'bad':'')+'</div>'
  +'<section class="card section"><div class="row"><h2>Carte du marché</h2><div class="chart-tools">'+[['Tout',0],['Mes positions',1],['Favoris',2]].map(([l,m])=>button(l,'mkMode',m,0,false,mk.mode===m?'primary':'')).join('')+'</div></div>'
  +'<p class="muted">Chaque case est un actif : vert quand il monte, rouge quand il baisse (variation de la dernière séance), contour doré si tu en détiens. Clique pour ouvrir l’actif et passer un ordre.</p>'+heat+'</section>'
  +'<div class="split section"><section class="card"><h2>Plus fortes variations</h2><div class="mk-mov"><div><h3 class="good">Hausses</h3>'+mv(movers.slice(0,5),'good')+'</div><div><h3 class="bad">Baisses</h3>'+mv(movers.slice(-5).reverse(),'bad')+'</div></div></section>'
  +'<section class="card"><h2>Répartition</h2>'+(total>0?'<div class="mk-alloc">'+mkDonut(slices,total)+'<div>'+slices.map((x,k)=>'<div class="dz-row"><span class="dz-dot" style="background:'+MK_COL[k%MK_COL.length]+'"></span><span>'+esc(x[0])+'</span><b>'+Math.round(x[1]/total*100)+' %</b></div>').join('')+'</div></div>':'<div class="dz-empty"><strong>Aucune position pour l’instant.</strong><p class="muted">Choisis un actif sur la carte ci-dessus, puis achète-le : ta répartition apparaîtra ici.</p></div>')+'</section></div>'
  +(pos.length?'<h2 class="section">Mes positions principales</h2><div class="grid">'+spark+'</div>':'');
}
Object.assign(actions,{mkMode:m=>{mk.mode=clip(m|0,0,2);render(true);}});
function mkLive(){
 if(tab!=='stock'&&tab!=='crypto')return;
 const h=byId('mkHeat');if(!h)return;
 for(const t of h.querySelectorAll('.mk-tile')){
  const k=Number(t.dataset.k);if(!s.market[k])continue;
  const c=mkChg(k),bg=mkBg(c);if(t.dataset.bg!==bg){t.dataset.bg=bg;t.style.background=bg;}const sm=t.querySelector('small'),p=dzPct(c);if(sm&&sm.textContent!==p)sm.textContent=p;
 }
}
setInterval(mkLive,2000);
uiActions('mkMode');
