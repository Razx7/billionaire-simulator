/* ================= Centre de commande : nouveau tableau de bord interactif ================= */
const DZ_KEY='billionaire-dash-v1';
let dz={classic:false,range:90,sel:-1};
try{const o=JSON.parse(localStorage.getItem(DZ_KEY)||'{}');dz.classic=!!o.classic;dz.range=[30,90,240].includes(o.range)?o.range:90;}catch(e){}
const dzSave=()=>{try{localStorage.setItem(DZ_KEY,JSON.stringify({classic:dz.classic,range:dz.range}));}catch(e){}};
const dzFr=fmtFr;
const dzPct=n=>(n>=0?'+':'−')+dzFr(Math.abs(n)*100,1)+' %';
const DZ_MILES=[[1e4,'Aisance'],[1e5,'Centenaire'],[1e6,'Millionnaire'],[1e7,'Décamillionnaire'],[1e8,'Centimillionnaire'],[1e9,'Milliardaire'],[1e10,'Décamilliardaire'],[1e11,'Centimilliardaire'],[1e12,'Billionnaire']];
function dzMile(net){
 let i=DZ_MILES.findIndex(m=>net<m[0]);if(i<0)i=DZ_MILES.length-1;
 const next=DZ_MILES[i], prev=i>0?DZ_MILES[i-1][0]:1;
 const p=net>=next[0]?1:clip((Math.log10(Math.max(1,net))-Math.log10(prev))/(Math.log10(next[0])-Math.log10(prev)),0,1);
 return {next:next[0],name:next[1],p,done:i>0?DZ_MILES[i-1][1]:'Débutant'};
}
function dzCats(){
 const v=liveValues(), e=s.v4&&s.v4.x5;
 const biz=s.businesses.map((b,i)=>b?[businessName(b,i),businessValue(b,i)]:null).filter(Boolean).sort((a,b)=>b[1]-a[1]);
 const est=s.estates.map((p,i)=>p?[(estateCatalog[i%estateCatalog.length]||[])[0]||'Bien',estateValue(p,i)]:null).filter(Boolean).sort((a,b)=>b[1]-a[1]);
 const hold=s.hold.map((p,i)=>p&&(p.qty+p.stake)>0?[assetName(i),positionValue(p,i)]:null).filter(Boolean).sort((a,b)=>b[1]-a[1]);
 const lux=s.lux.map((o,i)=>o?[luxuries[i][0],luxValue(i)]:null).filter(Boolean).sort((a,b)=>b[1]-a[1]);
 const liq=s.cash+s.saving+(s.v4.livretA||0)+professionalFunds()+lockedFunds()+(s.fixedSaving?.amount||0);
 const ai=e&&e.id.founded?x5Worth():0;
 const other=Math.max(0,worth()+v.debt-liq-sum(biz,x=>x[1])-sum(est,x=>x[1])-sum(hold,x=>x[1])-sum(lux,x=>x[1])-ai);
 return [
  {k:'liq',name:'Liquidités',v:liq,go:'bank',c:'var(--green)',sat:[['Compte courant',s.cash],['Épargne',s.saving+(s.v4.livretA||0)]].filter(x=>x[1]>0)},
  {k:'biz',name:'Entreprises',v:sum(biz,x=>x[1]),go:'owned',c:'var(--gold)',sat:biz},
  {k:'mkt',name:'Titres & crypto',v:sum(hold,x=>x[1]),go:'stock',c:'var(--cyan)',sat:hold},
  {k:'est',name:'Immobilier',v:sum(est,x=>x[1]),go:'estate',c:'#9aab81',sat:est},
  {k:'lux',name:'Luxe',v:sum(lux,x=>x[1]),go:'luxury',c:'#c78ae6',sat:lux},
  {k:'ai',name:'Laboratoire d’IA',v:ai,go:'ailab',c:'#7fc9e6',sat:[]},
  {k:'oth',name:'Autres actifs',v:other,go:'sidehustle',c:'#ff9f43',sat:[]}
 ].map(c=>({...c,ghost:c.v<=0.5&&c.k!=='liq',v:Math.max(0,c.v)}));
}
const DZ_DESC={biz:'Achète ta première société dans le catalogue : elle produira des revenus passifs et fera grandir ton empire.',mkt:'Investis en Bourse ou en crypto pour faire travailler ton argent.',est:'L’immobilier protège ton patrimoine et rapporte des loyers.',lux:'Voitures, montres, yachts : le luxe garde de la valeur et marque ton rang.',ai:'Fonde ton laboratoire d’IA : data centers, modèles et clients professionnels.',oth:'Revenus passifs, projets personnels, minage et autres actifs.',liq:'Ton argent disponible et tes épargnes.'};
const dzW=()=>clip(((byId('view')&&byId('view').clientWidth)||900)-48,300,1500);
function dzGalaxy(cats){
 const avail=dzW(), wide=avail>860, W=Math.round(wide?(avail-14)*1.8/2.8:avail-24), H=clip(Math.round(W*.6),270,400), cx=W/2, cy=H/2-6;
 const max=Math.max(1,...cats.map(c=>c.v)), n=cats.length, sc=clip(W/620,.75,1.15);
 let g='<defs><radialGradient id="dzSun"><stop offset="0" stop-color="#fff6d6"/><stop offset=".45" stop-color="var(--gold)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs>';
 for(let i=0;i<Math.round(W/14);i++){const x=(aiHash(i,1)*W).toFixed(0),y=(aiHash(i,2)*H).toFixed(0);g+='<circle class="dz-star" style="animation-delay:'+(aiHash(i,3)*4).toFixed(1)+'s" cx="'+x+'" cy="'+y+'" r="'+(.6+aiHash(i,4)*1.1).toFixed(1)+'"/>';}
 g+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(W*.4)+'" ry="'+(H*.4)+'" class="dz-orbit"/><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(W*.24)+'" ry="'+(H*.24)+'" class="dz-orbit"/>';
 g+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(30*sc).toFixed(0)+'" fill="url(#dzSun)" class="dz-sun"/><text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" class="dz-sun-t">Toi</text>';
 cats.forEach((c,i)=>{
  const ang=-Math.PI/2+i*2*Math.PI/n+.3, rx=W*(i%2?.4:.24)+(i%2?0:W*.03), ry=H*(i%2?.4:.24)+(i%2?0:H*.03);
  const x=cx+Math.cos(ang)*rx, y=clip(cy+Math.sin(ang)*ry,34,H-46), r=c.ghost?15:(15+25*Math.pow(c.v/max,.38))*sc;
  g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="dz-link"/>';
  g+='<g class="dz-planet'+(c.ghost?' ghost':'')+(dz.sel===i?' sel':'')+'" data-dz="'+i+'" data-go="'+c.go+'" tabindex="0" role="button" aria-label="'+esc(c.name)+' : '+(c.ghost?'rien pour l’instant':compact(c.v))+'">';
  if(c.ghost)g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="none" stroke="'+c.c+'" stroke-width="1.6" stroke-dasharray="3 4" class="dz-body"/><text x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="middle" class="dz-plus" fill="'+c.c+'">+</text>';
  else{
   g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(r+6).toFixed(1)+'" fill="'+c.c+'" opacity=".16" class="dz-halo"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+c.c+'" class="dz-body"/>';
   c.sat.slice(0,8).forEach((sa,k)=>{const sr=1.8+2.6*Math.sqrt(sa[1]/Math.max(1,c.v)), orb=r+9+(k%3)*5, dur=7+k*1.7;
    g+='<g class="dz-sat" style="transform-origin:'+x.toFixed(1)+'px '+y.toFixed(1)+'px;animation-duration:'+dur.toFixed(1)+'s;animation-delay:-'+(k*1.3).toFixed(1)+'s"><circle cx="'+(x+orb).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+sr.toFixed(1)+'" fill="'+c.c+'" opacity=".9"/></g>';});
  }
  const ly=y+r+14;
  g+='<text x="'+x.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="middle" class="dz-lab">'+esc(c.name)+'</text><text x="'+x.toFixed(1)+'" y="'+(ly+12).toFixed(1)+'" text-anchor="middle" class="dz-val">'+(c.ghost?'rien pour l’instant':compact(c.v))+'</text></g>';
 });
 return '<svg id="dzGalaxy" viewBox="0 0 '+W+' '+H+'" style="max-width:'+W+'px" role="group" aria-label="Carte interactive de ton patrimoine">'+g+'</svg>';
}
const aiHash=(a,b)=>hash32(77,a,b);
function dzDetail(cats,i){
 const own=cats.filter(c=>!c.ghost), tot=Math.max(1,sum(own,c=>c.v));
 if(i<0||!cats[i]){
  const ghosts=cats.filter(c=>c.ghost);
  return '<h3>Ton patrimoine</h3>'
   +(tot>1?'<p class="muted">Survole une planète pour son détail. Clique pour ouvrir la page.</p>'+own.slice().sort((a,b)=>b.v-a.v).map(c=>'<div class="dz-row"><span class="dz-dot" style="background:'+c.c+'"></span><span>'+esc(c.name)+'</span><b>'+compact(c.v)+'</b><small>'+Math.round(c.v/tot*100)+' %</small></div>').join('')
    :'<p class="muted">Ton univers est encore vide. Chaque planète est un domaine à conquérir : touche-en une pour voir comment commencer.</p>')
   +(ghosts.length?'<h4 class="dz-h4">À développer</h4>'+ghosts.map(c=>'<button class="dz-ghost" data-action="go" data-i="'+tabIndex(c.go)+'"><span class="dz-dot" style="background:'+c.c+'"></span><span>'+esc(c.name)+'</span><small>Ouvrir →</small></button>').join(''):'');
 }
 const c=cats[i];
 if(c.ghost)return '<h3><span class="dz-dot" style="background:'+c.c+'"></span> '+esc(c.name)+'</h3><p class="muted">À débloquer.</p><p>'+esc(DZ_DESC[c.k]||'')+'</p><div class="actions">'+jump('Commencer : '+c.name,c.go,true)+'</div>';
 return '<h3><span class="dz-dot" style="background:'+c.c+'"></span> '+esc(c.name)+'</h3><div class="dz-big">'+compact(c.v)+'</div><p class="muted">'+dzFr(c.v/tot*100,1)+' % de ton patrimoine brut</p>'
  +(c.sat.length?c.sat.slice(0,6).map(sa=>'<div class="dz-row"><span>'+esc(sa[0])+'</span><b>'+compact(sa[1])+'</b></div>').join(''):'<p class="muted">'+esc(DZ_DESC[c.k]||'')+'</p>')
  +'<div class="actions">'+jump('Ouvrir '+c.name,c.go,true)+'</div>';
}
function dzChart(){
 const src=s.history.slice(-dz.range);
 if(src.length<2||Math.max(...src.map(r=>r[1]))<1000)return '<div class="dz-empty"><strong>Ta courbe de fortune apparaîtra ici.</strong><p class="muted">Dès que tu auras gagné tes premiers euros, chaque relevé y sera tracé. Un premier contrat suffit pour la lancer.</p><div class="actions">'+jump('Décrocher un premier contrat','work',true)+'</div></div>';
 const W=Math.round(dzW()-8), H=clip(Math.round(W*.26),190,270), L=8,R=8,T=14,B=22, vals=src.map(r=>r[1]);
 let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo)hi=lo+1;const pad=(hi-lo)*.12;lo-=pad;hi+=pad;
 const X=i=>L+(W-L-R)*i/(src.length-1), Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 const up=vals.at(-1)>=vals[0], col=up?'var(--green)':'var(--red)';
 const pts=src.map((r,i)=>[X(i),Y(r[1])]), d=chPath(pts);
 const area=chArea(pts,H-B);
 let grid='';for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3,y=Y(v);grid+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="dz-grid"/><text x="'+(L+2)+'" y="'+(y-3).toFixed(1)+'" class="dz-axis">'+compact(v)+'</text>';}
 const imax=vals.indexOf(Math.max(...vals));
 return '<svg id="dzChart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Courbe de ta fortune nette" data-n="'+src.length+'" data-lo="'+lo+'" data-hi="'+hi+'" data-w="'+W+'" data-h="'+H+'">'
  +'<defs><linearGradient id="dzArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".38"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient></defs>'
  +grid+'<path d="'+area+'" fill="url(#dzArea)"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linejoin="round" class="dz-line"/>'
  +'<circle cx="'+X(imax).toFixed(1)+'" cy="'+Y(vals[imax]).toFixed(1)+'" r="3.6" fill="var(--gold)"/><text x="'+clip(X(imax),30,W-30).toFixed(1)+'" y="'+Math.max(10,Y(vals[imax])-8).toFixed(1)+'" class="dz-axis" text-anchor="middle">sommet</text>'
  +'<g id="dzCur" style="display:none"><line id="dzCurL" y1="'+T+'" y2="'+(H-B)+'" class="dz-cur"/><circle id="dzCurC" r="4.5" fill="'+col+'" stroke="var(--bg,#000)" stroke-width="2"/></g></svg>'
  +'<div id="dzTip" class="dz-tip muted">Passe la souris sur la courbe pour lire chaque relevé.</div>';
}
function dzAdvice(){
 const out=[], v=liveValues(), f=operating(), net=Math.max(1,v.net), goal=nextGoal(), e=s.v4.x5;
 const add=(p,t,x,l,k)=>out.push([p,t,x,l,k]);
 if(s.xp===0)add(1,'Décroche ton premier contrat','Rien ne remplace un premier revenu : la page Carrière propose des contrats adaptés à ton niveau.','Aller à la carrière','work');
 if(goal>=0&&s.marks.includes(goal))add(0,'Objectif accompli : '+goals[goal][0],'Récupère ta récompense de '+compact(goals[goal][2])+'.','Récupérer','achievements');
 const disrupt=activeDisruption();if(disrupt)add(0,'Alerte logistique',disrupt.label+' : '+(disrupt.until-s.t)+' s restantes.','Vérifier les flux','logistics');
 if(f.net<0)add(1,'Tes charges dépassent tes revenus','Résultat net '+compact(f.net)+' par seconde : ta fortune s’érode. Vends un actif ou développe une activité.','Voir mes sociétés','owned');
 if(v.debt>0&&v.debt>s.cash*.5)add(1,'Dettes élevées : '+compact(v.debt),'Tes dettes représentent plus de la moitié de ta trésorerie. Rembourse avant que les intérêts ne pèsent.','Ouvrir la banque','bank');
 if(s.cash>net*.3&&s.cash>2e5)add(2,'Du cash dort : '+compact(s.cash),'C’est '+Math.round(s.cash/net*100)+' % de ta fortune sans rendement. Une société, un bien ou des titres le feraient travailler.','Placer mon argent','business');
 if(e&&e.id.founded){const al=aiAlerts().find(a=>a[0]<=1);if(al)add(al[0],'Laboratoire d’IA',al[1],'Ouvrir le laboratoire','ailab');}
 else if(worth()>=AI_MINWORTH)add(3,'Fonde ton laboratoire d’IA','Ta fortune le permet : nomme ton IA, dessine son logo et construis tes data centers.','Découvrir l’IA','ailab');
 if(s.v4.esg<35)add(2,'Score ESG faible : '+s.v4.esg+' / 100','Une mauvaise note ESG alourdit tes coûts et ton image. Une transition verte dans tes sociétés aide.','Voir mes sociétés','owned');
 if(!mp.room)add(4,'Invite tes amis','Crée une salle et compare ta fortune et ton IA en direct avec tes potes.','Créer une salle','friends');
 out.sort((a,b)=>a[0]-b[0]);return out.slice(0,4);
}
function dzMovers(){
 const rows=[];
 for(let i=0;i<assets.length;i++){const m=s.market[i];if(!m||!m.history||m.history.length<2)continue;const p=m.price/(m.history.at(-2)||m.price)-1;if(Number.isFinite(p))rows.push([assetName(i),p,m.price]);}
 rows.sort((a,b)=>b[1]-a[1]);
 return rows.slice(0,4).concat(rows.slice(-4).reverse());
}
function dzTicker(){
 const mv=dzMovers(), news=newsStamp();
 return mv.map(r=>'<span class="dz-chip '+(r[1]>=0?'up':'down')+'"><b>'+esc(r[0])+'</b> '+dzPct(r[1])+'</span>').join('')+(news?'<span class="dz-chip news">'+esc(news[1])+'</span>':'');
}
function dzTiles(){
 const v=liveValues(), e=s.v4.x5, owned=s.businesses.filter(Boolean).length;
 const T=[
  ['work','Revenus','work',s.xp+' missions terminées'],
  ['owned','Entreprises','business',owned+' société'+(owned>1?'s':'')+' · '+compact(v.revenue)+' / s'],
  ['stock','Marchés','stock',compact(v.market)+' investis'],
  ['estate','Patrimoine','estate',compact(v.property)+' d’immobilier'],
  ['bank','Banque','bank',v.debt>0?'Dettes '+compact(v.debt):'Aucune dette'],
  ['world','Monde','world','Rang '+s.lastRank+' / '+(s.rivals.length+1)],
  ['casino','Casino','casino','Tenter sa chance'],
  ['ailab','IA','ai',e&&e.id.founded?esc(e.id.name):'À fonder'],
  ['friends','Amis','friends',mp.room?'Salle '+esc(mp.room):'Jouer à plusieurs']
 ];
 return '<div class="dz-tiles">'+T.map(([k,l,ic,st])=>'<button class="dz-tile" data-action="go" data-i="'+tabIndex(k)+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(NAV_ICONS[ic]||'')+'</svg><strong>'+l+'</strong><small>'+st+'</small></button>').join('')+'</div>';
}
function dashboardWow(){
 ensureV4();
 const v=liveValues(), f=operating(), ms=dzMile(v.net), cats=dzCats(), adv=dzAdvice();
 const circ=2*Math.PI*52, eta=f.net>0&&ms.p<1?(ms.next-v.net)/f.net:0;
 const hs=s.history.slice(-dz.range).filter(r=>r[1]>1e3), first=hs.length?hs[0][1]:0, last=hs.length?hs.at(-1)[1]:0, ch=hs.length>1?(last-first)/first:0;
 return '<div class="dz">'
  +'<section class="dz-hero"><div class="dz-aurora" aria-hidden="true"></div>'
  +'<div class="dz-hero-main"><div class="row"><span class="hero-mark">'+esc(s.profile.logo)+'</span><span><strong>'+esc(s.profile.group)+'</strong></span><span class="pill">'+level()+'</span><small class="muted">'+countryLabel(s.profile.country)+' · '+modes().name+'</small></div>'
  +'<div class="muted dz-lbl">Fortune nette</div><div class="dz-net" data-live="net">'+compact(v.net)+'</div>'+pvHeroLine()
  +'<div class="dz-sub"><span class="'+(incomeRate()>=0?'good':'bad')+'"><b data-live="income">'+compact(incomeRate())+'</b> / s</span><span class="muted">· rang '+s.lastRank+' / '+(s.rivals.length+1)+'</span><span class="muted">· liquidités <b data-live="cash">'+compact(v.cash)+'</b></span></div>'
  +'<div class="actions">'+button('Palette de commandes · Ctrl K','dzPalette',0,0,false,'primary')+jump('Carrière','work')+jump('Mes entreprises','owned')+jump('Vue empire','empire')+'</div></div>'
  +'<div class="dz-ring" title="Progression vers le prochain palier"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="dz-ring-bg"/><circle id="dzRingC" cx="60" cy="60" r="52" class="dz-ring-fg" stroke-dasharray="'+circ.toFixed(1)+'" stroke-dashoffset="'+(circ*(1-ms.p)).toFixed(1)+'" transform="rotate(-90 60 60)"/></svg>'
  +'<div class="dz-ring-t"><b id="dzRingP">'+Math.round(ms.p*100)+' %</b><small>vers '+esc(ms.name)+'</small></div></div></section>'
  +emScene()+qdCard()+qdFxCard()+mpRankCard()+(typeof duelCard==='function'?duelCard():'')+(typeof jvCard==='function'?jvCard():'')   /* la fortune d'abord, puis la scène */
  +gdCard()+pvBlocks()+questCard()+evtFxCard()+dynThemeHint()
  +'<div class="dz-ticker" id="dzTicker" aria-label="Marchés et actualité">'+dzTicker()+'</div>'
  +(eta>0?'<p class="muted dz-eta">'+(eta/10800<=60?'Au rythme actuel, le palier « '+esc(ms.name)+' » ('+compact(ms.next)+') arrive dans environ '+aiDays(eta)+' de jeu.':'Au rythme actuel, le palier « '+esc(ms.name)+' » ('+compact(ms.next)+') est hors de portée : développe tes revenus passifs pour l’atteindre.')+'</p>':'')
  +fiscalCards()
  +'<div class="dz-split"><section class="card dz-card"><div class="row"><h2>Ton univers</h2><small class="muted">Patrimoine brut '+compact(v.gross)+'</small></div><div class="dz-gal">'+dzGalaxy(cats)+'<div id="dzDetail" class="dz-detail" aria-live="polite">'+dzDetail(cats,dz.sel)+'</div></div></section></div>'
  +'<section class="card dz-card"><div class="row"><h2>Courbe de fortune</h2><div class="chart-tools">'+[30,90,240].map(n=>button(n+' relevés','dzRange',n,0,false,dz.range===n?'primary':'')).join('')+'</div></div>'
  +'<div class="dz-chartinfo muted">'+(hs.length>1?'Variation sur la période affichée : <b class="'+(ch>=0?'good':'bad')+'">'+dzPct(ch)+'</b>':'')+'</div>'+dzChart()+'</section>'
  +'<h2 class="section">Ce que tu peux faire maintenant</h2><div class="dz-adv">'+(adv.length?adv.map(a=>'<article class="card dz-a p'+a[0]+'"><h3>'+esc(a[1])+'</h3><p class="muted">'+esc(a[2])+'</p><div class="actions">'+jump(a[3],a[4],a[0]<=1)+'</div></article>').join(''):'<p class="muted">Tout est sous contrôle.</p>')+'</div>'
  +'<h2 class="section">Accès rapide</h2>'+dzTiles()
  +'<div class="actions section">'+button('Vue classique du tableau de bord','dzClassic')+(gd.hidden&&!gdDone().every(Boolean)?button('Réafficher le parcours de démarrage','gdShow'):'')+'</div></div>';
}
function dashboardPage(){
 if(dz.classic)return dashboardV2()+'<div class="actions section">'+button('Revenir au centre de commande','dzClassic')+'</div>';
 return dashboardWow();
}
pages.dashboard=dashboardPage;
function dzLive(){
 if(tab!=='dashboard'||dz.classic)return;
 pvLive();
 const t=byId('dzTicker');if(t)t.innerHTML=dzTicker();
 const ms=dzMile(liveValues().net), c=byId('dzRingC'), p=byId('dzRingP');
 if(c){const circ=2*Math.PI*52;c.setAttribute('stroke-dashoffset',(circ*(1-ms.p)).toFixed(1));}
 if(p)p.textContent=Math.round(ms.p*100)+' %';
}
Object.assign(actions,{
 dzRange:n=>{dz.range=[30,90,240].includes(n)?n:90;dzSave();render(true);},
 dzClassic:()=>{dz.classic=!dz.classic;dzSave();render(true);},
 dzPalette:()=>dzPalOpen()
});
/* ---------- Interactions (délégation, aucune re-création de la page) ---------- */
(function dzWire(){
 const V=byId('view');
 const catsNow=()=>dzCats();
 const selectPlanet=(el)=>{
  const i=Number(el.dataset.dz);if(!(i>=0))return;
  const cats=catsNow();dz.sel=i;const d=byId('dzDetail');if(d)d.innerHTML=dzDetail(cats,i);
  V.querySelectorAll('.dz-planet').forEach(p=>p.classList.toggle('sel',p===el));
 };
 V.addEventListener('mouseover',e=>{const p=e.target.closest&&e.target.closest('.dz-planet');if(p)selectPlanet(p);});
 V.addEventListener('focusin',e=>{const p=e.target.closest&&e.target.closest('.dz-planet');if(p)selectPlanet(p);});
 V.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.dz-planet');if(p&&p.dataset.go){navigate(tabIndex(p.dataset.go));}});
 V.addEventListener('keydown',e=>{const p=e.target.closest&&e.target.closest('.dz-planet');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();navigate(tabIndex(p.dataset.go));}});
 V.addEventListener('mousemove',e=>{
  const svg=e.target.closest&&e.target.closest('#dzChart');
  if(svg){
   const r=svg.getBoundingClientRect(), n=Number(svg.dataset.n), lo=Number(svg.dataset.lo), hi=Number(svg.dataset.hi);
   const src=s.history.slice(-dz.range), W=Number(svg.dataset.w),H=Number(svg.dataset.h),L=8,R=8,T=14,B=22;
   const fx=clip((e.clientX-r.left)/r.width*W,L,W-R), i=clip(Math.round((fx-L)/(W-L-R)*(n-1)),0,n-1), row=src[i];
   if(!row)return;
   const x=L+(W-L-R)*i/(n-1), y=T+(H-T-B)*(1-(row[1]-lo)/(hi-lo));
   const cur=byId('dzCur'),ln=byId('dzCurL'),c=byId('dzCurC'),tip=byId('dzTip');
   cur.style.display='';ln.setAttribute('x1',x);ln.setAttribute('x2',x);c.setAttribute('cx',x);c.setAttribute('cy',y);
   const base=(src.find(q=>q[1]>1e3)||src[0])[1], dd=base>1e3?(row[1]-base)/base:0;
   tip.innerHTML='<b>'+compact(row[1])+'</b> · jour '+(Math.floor(row[0]/DAY)+1)+' · '+dzPct(dd)+' depuis le début de la période';
  }
  const tile=e.target.closest&&e.target.closest('.dz-tile');
  if(tile&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const r=tile.getBoundingClientRect(), px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
   tile.style.setProperty('--rx',(-py*9).toFixed(1)+'deg');tile.style.setProperty('--ry',(px*11).toFixed(1)+'deg');
  }
 });
 V.addEventListener('mouseout',e=>{
  const tile=e.target.closest&&e.target.closest('.dz-tile');if(tile){tile.style.setProperty('--rx','0deg');tile.style.setProperty('--ry','0deg');}
  const svg=e.target.closest&&e.target.closest('#dzChart');if(svg&&!svg.contains(e.relatedTarget)){const cur=byId('dzCur');if(cur)cur.style.display='none';}
 });
})();
/* ---------- Palette de commandes (Ctrl + K) ---------- */
let dzPalIdx=0;
function dzPalItems(q){
 q=String(q||'').toLowerCase().trim();
 const items=tabs.filter(t=>t[0]!=='home').map(t=>{const h=hubOfTab(t[0]);return {id:t[0],label:t[1],hub:h?h[1]:'',run:()=>navigate(tabIndex(t[0]))};});
 items.push({id:'a-pause',label:'Mettre en pause / reprendre',hub:'Action',run:()=>dispatch('pause')});
 items.push({id:'a-classic',label:dz.classic?'Tableau de bord : centre de commande':'Tableau de bord : vue classique',hub:'Action',run:()=>{dz.classic=!dz.classic;dzSave();navigate(tabIndex('dashboard'));}});
 return items.filter(x=>!q||(x.label+' '+x.hub).toLowerCase().includes(q)).slice(0,9);
}
function dzPalDraw(){
 const q=byId('dzPalIn').value, items=dzPalItems(q);dzPalIdx=clip(dzPalIdx,0,Math.max(0,items.length-1));
 byId('dzPalList').innerHTML=items.map((x,i)=>'<li role="option" class="'+(i===dzPalIdx?'on':'')+'" data-i="'+i+'"><span>'+esc(x.label)+'</span><small>'+esc(x.hub)+'</small></li>').join('')||'<li class="muted">Aucun résultat</li>';
}
function dzPalOpen(){
 let o=byId('dzPal');
 if(!o){
  o=document.createElement('div');o.id='dzPal';o.className='dz-pal';o.setAttribute('role','dialog');o.setAttribute('aria-label','Palette de commandes');
  o.innerHTML='<div class="dz-pal-box"><input id="dzPalIn" type="text" placeholder="Aller à… (Bourse, IA, Immobilier, Casino)" autocomplete="off" aria-label="Rechercher une page ou une action"><ul id="dzPalList" role="listbox"></ul><small class="muted">↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer</small></div>';
  document.body.appendChild(o);
  o.addEventListener('mousedown',e=>{if(e.target===o)dzPalClose();});
  byId('dzPalList').addEventListener('mousedown',e=>{const li=e.target.closest('li[data-i]');if(li){const it=dzPalItems(byId('dzPalIn').value)[Number(li.dataset.i)];dzPalClose();if(it)it.run();}});
  byId('dzPalIn').addEventListener('input',()=>{dzPalIdx=0;dzPalDraw();});
  byId('dzPalIn').addEventListener('keydown',e=>{
   const items=dzPalItems(byId('dzPalIn').value);
   if(e.key==='ArrowDown'){e.preventDefault();dzPalIdx=Math.min(items.length-1,dzPalIdx+1);dzPalDraw();}
   else if(e.key==='ArrowUp'){e.preventDefault();dzPalIdx=Math.max(0,dzPalIdx-1);dzPalDraw();}
   else if(e.key==='Enter'){e.preventDefault();const it=items[dzPalIdx];dzPalClose();if(it)it.run();}
   else if(e.key==='Escape'){e.preventDefault();dzPalClose();}
  });
 }
 o.style.display='flex';byId('dzPalIn').value='';dzPalIdx=0;dzPalDraw();byId('dzPalIn').focus();
}
function dzPalClose(){const o=byId('dzPal');if(o)o.style.display='none';}
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&session){e.preventDefault();const o=byId('dzPal');if(o&&o.style.display==='flex')dzPalClose();else dzPalOpen();}
});

(function dzResize(){let h=0;window.addEventListener('resize',()=>{clearTimeout(h);h=setTimeout(()=>{if(tab==='dashboard'&&!dz.classic&&session)render(true);},250);});})();
uiActions('dzRange','dzClassic');
