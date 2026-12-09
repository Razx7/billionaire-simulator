/* ---------- Pilotage : graphique « Performance financière » (fortune + revenus), actualités illustrées, actions rapides, accents du bandeau ----------
   État : s.v4.pv.rev = [[t, revenu mensuel], …] (≤240 relevés quotidiens, comme s.history). Assaini par ensurePv(). Aucun rng(). */
let pvChecked=null;
const PV_KEY='billionaire-pv-v1', PV_RANGES=[['1M',30],['3M',90],['6M',180],['Tout',240]];
const pvPref=(()=>{let r=90;try{const j=JSON.parse(localStorage.getItem(PV_KEY)||'{}');if(PV_RANGES.some(x=>x[1]===j.range))r=j.range;}catch{}return {range:r};})();
function ensurePv(){
 if(!pvChecked)pvChecked=new WeakSet();
 const v=s.v4;
 if(v.pv&&pvChecked.has(v.pv))return;
 const src=v.pv&&typeof v.pv==='object'?v.pv:{}, {num,int}=SAN;
 const rev=(Array.isArray(src.rev)?src.rev.slice(-240):[]).filter(p=>Array.isArray(p)&&typeof p[0]==='number'&&typeof p[1]==='number'&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>[int(p[0],0,1e10,0),num(p[1],-1e18,1e18,0)]);
 v.pv={rev};pvChecked.add(v.pv);
}
function pvDay(){
 ensurePv();
 keep(s.v4.pv.rev,[s.t,operating().revenue*PV_MONTH],240);
}
onEnsure(ensurePv);onDay(pvDay);
/* ----- graphique ----- */
const PV_C={fortune:'#4da3ff',revenue:'#b36bff'};
function pvSeries(n){
 const f=s.history.slice(-n).filter(r=>r[1]>1e3), t0=f.length?f[0][0]:0;
 ensurePv();
 return {f, r:s.v4.pv.rev.filter(p=>p[0]>=t0).slice(-n)};
}
function pvChart(wHint){   /* wHint : largeur de dessin voulue (colonne du tableau de bord), sinon 60 % de la page */
 const {f,r}=pvSeries(pvPref.range);
 const tools='<div class="chart-tools pv-ranges">'+PV_RANGES.map(([l,n])=>button(l,'pvRange',n,0,false,pvPref.range===n?'primary':'')).join('')+'</div>';
 const head='<div class="row"><h2>Performance financière</h2><div class="pv-legend"><span><i style="background:'+PV_C.fortune+'"></i>Fortune</span><span><i style="background:'+PV_C.revenue+'"></i>Revenus mensuels</span></div>'+tools+'</div>';
 if(f.length<2)return '<section class="card pv-card pv-chartcard">'+head+'<div class="dz-empty"><strong>Ta courbe apparaîtra ici.</strong><p class="muted">Dès que tu auras gagné tes premiers euros, la fortune et les revenus se dessineront jour après jour.</p></div></section>';
 const W=Math.round(clip(wHint||((byId('view')&&byId('view').clientWidth)||900)*.6-60,300,1000)), H=clip(Math.round(W*.36),190,300), L=46, R=12, T=14, B=26;
 const scale=(vals)=>{let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo)hi=lo+Math.abs(lo)*.05+1;const p=(hi-lo)*.1;return [lo-p,hi+p];};
 const fv=f.map(x=>x[1]), [flo,fhi]=scale(fv), X=(i,n)=>L+(W-L-R)*i/Math.max(1,n-1), Y=(v,lo,hi)=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 const path=(vals,lo,hi)=>chPath(vals.map((v,i)=>[X(i,vals.length),Y(v,lo,hi)]));
 let grid='';for(let k=0;k<=3;k++){const v=flo+(fhi-flo)*k/3,y=Y(v,flo,fhi);grid+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="dz-grid"/><text x="'+(L-6)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end" class="pv-ax">'+compact(v)+'</text>';}
 let xl='';for(let k=0;k<=4;k++){const i=Math.round((f.length-1)*k/4);xl+='<text x="'+X(i,f.length).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" class="pv-ax">J'+(Math.floor(f[i][0]/DAY)+1)+'</text>';}
 const dots=vals=>{let d='';const step=Math.max(1,Math.round(vals.length/9));for(let i=0;i<vals.length;i+=step)d+='<circle cx="'+X(i,vals.length).toFixed(1)+'" cy="'+Y(vals[i],...(vals===fv?[flo,fhi]:rs)).toFixed(1)+'" r="3" />';return d;};
 const rv=r.map(p=>p[1]), rs=rv.length>1?scale(rv):[0,1];
 const fpath=path(fv,flo,fhi), area=fpath+'L'+X(fv.length-1,fv.length).toFixed(1)+' '+(H-B)+'L'+L+' '+(H-B)+'Z';
 const last=fv.at(-1), first=fv[0], ch=first>1e3?(last-first)/first:0;
 return '<section class="card pv-card pv-chartcard">'+head
  +'<svg id="pvChart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Fortune et revenus mensuels sur la période" data-n="'+f.length+'" data-w="'+W+'" data-h="'+H+'" data-l="'+L+'" data-r="'+R+'">'
  +'<defs><linearGradient id="pvArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+PV_C.fortune+'" stop-opacity=".35"/><stop offset="1" stop-color="'+PV_C.fortune+'" stop-opacity="0"/></linearGradient></defs>'
  +grid+xl+'<path d="'+area+'" style="fill:url(#pvArea)"/>'
  +(rv.length>1?'<path d="'+path(rv,rs[0],rs[1])+'" style="fill:none;stroke:'+PV_C.revenue+';stroke-width:2.2;stroke-linejoin:round"/><g style="fill:'+PV_C.revenue+'">'+dots(rv)+'</g>':'')
  +'<path d="'+fpath+'" style="fill:none;stroke:'+PV_C.fortune+';stroke-width:2.6;stroke-linejoin:round"/><g style="fill:'+PV_C.fortune+'">'+dots(fv)+'</g>'
  +'<g id="pvCur" style="display:none"><line id="pvCurL" y1="'+T+'" y2="'+(H-B)+'" class="dz-cur"/><circle id="pvCurF" r="5" style="fill:'+PV_C.fortune+';stroke:#fff;stroke-width:2"/><circle id="pvCurR" r="4.5" style="fill:'+PV_C.revenue+';stroke:#fff;stroke-width:2"/></g></svg>'
  +'<div id="pvTip" class="dz-tip muted">'+(rv.length>1?'Chaque courbe a sa propre échelle. ':'L’historique des revenus se construit jour après jour. ')+'Variation de la fortune : <b class="'+(ch>=0?'good':'bad')+'">'+dzPct(ch)+'</b>.</div></section>';
}
Object.assign(actions,{pvRange:n=>{pvPref.range=PV_RANGES.some(x=>x[1]===n)?n:90;try{localStorage.setItem(PV_KEY,JSON.stringify({range:pvPref.range}));}catch{}render(true);}});
uiActions('pvRange');
(function pvWire(){
 const V=byId('view');
 V.addEventListener('mousemove',e=>{
  const svg=e.target.closest&&e.target.closest('#pvChart');if(!svg)return;
  const n=Number(svg.dataset.n),W=Number(svg.dataset.w),H=Number(svg.dataset.h),L=Number(svg.dataset.l),R=Number(svg.dataset.r),T=14,B=26;
  const {f,r}=pvSeries(pvPref.range);if(f.length!==n)return;
  const rc=svg.getBoundingClientRect(), fx=clip((e.clientX-rc.left)/rc.width*W,L,W-R), i=clip(Math.round((fx-L)/(W-L-R)*(n-1)),0,n-1);
  const fv=f.map(x=>x[1]),lo=Math.min(...fv),hi=Math.max(...fv),ph=(hi-lo||1)*.1,a=lo-ph,b=(hi===lo?lo+Math.abs(lo)*.05+1:hi)+ph;
  const x=L+(W-L-R)*i/Math.max(1,n-1), y=T+(H-T-B)*(1-(fv[i]-a)/(b-a));
  byId('pvCur').style.display='';byId('pvCurL').setAttribute('x1',x);byId('pvCurL').setAttribute('x2',x);byId('pvCurF').setAttribute('cx',x);byId('pvCurF').setAttribute('cy',y);
  const rr=r.find(p=>p[0]===f[i][0]), c=byId('pvCurR');
  if(rr&&r.length>1){const rv=r.map(p=>p[1]);let l2=Math.min(...rv),h2=Math.max(...rv);if(h2===l2)h2=l2+Math.abs(l2)*.05+1;const p2=(h2-l2)*.1;c.style.display='';c.setAttribute('cx',x);c.setAttribute('cy',T+(H-T-B)*(1-(rr[1]-(l2-p2))/((h2+p2)-(l2-p2))));}else c.style.display='none';
  byId('pvTip').innerHTML='<b>Jour '+(Math.floor(f[i][0]/DAY)+1)+'</b> · fortune <b style="color:'+PV_C.fortune+'">'+compact(fv[i])+'</b>'+(rr?' · revenus <b style="color:'+PV_C.revenue+'">'+compact(rr[1])+'</b> / mois':'');
 });
 V.addEventListener('mouseout',e=>{const svg=e.target.closest&&e.target.closest('#pvChart');if(svg&&!svg.contains(e.relatedTarget)){const c=byId('pvCur');if(c)c.style.display='none';}});
})();
/* ----- bandeau : variation sur 30 jours et phrase d'accroche ----- */
function pvHeroLine(){
 const {ch}=pvKpiData();
 const up=ch!=null&&ch>=0, txt=ch==null?'Ton empire se construit jour après jour…':ch>0.0005?'Ton empire ne cesse de grandir…':ch<-0.0005?'Les marchés sont difficiles : garde le cap.':'Ton empire est stable ce mois-ci.';
 return '<div class="pv-heroline">'+(ch==null?'':'<b class="'+(up?'good':'bad')+'" id="pvHeroDelta">'+(up?'▲ ':'▼ ')+dzPct(ch).replace(/^[+−]\s?/,'')+'</b> <span class="muted">ce mois-ci</span>')+'<em>'+txt+'</em></div>';
}
const lifeArrears=()=>{try{return x6Legacy?0:Math.max(0,s.v4.x6.arrears||0)}catch(e){return 0}};
function pvTop(){
 const b=byId('balance');if(!b||!session||!s.v4)return;
 let d=byId('balance-delta');if(!d){d=document.createElement('small');d.id='balance-delta';b.after(d);}
 const {ch}=pvKpiData(), t=ch==null?'':(ch>=0?'▲ ':'▼ ')+dzPct(ch).replace(/^[+−]\s?/,'');
 if(d.textContent!==t){d.textContent=t;d.className=ch>=0?'good':'bad';}
 b.classList.toggle('bad',s.cash-lifeArrears()<0);
 document.getElementById('balance-debt')?.remove();
 let f=byId('balance-flow');if(!f){f=document.createElement('small');f.id='balance-flow';b.before(f);}
 if(f.nextSibling!==b)b.before(f);
 let n=typeof rbRate==='function'&&!offlineRunning?rbRate():0;if(!n)n=Math.min(0,operating().net);const neg=n<0, ft=(neg?'−':'+')+compact(Math.abs(n))+' / s';
 if(f.textContent!==ft){f.textContent=ft;f.className=neg?'bad':'good';}
 if(!f.title)f.title='Revenu moyen par seconde de jeu, toutes sources confondues (sociétés, loyers, dividendes, carrière, énergie, brevets, médias, IA, grands rachats, coentreprises…), mesuré sur les 60 dernières secondes.';
}
setInterval(pvTop,1000);
/* ----- actualités illustrées ----- */
const PV_ICO2={
 chart:'<path d="M3 17l5-5 4 4 8-9M15 7h5v5"/>',
 building:'<path d="M4 21V8l8-4 8 4v13M9 21v-5h6v5M9 11h1M14 11h1"/>',
 alert:'<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
 case:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M17 11a3 3 0 1 0 0-6M21 20c0-2.5-1.5-4.5-4-5"/>',
 bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
 rocket:'<path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3c-1-5 1-9 5-11zM9 17l-3 4M15 17l3 4M12 10v.5"/>'
};
const pvI=(k)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+PV_ICO2[k]+'</svg>';
function pvNewsKind(t){
 t=String(t).toLowerCase();
 if(/march|bourse|cours|krach|bulle|inflation|taux|cycle|économ|crypto|flash/.test(t))return ['chart',210];
 if(/rachat|société|entreprise|groupe|faillite|fusion|concurrent/.test(t))return ['building',150];
 if(/grippe|panne|incident|incendie|grève|catastrophe|crise|sanction|scandale|effondrement/.test(t))return ['alert',8];
 if(/recherche|brevet|innov|techno|ia\b|laboratoire/.test(t))return ['chip',265];
 if(/diplôme|carrière|contrat|mission|clôture|revenus/.test(t))return ['case',38];
 return ['globe',190];
}
function pvAgo(t0){const d=Math.floor((s.t-t0)/DAY);return d<=0?'Aujourd’hui':d===1?'Hier':'Il y a '+d+' jours';}
