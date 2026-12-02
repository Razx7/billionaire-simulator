/* ================= Carte du monde interactive : couches, routes commerciales, jour et nuit, alertes ================= */
const WM_LAYERS=[['score','Attractivité'],['presence','Ma présence'],['demand','Demande locale'],['growth','Croissance'],['tax','Fiscalité'],['energy','Coût de l’énergie'],['stable','Stabilité']];
const WM_DESC={score:'Note globale pour investir : demande, stabilité et croissance fortes, fiscalité et énergie faibles.',presence:'Les pays où tu possèdes des sociétés ou des biens. Plus c’est gros, plus tu y es implanté.',demand:'Pouvoir d’achat local : les ventes y sont plus élevées.',growth:'Croissance indicative de l’économie.',tax:'Impôt effectif sur le bénéfice (rouge = lourd).',energy:'Coût de l’énergie (rouge = cher).',stable:'Stabilité politique : moins de pannes et de risques.'};
let wm={layer:'score'};
const wmCount=i=>s.businesses.filter(b=>b&&b.office.country===i).length+s.estates.filter(p=>p&&p.country===i).length;
function wmStats(){
 const raw=countries.map((c,i)=>({i,c,demand:c.demand*macro()[1],growth:c.growth,tax:effectiveTax(c),energy:c.energy*s.macroData.energy,stable:c.stable,presence:wmCount(i)}));
 const rng=k=>{const v=raw.map(r=>r[k]),lo=Math.min(...v),hi=Math.max(...v);return x=>hi>lo?(x-lo)/(hi-lo):.5;};
 const nd=rng('demand'),ng=rng('growth'),nt=rng('tax'),ne=rng('energy'),ns=rng('stable');
 for(const r of raw)r.score=.32*nd(r.demand)+.22*ns(r.stable)+.16*ng(r.growth)+.18*(1-nt(r.tax))+.12*(1-ne(r.energy));
 for(const k of ['score','demand','growth','tax','energy','stable','presence']){const f=rng(k);for(const r of raw)(r.n=r.n||{})[k]=f(r[k]);}
 return raw;
}
const wmFmt=(k,r)=>k==='score'?Math.round(r.score*100)+' / 100':k==='presence'?(r.presence?r.presence+' implantation'+(r.presence>1?'s':''):'aucune'):percent(r[k]);
function wmColor(k,r){
 if(k==='presence')return r.presence?'var(--gold)':'rgba(150,160,170,.5)';
 const bad=k==='tax'||k==='energy', t=bad?1-r.n[k]:r.n[k];
 return 'hsl('+Math.round(t*125)+' 72% 56%)';
}
function wmRoutes(){
 const by={};
 for(const b of s.businesses){if(!b||b.office.exportTo<0)continue;const a=b.office.country,c=b.office.exportTo;if(a===c)continue;const k=a+'>'+c;by[k]=(by[k]||0)+1;}
 return Object.entries(by).slice(0,40).map(([k,n])=>{const [a,c]=k.split('>').map(Number);return {a,c,n};});
}
function worldPage2(){
 ensureV4();
 const c=place(selectedCountry), R=wmStats(), lay=wm.layer;
 const lobbyActive=s.v4.lobby[selectedCountry]>s.t, lobbyCost=round(45000*c.demand);
 const dis=activeDisruption(), disSet=new Set(dis?regions[dis.region][1]:[]);
 const routes=wmRoutes(), P=markerPoints;
 const arcs=routes.map(r=>{const [x1,y1]=P[r.a],[x2,y2]=P[r.c],mx=(x1+x2)/2,my=Math.min(y1,y2)-Math.hypot(x2-x1,y2-y1)*.38;return '<path class="wm-route" style="stroke-width:'+Math.min(2.6,.8+r.n*.5)+'" d="M'+x1+' '+y1+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+x2+' '+y2+'"/>';}).join('');
 const marks=R.map(r=>{
  const [x,y]=P[r.i], sel=r.i===selectedCountry, own=r.presence>0;
  const rad=lay==='presence'?(own?4.5+Math.min(5,r.presence*1.3):3):3+4.2*r.n[lay];
  return (disSet.has(r.i)?'<circle class="wm-alert" cx="'+x+'" cy="'+y+'" r="5"/>':'')+(own?'<circle class="wm-own" cx="'+x+'" cy="'+y+'" r="'+(rad+2).toFixed(1)+'"/>':'')
   +'<circle class="wm-dot'+(sel?' sel':'')+'" data-country="'+r.i+'" cx="'+x+'" cy="'+y+'" r="'+rad.toFixed(1)+'" style="fill:'+wmColor(lay,r)+'" role="button" tabindex="0" aria-label="'+esc(countries[r.i].name)+' : '+wmFmt(lay,r)+'"/>';
 }).join('');
 const map='<div class="wm-wrap"><svg class="world-map wm" viewBox="0 0 520 '+mapH+'" role="group" aria-label="Carte économique mondiale">'
  +'<defs><linearGradient id="wmNg" x1="0" x2="1"><stop offset="0" stop-color="#02061a" stop-opacity="0"/><stop offset=".5" stop-color="#02061a" stop-opacity=".5"/><stop offset="1" stop-color="#02061a" stop-opacity="0"/></linearGradient></defs>'
  +'<path class="grat" d="'+mapGrat+'"/>'+mapShapes.map(p=>'<path d="'+p+'"/>').join('')+mapWater.map(p=>'<path class="water" d="'+p+'"/>').join('')
  +'<rect id="wmNight" class="wm-night" x="0" y="0" width="190" height="'+mapH+'" fill="url(#wmNg)"/><rect id="wmNight2" class="wm-night" x="0" y="0" width="190" height="'+mapH+'" fill="url(#wmNg)"/>'
  +arcs+marks+'</svg><div id="wmTip" class="wm-tip" hidden></div></div>'
  +'<div class="wm-legend"><span>'+(lay==='presence'?'aucune':lay==='tax'||lay==='energy'?'faible':'faible')+'</span><i class="'+(lay==='tax'||lay==='energy'?'rev':lay==='presence'?'pres':'')+'"></i><span>'+(lay==='presence'?'implantée':'élevée')+'</span><small class="muted">'+esc(WM_DESC[lay])+'</small></div>';
 const best=R.slice().sort((a,b)=>b.score-a.score), mine=R.filter(r=>r.presence>0).sort((a,b)=>b.presence-a.presence);
 const worstTax=R.slice().sort((a,b)=>b.tax-a.tax)[0], lowTax=R.slice().sort((a,b)=>a.tax-b.tax)[0];
 const rank=best.slice(0,8).map(r=>'<button class="wm-rank'+(r.i===selectedCountry?' cur':'')+'" data-action="country" data-i="'+r.i+'" data-j="0"><span>'+esc(r.c.name)+'</span><div class="ov-track"><i style="width:'+Math.round(r.score*100)+'%;background:'+wmColor('score',r)+'"></i></div><b>'+Math.round(r.score*100)+'</b></button>').join('');
 return heading('Carte du monde & Géopolitique','34 pays aux profils économiques distincts. Choisis une couche pour lire la carte, survole un pays pour ses chiffres, clique pour l’ouvrir.')
  +'<div class="tiles">'+tile('Pays où tu es implanté',mine.length+' / '+countries.length)+tile('Routes commerciales',routes.length)+tile('Meilleur pays pour investir',esc(best[0].c.name),'good')+tile('Fiscalité la plus basse',esc(lowTax.c.name)+' '+percent(lowTax.tax))+tile('Fiscalité la plus lourde',esc(worstTax.c.name)+' '+percent(worstTax.tax),'bad')+'</div>'
  +(dis?'<div class="card section" style="border-color:var(--red)"><strong class="bad">Alerte logistique :</strong> '+esc(dis.label)+' ('+(dis.until-s.t)+' s restantes). Les pays concernés pulsent en rouge sur la carte. '+jump('Vérifier les flux','logistics')+'</div>':'')
  +'<section class="card section"><div class="row"><h2>Carte économique</h2><div class="chart-tools">'+WM_LAYERS.map(([k,l],j)=>button(l,'wmLayer',j,0,false,lay===k?'primary':'')).join('')+'</div></div>'+map+'<p class="muted">Le voile sombre suit la nuit autour du globe au rythme des jours du jeu. Les arcs animés sont tes routes d’exportation ; un anneau pulsant doré marque tes implantations.</p></section>'
  +'<div class="split section"><section class="card"><h2>'+esc(c.name)+'</h2>'+chooseCountry('worldCountry',selectedCountry)
  +metrics([['Population',c.pop+' millions'],['Impôt sur le bénéfice',percent(effectiveTax(c))+(lobbyActive?' (Lobbying actif)':'')],['Main-d’œuvre',percent(c.wage)],['Croissance indicative',percent(c.growth)],
   ['Inflation indicative',percent(c.inflation+s.macroData.inflation*.45)],['Pouvoir d’achat',percent(c.demand)],['Coût de l’énergie',percent(c.energy*s.macroData.energy)],
   ['Stabilité',percent(c.stable)],['Demande locale',percent(c.demand*macro()[1])],['Note d’attractivité',Math.round(R[selectedCountry].score*100)+' / 100'],['Implantations',wmCount(selectedCountry)]])
  +'<div class="actions">'+jump('Créer une entreprise ici','business',true)+jump('Acheter un bien ici','estate')
  +button(lobbyActive?'Lobbying actif ('+(s.v4.lobby[selectedCountry]-s.t)+' s)':'Lobbying fiscal · '+compact(lobbyCost),'lobbyCountry',selectedCountry,0,!s.holding||lobbyActive||s.cash<lobbyCost)+'</div></section>'
  +'<section class="card"><h2>Où investir ?</h2><p class="muted">Classement par attractivité (clique pour ouvrir un pays).</p>'+rank+'</section></div>'
  +'<section class="card section"><h2>Mes implantations</h2>'+(mine.length?'<div class="wm-mine">'+mine.map(r=>'<button class="dz-tile" data-action="country" data-i="'+r.i+'" data-j="0"><strong>'+esc(r.c.name)+'</strong><small>'+r.presence+' implantation'+(r.presence>1?'s':'')+' · attractivité '+Math.round(r.score*100)+'</small></button>').join('')+'</div>':'<div class="dz-empty"><strong>Aucune implantation pour l’instant.</strong><p class="muted">Choisis un pays bien noté dans le classement, puis crée-y une société ou achètes-y un bien.</p></div>')+'</section>'
  +'<div class="grid section">'+regions.map(([name,indices])=>'<section class="card"><h3>'+name+'</h3><div class="actions">'+indices.map(i=>button(countries[i].name,'country',i)).join('')+'</div></section>').join('')+'</div>';
}
Object.assign(actions,{wmLayer:j=>{wm.layer=(WM_LAYERS[j]||WM_LAYERS[0])[0];render(true);}});
pages.world=worldPage2;
function wmLive(){
 if(tab!=='world')return;
 const a=byId('wmNight'),b=byId('wmNight2');if(!a)return;
 const x=((s.t/DAY)%1)*520-95;
 const v=x.toFixed(1);if(a.getAttribute('x')===v)return;a.setAttribute('x',v);b.setAttribute('x',(x-520).toFixed(1));
}
setInterval(wmLive,400);
(function wmWire(){
 const V=byId('view');
 V.addEventListener('mouseover',e=>{
  const d=e.target.closest&&e.target.closest('circle.wm-dot');if(!d)return;
  const i=Number(d.dataset.country),r=wmStats()[i],tip=byId('wmTip');if(!tip||!r)return;
  const w=tip.parentElement.getBoundingClientRect(),b=d.getBoundingClientRect();
  tip.innerHTML='<b>'+esc(countries[i].name)+'</b><br>'+esc((WM_LAYERS.find(l=>l[0]===wm.layer)||[])[1])+' : '+wmFmt(wm.layer,r)+'<br><small>Attractivité '+Math.round(r.score*100)+' / 100 · '+(r.presence?r.presence+' implantation(s)':'pas implanté')+'</small>';
  tip.hidden=false;tip.style.left=clip(b.left-w.left+b.width/2,60,w.width-60)+'px';tip.style.top=(b.top-w.top-8)+'px';
 });
 V.addEventListener('mouseout',e=>{const d=e.target.closest&&e.target.closest('circle.wm-dot');if(d){const tip=byId('wmTip');if(tip)tip.hidden=true;}});
})();
uiActions('wmLayer');
