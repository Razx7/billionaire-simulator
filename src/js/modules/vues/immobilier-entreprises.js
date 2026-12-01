/* ================= Immobilier et Entreprises : vues d'ensemble interactives ================= */
const OV_YEAR=10800;
const ovYield=(net,val)=>val>0?net*OV_YEAR/val:0;
const ovCol=y=>y>=.05?'var(--green)':y>0?'var(--gold)':'var(--red)';
function estOverview(owned){
 if(!owned.length)return '<section class="card section"><div class="dz-empty"><strong>Aucun bien pour l’instant.</strong><p class="muted">Un bien immobilier prend de la valeur et rapporte des loyers. Choisis une catégorie ci-dessous, puis achète-la comptant, à crédit, ou fais-la construire.</p></div></section>';
 const rows=owned.map(i=>{
  const p=s.estates[i], f=estateFinance(p,i), v=estateValue(p,i), net=f.rent-f.tax-f.fee, loan=s.debt.find(d=>d.collateral===i);
  const st=p.ready>s.t?'Chantier':p.lease?(p.empty?'Vacant':'Loué'):'Non loué';
  return {i,p,f,v,net,y:ovYield(net,v),st,name:properties[i%estateCatalog.length][0],country:place(p.country).name,loan:loan?loan.balance:0};
 });
 const val=sum(rows,r=>r.v), net=sum(rows,r=>r.net), loans=sum(rows,r=>r.loan), rented=rows.filter(r=>r.st==='Loué').length;
 const by={};for(const r of rows)by[r.country]=(by[r.country]||0)+r.v;
 let slices=Object.entries(by).sort((a,b)=>b[1]-a[1]);if(slices.length>7){const rest=sum(slices.slice(7),x=>x[1]);slices=slices.slice(0,7).concat([['Autres',rest]]);}
 const warn=[];
 for(const r of rows){
  if(r.st==='Vacant')warn.push(r.name+' ('+r.country+') est vacant : il ne rapporte rien.');
  else if(r.st==='Non loué')warn.push(r.name+' ('+r.country+') n’est pas mis en location.');
  if(!r.p.insured&&r.v>1e6)warn.push(r.name+' ('+r.country+') vaut '+compact(r.v)+' et n’est pas assuré.');
  if(r.y<0&&r.st==='Loué')warn.push(r.name+' ('+r.country+') coûte plus qu’il ne rapporte.');
 }
 const sorted=rows.slice().sort((a,b)=>b.y-a.y), maxY=Math.max(.001,...rows.map(r=>Math.abs(r.y)));
 return '<div class="tiles">'+tile('Valeur du parc',compact(val))+tile('Loyers nets / s',compact(net),net<0?'bad':'good')+tile('Rendement net annuel',pct1(ovYield(net,val)),net<0?'bad':'good')+tile('Biens loués',rented+' / '+rows.length)+tile('Crédits restants',compact(loans),loans>0?'bad':'')+'</div>'
  +'<section class="card section"><h2>Carte du parc</h2><p class="muted">Chaque case est un bien. La couleur donne son rendement net annuel : vert au-dessus de 5 %, doré en dessous, rouge s’il perd de l’argent. Clique pour ouvrir tes propriétés.</p><div class="ov-map">'
  +rows.map(r=>'<button class="ov-tile" data-action="estOpen" data-i="'+r.i+'" data-j="0" style="border-color:'+ovCol(r.y)+'" title="'+esc(r.name+' · '+r.country+' · '+compact(r.v)+' · rendement '+pct1(r.y))+'"><b>'+esc(r.name)+'</b><small>'+esc(r.country)+'</small><span class="ov-y" style="color:'+ovCol(r.y)+'">'+pct1(r.y)+'</span><small>'+compact(r.v)+' · '+r.st+'</small></button>').join('')+'</div></section>'
  +'<div class="split section"><section class="card"><h2>Rendement par bien</h2>'+sorted.slice(0,10).map(r=>'<div class="ov-bar"><span>'+esc(r.name)+' <small class="muted">'+esc(r.country)+'</small></span><div class="ov-track"><i style="width:'+Math.round(Math.abs(r.y)/maxY*100)+'%;background:'+ovCol(r.y)+'"></i></div><b>'+pct1(r.y)+'</b></div>').join('')+'</section>'
  +'<section class="card"><h2>Répartition par pays</h2><div class="mk-alloc">'+mkDonut(slices,val,'de valeur')+'<div>'+slices.map((x,k)=>'<div class="dz-row"><span class="dz-dot" style="background:'+MK_COL[k%MK_COL.length]+'"></span><span>'+esc(x[0])+'</span><b>'+Math.round(x[1]/val*100)+' %</b></div>').join('')+'</div></div></section></div>'
  +(warn.length?'<section class="card section"><h2>À surveiller</h2><ul class="x6alerts">'+warn.slice(0,6).map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></section>':'');
}
function coOverview(owned){
 const fin=owned.map(i=>{const b=s.businesses[i],f=businessFinance(b,i);return {i,b,f,name:businessName(b,i),sec:sectors[companies[i].sector]};});
 const maxRev=Math.max(.0001,...fin.map(x=>x.f.revenue)), totalRev=Math.max(.0001,sum(fin,x=>x.f.revenue));
 const by={};for(const x of fin)by[x.sec]=(by[x.sec]||0)+Math.max(0,x.f.revenue);
 let slices=Object.entries(by).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 const warn=[];let hiring=0;
 for(const x of fin){
  if(x.f.net<0)warn.push([0,x.name+' perd de l’argent ('+compact(x.f.net)+' / s).']);
  if(x.b.stress>70)warn.push([1,x.name+' est très sollicitée (stress '+Math.round(x.b.stress)+' / 100).']);
  if(x.b.staff.length===0)warn.push([1,x.name+' n’a aucun salarié.']);
  else if(x.b.staff.length<maxTeam(x.b)&&x.f.net>0)hiring++;
  if(x.b.office.loan>0)warn.push([1,x.name+' a un crédit professionnel de '+compact(x.b.office.loan)+'.']);
 }
 if(hiring)warn.push([2,hiring+' société'+(hiring>1?'s peuvent':' peut')+' encore recruter (Entreprises › Employés, ou un responsable RH pour le faire à ta place).']);
 warn.sort((a,b)=>a[0]-b[0]);
 const ordered=fin.slice().sort((a,b)=>b.f.revenue-a.f.revenue);
 return '<section class="card section"><h2>Carte du groupe</h2><p class="muted">La largeur de chaque case suit le chiffre d’affaires, la couleur le résultat : vert si la société gagne, rouge si elle perd. Clique pour ouvrir la société.</p><div class="ov-co">'
  +ordered.map(x=>{const m=x.f.revenue>0?x.f.net/x.f.revenue:-1, w=Math.max(8,Math.round(x.f.revenue/maxRev*100));return '<button class="ov-cot" data-action="companyPanel" data-i="'+x.i+'" data-j="0" style="flex:'+w+' 1 '+(60+w)+'px;background:'+mkBg(clip(m/6,-.06,.06))+'" title="'+esc(x.name+' · CA '+compact(x.f.revenue)+' / s · résultat '+compact(x.f.net)+' / s')+'"><b>'+esc(x.name)+'</b><small>'+esc(x.sec)+'</small><span>'+compact(x.f.net)+' / s</span></button>';}).join('')+'</div></section>'
  +'<div class="split section"><section class="card"><h2>Chiffre d’affaires et charges</h2>'+ordered.slice(0,10).map(x=>{const w=x.f.revenue/maxRev*100, cost=Math.max(0,x.f.revenue-x.f.net), rw=x.f.revenue>0?(x.f.net>=0?w*cost/x.f.revenue:w):0, gw=x.f.net>0&&x.f.revenue>0?w*x.f.net/x.f.revenue:0;
   return '<div class="ov-bar"><span>'+esc(x.name)+'</span><div class="ov-track flex"><i style="width:'+rw.toFixed(1)+'%;background:var(--red)"></i><i style="width:'+gw.toFixed(1)+'%;background:var(--green)"></i></div><b>'+compact(x.f.revenue)+'</b></div>';}).join('')
  +'<p class="muted">La longueur de la barre suit le chiffre d’affaires. Rouge : part absorbée par les charges (salaires, frais fixes, impôts). Vert : résultat net.</p></section>'
  +'<section class="card"><h2>Chiffre d’affaires par secteur</h2>'+(slices.length?'<div class="mk-alloc">'+mkDonut(slices,sum(slices,x=>x[1]),'CA / s')+'<div>'+slices.map((x,k)=>'<div class="dz-row"><span class="dz-dot" style="background:'+MK_COL[k%MK_COL.length]+'"></span><span>'+esc(x[0])+'</span><b>'+Math.round(x[1]/totalRev*100)+' %</b></div>').join('')+'</div></div>':'<p class="muted">Aucun chiffre d’affaires pour l’instant.</p>')+'</section></div>'
  +(warn.length?'<section class="card section"><h2>À surveiller</h2><ul class="x6alerts">'+warn.slice(0,7).map(w=>'<li class="'+(w[0]===0?'bad':'')+'">'+esc(w[1])+'</li>').join('')+'</ul></section>':'');
}
Object.assign(actions,{estOpen:i=>{listingMode='owned';listingPage=0;render(true);}});
uiActions('estOpen');
