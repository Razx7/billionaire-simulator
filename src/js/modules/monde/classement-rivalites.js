/* ================= Classement mondial et Rivalités : vues d'ensemble interactives ================= */
const RK_COL=['var(--green)','var(--red)','var(--gold)','var(--cyan)','#9aab81','#c78ae6'];
const RK_PROFILES=['Investisseur prudent','Spéculateur','Industriel','Entrepreneur technologique','Magnat immobilier','Financier offensif'];
let rk={log:0,sel:-2}, rv={sel:-2};
const rkWho=r=>r.i<0?s.profile.name||'Vous':rivalName(r.i);
function rkComposition(i){
 if(i<0){const v=liveValues();return [['Liquidités',s.cash+s.saving+(s.v4.livretA||0)],['Entreprises',v.business],['Immobilier',v.property],['Titres',v.market]];}
 const r=s.rivals[i];return [['Liquidités',r.cash],['Entreprises',r.biz],['Immobilier',r.estate],['Titres',r.equity]];
}
function rkDetail(R,sel){
 const r=R.find(x=>x.i===sel);if(!r)return '<h3>Choisis un concurrent</h3><p class="muted">Clique sur une barre du classement pour voir sa fortune, sa stratégie et ce qu’il possède.</p>';
 const comp=rkComposition(r.i), tot=Math.max(1,sum(comp,x=>Math.max(0,x[1]))), debt=r.i<0?totalDebt():s.rivals[r.i].debt, rank=R.indexOf(r)+1;
 const cols=['var(--green)','var(--gold)','#9aab81','var(--cyan)'];
 return '<h3>'+esc(rkWho(r))+(r.i<0?' <span class="pill">toi</span>':'')+'</h3><div class="dz-big">'+compact(r.value)+'</div><p class="muted">Rang n° '+rank+(r.i>=0?' · '+esc(rivalProfile(r.i)):'')+'</p>'
  +'<div class="rk-stack">'+comp.map((x,k)=>'<i style="width:'+(Math.max(0,x[1])/tot*100).toFixed(1)+'%;background:'+cols[k]+'" title="'+esc(x[0])+' : '+compact(x[1])+'"></i>').join('')+'</div>'
  +comp.map((x,k)=>'<div class="dz-row"><span class="dz-dot" style="background:'+cols[k]+'"></span><span>'+x[0]+'</span><b>'+compact(x[1])+'</b></div>').join('')
  +'<div class="dz-row"><span class="dz-dot" style="background:var(--red)"></span><span>Dettes</span><b>'+compact(debt)+'</b></div>'
  +(r.i>=0&&!s.rivals[r.i].failed&&s.holding?'<div class="actions">'+button('Racheter une filiale','rivalDeal',r.i,0)+button('Partenariat','rivalDeal',r.i,1)+'</div>':'')
  +(r.i>=0&&s.rivals[r.i].failed?'<p class="bad">Ce groupe est en liquidation.</p>':'');
}
function rkOverview(){
 const R=ranking().filter(r=>r.value>0||r.i<0), me=R.findIndex(r=>r.i===-1), w=worth(), max=Math.max(1,R[0].value);
 const above=me>0?R[me-1]:null, below=me<R.length-1?R[me+1]:null;
 const sc=v=>rk.log?Math.log10(Math.max(10,v))/Math.log10(Math.max(100,max)):v/max;
 const podium=[1,0,2].map(k=>{const r=R[k];if(!r)return '';const base=.6*(R[2]?R[2].value:0), h=R[0].value>base?34+110*(r.value-base)/(R[0].value-base):80;return '<button class="rk-pod p'+k+(r.i<0?' me':'')+'" data-action="rkSel" data-i="'+r.i+'" data-j="0"><span class="rk-medal">'+ico('medal',20).replace('<span','<span style="color:'+['#ffd88a','#cfd8e3','#d99a6c'][k]+'"')+'</span><b>'+esc(rkWho(r))+'</b><small>'+compact(r.value)+'</small><div class="rk-col" style="height:'+h.toFixed(0)+'px"></div></button>';}).join('');
 const showN=12, list=R.slice(0,showN), extra=me>=showN?[R[me]]:[];
 const bars=list.concat(extra).map(r=>{const rank=R.indexOf(r)+1, col=r.i<0?'var(--gold)':RK_COL[r.i%6];
  return (r===extra[0]?'<div class="rk-gap">…</div>':'')+'<button class="rk-row'+(r.i<0?' me':'')+(rk.sel===r.i?' cur':'')+'" data-action="rkSel" data-i="'+r.i+'" data-j="0"><span class="rk-n">'+rank+'</span><span class="rk-name">'+esc(rkWho(r))+'</span><div class="ov-track"><i style="width:'+Math.max(2,sc(r.value)*100).toFixed(1)+'%;background:'+col+'"></i></div><b>'+compact(r.value)+'</b></button>';}).join('');
 // histogramme par ordre de grandeur
 const vals=R.map(r=>r.value).filter(v=>v>0), lo=Math.floor(Math.log10(Math.max(1,Math.min(...vals)))), hi=Math.ceil(Math.log10(Math.max(...vals)+1)), bins=[];
 for(let k=lo;k<hi;k++)bins.push({k,n:vals.filter(v=>v>=Math.pow(10,k)&&v<Math.pow(10,k+1)).length,me:w>=Math.pow(10,k)&&w<Math.pow(10,k+1)});
 const mb=Math.max(1,...bins.map(b=>b.n));
 const hist='<div class="rk-hist">'+bins.map(b=>'<div class="rk-bin'+(b.me?' me':'')+'" title="'+b.n+' groupe'+(b.n>1?'s':'')+' entre '+compact(Math.pow(10,b.k))+' et '+compact(Math.pow(10,b.k+1))+'"><b>'+b.n+(b.me?' · toi':'')+'</b><i style="height:'+Math.max(4,b.n/mb*90)+'px"></i><small>'+compact(Math.pow(10,b.k))+'</small></div>').join('')+'</div>';
 // stratégies
 const strat=RK_PROFILES.map((nm,k)=>{const rs=s.rivals.map((r,i)=>[i,r]).filter(([i,r])=>i%6===k&&!r.failed);return {nm,k,n:rs.length,avg:rs.length?sum(rs,([,r])=>rivalValue(r))/rs.length:0,best:rs.length?Math.max(...rs.map(([,r])=>rivalValue(r))):0};});
 const smax=Math.max(1,...strat.map(x=>x.avg));
 const near=R.slice(Math.max(0,me-3),me+4);
 return '<div class="split section"><section class="card"><h2>Les marches du podium</h2><div class="rk-podium">'+podium+'</div></section>'
  +'<section class="card"><h2>Ta position</h2><div class="dz-big">n° '+(me+1)+' <small class="muted">sur '+R.length+'</small></div>'
  +(above?'<p>Pour passer <b>'+esc(rkWho(above))+'</b> (n° '+me+') : il te faut <b class="good">+'+compact(above.value-w)+'</b> ('+dzFr((above.value/Math.max(1,w)-1)*100,1)+' %).</p>':'<p class="good"><b>Tu es le n° 1 mondial.</b></p>')
  +(below?'<p>Le suivant, <b>'+esc(rkWho(below))+'</b>, est '+(below.value>0?'à '+compact(w-below.value)+' derrière toi ('+dzFr((1-below.value/Math.max(1,w))*100,1)+' %).':'sans fortune.'):'')+'</p>'
  +'<div class="rk-near">'+near.map(r=>'<div class="dz-row'+(r.i<0?' me':'')+'"><span>'+(R.indexOf(r)+1)+'. '+esc(rkWho(r))+'</span><b>'+compact(r.value)+'</b></div>').join('')+'</div></section></div>'
  +'<section class="card section"><div class="row"><h2>La course des fortunes</h2><div class="chart-tools">'+button('Échelle linéaire','rkScale',0,0,false,rk.log?'':'primary')+button('Échelle logarithmique','rkScale',1,0,false,rk.log?'primary':'')+'</div></div>'
  +'<div class="rk-race"><div class="rk-list">'+bars+'</div><div class="dz-detail" id="rkDetail">'+rkDetail(R,rk.sel)+'</div></div></section>'
  +'<div class="split section"><section class="card"><h2>Où te situes-tu ?</h2><p class="muted">Nombre de groupes par ordre de grandeur de fortune. Ta colonne est en doré.</p>'+hist+'</section>'
  +'<section class="card"><h2>Les stratégies des concurrents</h2>'+strat.map(x=>'<div class="ov-bar"><span>'+esc(x.nm)+' <small class="muted">('+x.n+')</small></span><div class="ov-track"><i style="width:'+Math.round(x.avg/smax*100)+'%;background:'+RK_COL[x.k]+'"></i></div><b>'+compact(x.avg)+'</b></div>').join('')+'<p class="muted">Fortune moyenne par type de concurrent actif.</p></section></div>'
  +'<h2 class="section">Tableau complet</h2>';
}
Object.assign(actions,{rkSel:i=>{rk.sel=(i|0)===-1&&i!==-1?-2:Number(i);render(true);},rkScale:k=>{rk.log=k?1:0;render(true);},rvSel:i=>{rv.sel=Number(i);render(true);}});
/* ---------- Rivalités : radar des concurrents ---------- */
function rvThreat(i,w){const v=rivalValue(s.rivals[i]);if(v<=0||s.rivals[i].failed)return 0;const prox=Math.exp(-Math.abs(Math.log10(v/Math.max(1,w)))*1.6);return clip(prox*(rivalRisk(i)/1.55)*(licensedRivals().includes(i)?1.25:1),0,1);}
function rvOverview(){
 const w=worth(), lic=licensedRivals();
 const rows=s.rivals.map((r,i)=>({i,v:rivalValue(r),risk:rivalRisk(i),th:rvThreat(i,w)})).filter(x=>x.v>0&&!s.rivals[x.i].failed);
 const W=640,H=300,L=70,R=14,T=14,B=34, X=v=>L+(W-L-R)*(clip(Math.log10(v/Math.max(1,w)),-2.5,2.5)+2.5)/5, Y=rk2=>T+(H-T-B)*(1-(rk2-.45)/1.2);
 let g='';
 for(const dx of [-2,-1,0,1,2])g+='<line x1="'+X(Math.pow(10,dx)*w)+'" x2="'+X(Math.pow(10,dx)*w)+'" y1="'+T+'" y2="'+(H-B)+'" class="'+(dx===0?'rv-me':'dz-grid')+'"/><text x="'+X(Math.pow(10,dx)*w)+'" y="'+(H-14)+'" text-anchor="middle" class="dz-axis">'+(dx===0?'toi':dx>0?'×'+Math.pow(10,dx):'÷'+Math.pow(10,-dx))+'</text>';
 for(const ay of [.55,1,1.55])g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(ay)+'" y2="'+Y(ay)+'" class="dz-grid"/><text x="4" y="'+(Y(ay)+3)+'" class="dz-axis">'+(ay<.8?'prudent':ay>1.3?'agressif':'moyen')+'</text>';
 g+=rows.sort((a,b)=>a.th-b.th).map(x=>{const r=4+Math.min(9,Math.max(0,Math.log10(x.v+1)-3)*1.2);return '<circle class="rv-b'+(rv.sel===x.i?' sel':'')+'" data-rv="'+x.i+'" cx="'+X(x.v).toFixed(1)+'" cy="'+(Y(x.risk)+((x.i*37)%11-5)).toFixed(1)+'" r="'+r.toFixed(1)+'" style="fill:'+('hsl('+Math.round((1-x.th)*125)+' 75% 55%)')+'" tabindex="0" role="button" aria-label="'+esc(rivalName(x.i))+'"/>';}).join('');
 const top=rows.slice().sort((a,b)=>b.th-a.th).slice(0,5), sel=rv.sel>=0?rows.find(x=>x.i===rv.sel):null;
 const detail=sel?'<h3>'+esc(rivalName(sel.i))+'</h3><p class="muted">'+esc(rivalProfile(sel.i))+(lic.includes(sel.i)?' · licencié (brevet)':'')+'</p>'+metrics([['Patrimoine',compact(sel.v)],['Écart avec toi',sel.v>=w*2?'×'+dzFr(sel.v/Math.max(1,w),sel.v/Math.max(1,w)<10?1:0):(sel.v>w?'+':'−')+Math.abs(Math.round((sel.v/Math.max(1,w)-1)*100))+' %'],['Agressivité',['prudent','moyen','agressif'][sel.risk<.8?0:sel.risk>1.3?2:1]],['Menace',Math.round(sel.th*100)+' / 100']])+(s.holding?'<div class="actions">'+button('Partenariat','rivalDeal',sel.i,1)+button('Racheter une filiale','rivalDeal',sel.i,0)+'</div>':''):'<h3>Radar des concurrents</h3><p class="muted">Chaque bulle est un concurrent actif. Plus elle est à droite, plus il est riche que toi ; plus elle est haute, plus son profil est agressif. Rouge : menace élevée. Survole ou clique une bulle.</p>';
 return '<section class="card section"><h2>Radar des rivaux</h2><div class="rv-grid"><div class="wm-wrap"><svg id="rvRadar" viewBox="0 0 '+W+' '+H+'" class="rv-svg" role="group" aria-label="Radar des concurrents">'+g+'</svg><div id="rvTip" class="wm-tip" hidden></div></div><div class="dz-detail">'+detail+'</div></div></section>'
  +'<div class="split section"><section class="card"><h2>Les plus menaçants</h2>'+(top.length?top.map(x=>'<button class="wm-rank" data-action="rvSel" data-i="'+x.i+'" data-j="0"><span>'+esc(rivalName(x.i))+'</span><div class="ov-track"><i style="width:'+Math.round(x.th*100)+'%;background:hsl('+Math.round((1-x.th)*125)+' 75% 55%)"></i></div><b>'+Math.round(x.th*100)+'</b></button>').join(''):'<p class="muted">Aucun concurrent actif.</p>')+'<p class="muted">La menace croise la proximité de leur fortune avec la tienne et leur agressivité.</p></section>'
  +'<section class="card"><h2>Ton bilan</h2>'+(()=>{const e=s.v4.x2.rivalry,tot=e.won+e.lost;return '<div class="dz-big">'+(tot?Math.round(e.won/tot*100)+' %':'—')+'</div><p class="muted">d’attaques repoussées ('+e.won+' sur '+tot+')</p>'+x6Bar(e.won,Math.max(1,tot),'good');})()+'</section></div>';
}
(function rvWire(){
 const V=byId('view');
 V.addEventListener('mouseover',e=>{
  const d=e.target.closest&&e.target.closest('circle.rv-b');if(!d)return;
  const i=Number(d.dataset.rv),tip=byId('rvTip');if(!tip||!s.rivals[i])return;
  const w=tip.parentElement.getBoundingClientRect(),b=d.getBoundingClientRect(), th=rvThreat(i,worth());
  tip.innerHTML='<b>'+esc(rivalName(i))+'</b><br>'+esc(rivalProfile(i))+'<br><small>'+compact(rivalValue(s.rivals[i]))+' · menace '+Math.round(th*100)+' / 100</small>';
  tip.hidden=false;tip.style.left=clip(b.left-w.left+b.width/2,70,w.width-70)+'px';tip.style.top=(b.top-w.top-8)+'px';
 });
 V.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('circle.rv-b')){const t=byId('rvTip');if(t)t.hidden=true;}});
 V.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('circle.rv-b');if(d)actions.rvSel(d.dataset.rv);});
 V.addEventListener('keydown',e=>{const d=e.target.closest&&e.target.closest('circle.rv-b');if(d&&(e.key==='Enter'||e.key===' ')){e.preventDefault();actions.rvSel(d.dataset.rv);}});
})();
uiActions('rkSel','rkScale','rvSel');
