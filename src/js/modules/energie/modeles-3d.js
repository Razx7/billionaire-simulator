/* ===== Énergie : maquettes 3D des six centrales (WebGL brut, géométrie T3 de trophees-3d.js) =====
   Direction artistique commune (modules/style-3d.js) : maquette sur socle vert sauge à tranche en terre, lumière en haut à gauche.
   NRG_MODELS[k]() renvoie {parts, yaw, pitch} ; une pièce : {g (géométrie), c (couleur #hex), m (métal 0-1), gl (brillance 0-1),
   e (émission), pulse (battement de l'émission), pat (motif procédural : 1 grain, 2 cellules solaires, 3 eau, 4 bardage, 5 dalles,
   6 fenêtres), spin {p, ax, sp} (rotation : pales, ventilateurs), rise {p, h, sp, ph, s0, s1} (vapeur qui monte et se dissipe)}.
   Rendu : ombres portées (carte d'ombres 1024², filtrage 3 × 3) depuis la lumière commune, occlusion au contact du sol,
   liseré froid, tonalité ACES. Les pièces statiques de même matière sont fusionnées (peu d'appels de dessin).
   - Vignettes : rendu unique en WebP (cache nrg3dCache), une image par tâche (file nrg3dQueue).
   - Vitrine de la page Énergie (canvas #nrgStage) : la maquette choisie tourne (pales, vapeur, plasma…), glisser pour la faire pivoter.
     La boucle requestAnimationFrame ne tourne que sur la page Énergie, onglet visible, vitrine à l'écran ; elle s'arrête d'elle-même
     dès qu'une de ces conditions manque (relancée par render). Si l'on réduit les animations : une image fixe.
   Sans WebGL : icône SVG. Aucun rng() (aléa visuel : hash32), rien n'est sauvegardé. */
/* le vert du socle, un peu assombri : l'éclairage WebGL l'avive par rapport aux scènes dessinées */
const NRG_GRASS='#3f6a4c';
const NRG_MODELS=(()=>{
 const PI=Math.PI;
 /* ---- primitives ---- */
 const B=(w,h,d,x,y,z,o,bv)=>T3.xf(T3.box(w,h,d,bv==null?Math.min(w,h,d)*.08:bv,0),Object.assign({t:[x,y+h/2,z]},o||{}));
 const C=(r,h,x,y,z,seg)=>T3.xf(T3.cyl(r,h,seg||24,0),{t:[x,y,z]});
 const S=(r,x,y,z,seg)=>T3.xf(T3.sphere(r,seg||14,0),{t:[x,y,z]});
 const L=(prof,seg,x,y,z)=>T3.xf(T3.lathe(prof,seg||40,0),{t:[x,y,z]});
 const TOR=(R,r,x,y,z,seg)=>T3.xf(T3.torus(R,r,seg||40,8,0,2*PI,0),{rx:PI/2,t:[x,y,z]});
 /* cylindre de a vers b */
 function tube(a,b,r,seg){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1e-6;
  return T3.xf(T3.cyl(r,l,seg||8,0),{rx:Math.acos(Math.max(-1,Math.min(1,d[1]/l))),ry:Math.atan2(d[0],d[2]),t:a});
 }
 /* fusion de géométries (même matière) */
 function merge(list){const g={p:[],n:[],k:0};list.forEach(x=>{for(let i=0;i<x.p.length;i++){g.p.push(x.p[i]);g.n.push(x.n[i]);}});return g;}
 /* câble qui pend entre deux points */
 function wire(a,b,sag){
  const out=[],N=7;let prev=a;
  for(let i=1;i<=N;i++){const u=i/N,p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u];out.push(tube(prev,p,.005,5));prev=p;}
  return merge(out);
 }
 /* ---- éléments de décor communs ---- */
 const GRAVEL='#b9ad94',CONCRETE='#cfccc4',STEEL='#aab3bf',WHITE='#eef1f4',DARK='#2b313c';
 const base=(col,pat)=>({g:T3.xf(T3.extrude(T3.rrect(2.7,2.7,.28,8),.09,.035,0),{rx:-PI/2,t:[0,-.09,0]}),c:col,pat:pat==null?1:pat});
 const skirt=()=>({g:T3.xf(T3.extrude(T3.rrect(2.76,2.76,.3,8),.06,.02,0),{rx:-PI/2,t:[0,-.2,0]}),c:ART3D.ground.left,pat:1});
 /* bande plate (route, gravier, dalle) de a vers b, largeur w, épaisseur h */
 function strip(a,b,w,h,col,pat){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  return {g:T3.xf(T3.box(w,h||.012,l,0,0),{ry:Math.atan2(dx,dz),t:[(a[0]+b[0])/2,(h||.012)/2,(a[1]+b[1])/2]}),c:col||GRAVEL,pat:pat==null?1:pat};
 }
 /* arbre : feuillu (houppier ovale) ou conifère (deux cônes), selon k */
 function tree(x,z,s,k){
  s=s||1;k=k||0;const leaf=ART3D.tree.leaf[k%3];
  if(k%3===2)return [{g:C(.018*s,.08*s,x,0,z,8),c:ART3D.tree.trunk},
   {g:merge([L([[.1*s,0],[0,.24*s]],12,x,.06*s,z),L([[.075*s,0],[0,.2*s]],12,x,.18*s,z)]),c:'#2f6b47',pat:1,gl:.1}];
  const e=[];for(let i=0;i<=8;i++){const a=-PI/2+PI*i/8;e.push([Math.cos(a)*.1*s,(Math.sin(a)+1)*.14*s]);}e[0][0]=0;e[8][0]=0;
  return [{g:C(.018*s,.12*s,x,0,z,8),c:ART3D.tree.trunk},{g:L(e,14,x,.09*s,z),c:leaf,pat:1,gl:.12}];
 }
 const trees=l=>l.map(([x,z,s],k)=>tree(x,z,s,k)).flat();
 /* pylône électrique en treillis (hauteur h), bras orientés selon ry */
 function pylon(x,z,h,ry){
  const legs=[],w=.09,t=.025,c=Math.cos(ry||0),sn=Math.sin(ry||0),R=(px,pz)=>[x+px*c+pz*sn,0,z-px*sn+pz*c];
  const at=(px,py,pz)=>{const q=R(px,pz);return [q[0],py,q[2]];};
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>legs.push(tube(at(i*w,0,j*w),at(i*t,h,j*t),.009,5)));
  for(let k=1;k<4;k++){const y=h*k/4,r=w+(t-w)*k/4;[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c2,d])=>legs.push(tube(at(a*r,y,b*r),at(c2*r,y,d*r),.005,4)));}
  [.78,1].forEach((f,k)=>{const y=h*f,a=k?.16:.24;legs.push(tube(at(-a,y,0),at(a,y,0),.008,5));
   [-a,a].forEach(px=>legs.push(tube(at(px,y,0),at(px,y-.05,0),.006,5)));});
  return {g:merge(legs),c:STEEL,m:.6,gl:.4,tips:[at(-.24,h*.78-.05,0),at(.24,h*.78-.05,0),at(-.16,h-.05,0),at(.16,h-.05,0)]};
 }
 /* ligne entre deux pylônes */
 const line=(p,q,sag)=>({g:merge(p.tips.map((a,i)=>wire(a,q.tips[i],sag||.05))),c:'#20242c',m:.3});
 /* petit transformateur : cuve, ailettes, isolateurs */
 function transformer(x,z,s){
  s=s||1;const P=[{g:B(.2*s,.16*s,.14*s,x,0,z),c:'#7d8796',m:.35,gl:.5}];
  const f=[];for(let i=0;i<5;i++)f.push(B(.012*s,.12*s,.1*s,x-.1*s-.012*s,.02*s,z-.04*s+i*.02*s,null,0));P.push({g:merge(f),c:'#6c7584',m:.4});
  P.push({g:merge([-1,0,1].map(i=>C(.012*s,.07*s,x+i*.06*s,.16*s,z,8))),c:'#c9a46a',gl:.7});
  return P;
 }
 /* volute de vapeur ou de fumée : n boules qui montent de p sur h, grossissent puis disparaissent */
 const plume=(p,h,n,sp,col,s0,s1)=>Array.from({length:n},(_,i)=>({g:S(.1,p[0],p[1],p[2],14),c:col||'#eef2f7',e:.06,gl:.02,
  rise:{p,h,sp:sp||.12,ph:i/n,s0:s0||.5,s1:s1||1.6,dx:.2+.12*hash32(i,7,3)}}));
 /* bâtiment : bloc, toit, bandeau de fenêtres éclairées sur la face avant */
 function building(x,z,w,h,d,col,roof,ry){
  const o={ry:ry||0};
  return [{g:B(w,h,d,x,0,z,o),c:col,pat:4,gl:.25},{g:B(w+.02,.025,d+.02,x,h,z,o),c:roof||'#8a929e',gl:.3},
   {g:T3.xf(T3.box(w*.86,h*.16,.006,0,0),{ry:ry||0,t:[x+Math.sin(ry||0)*(d/2+.004),h*.62,z+Math.cos(ry||0)*(d/2+.004)]}),c:'#ffd9a0',e:.9,pat:6}];
 }

 return [
  /* 0 · ferme solaire : 3 rangées de tables inclinées vers la lumière, onduleurs, transformateur, ligne aérienne, chemins de gravier */
  ()=>{
   const P=[base(NRG_GRASS),skirt()],frames=[],cells=[],legs=[];
   P.push(strip([-1.3,1.02],[1.3,1.02],.14),strip([.62,1.02],[.62,-1.25],.1));
   for(let r=0;r<3;r++)for(let c=0;c<4;c++){
    const x=-1.0+c*.5,z=-.88+r*.6,tilt=.48,o={rx:tilt,t:[x,.27,z]};
    frames.push(T3.xf(T3.box(.46,.018,.34,.004,0),o));
    cells.push(T3.xf(T3.box(.44,.02,.32,.003,0),{rx:tilt,t:[x,.272+.004,z]}));
    [-.18,.18].forEach(dx=>{legs.push(tube([x+dx,0,z+.11],[x+dx,.27-.11*Math.sin(tilt),z+.11],.009,6),tube([x+dx,0,z-.11],[x+dx,.27+.11*Math.sin(tilt),z-.11],.009,6));});
   }
   P.push({g:merge(frames),c:'#cfd6df',m:.8,gl:.7},{g:merge(cells),c:'#173a7a',m:.6,gl:.95,pat:2},{g:merge(legs),c:'#8e99a8',m:.7,gl:.4});
   /* poste de livraison : dalle, deux onduleurs, transformateur, clôture */
   P.push({g:B(.62,.03,.42,.98,0,.62),c:CONCRETE,pat:1});
   P.push({g:merge([B(.14,.2,.12,.82,.03,.55),B(.14,.2,.12,.98,.03,.55)]),c:WHITE,gl:.35},{g:merge([B(.1,.03,.005,.82,.15,.612,null,0),B(.1,.03,.005,.98,.15,.612,null,0)]),c:DARK});
   P.push(...transformer(1.15,.66,.9));
   const fence=[];for(let i=0;i<=6;i++)fence.push(C(.006,.12,.68+i*.1,0,.84,5));fence.push(tube([.68,.1,.84],[1.28,.1,.84],.004,4),tube([.68,.05,.84],[1.28,.05,.84],.004,4));
   P.push({g:merge(fence),c:'#9aa4b1',m:.6});
   const p1=pylon(1.12,.18,.62,0),p2=pylon(1.12,-.95,.62,0);P.push(p1,p2,line(p1,p2,.04));
   P.push(...trees([[-1.18,1.18,1],[-.9,1.22,.8],[-1.2,.86,.75],[.25,1.2,.85],[1.22,1.2,.8]]));
   return {parts:P,yaw:.5,pitch:.5};},

  /* 1 · parc éolien : trois éoliennes sur des buttes, chemins, poste électrique, ligne */
  ()=>{
   const P=[base(NRG_GRASS),skirt()];
   function turbine(x,z,sc,sp,ph){
    const mound=.11*sc,H=1.9*sc,Lb=.66*sc,out=[];
    out.push({g:L([[0,mound],[.3*sc,mound*.92],[.5*sc,mound*.55],[.66*sc,0]],40,x,0,z),c:NRG_GRASS,pat:1});
    out.push({g:C(.12*sc,.025,x,mound-.01,z,24),c:CONCRETE,pat:1});
    out.push({g:L([[0,0],[.068*sc,0],[.068*sc,0],[.05*sc,H*.5],[.034*sc,H],[.034*sc,H],[0,H]],28,x,mound,z),c:WHITE,gl:.55});
    const top=mound+H,hub=[x,top+.03*sc,z+.2*sc];
    out.push({g:T3.xf(T3.box(.12*sc,.11*sc,.34*sc,.035*sc,0),{t:[x,top+.03*sc,z+.02*sc]}),c:'#f4f6f9',gl:.6});
    out.push({g:T3.xf(T3.lathe([[0,0],[.058*sc,0],[.05*sc,.05*sc],[.028*sc,.1*sc],[0,.12*sc]],24,0),{rx:PI/2,t:[hub[0],hub[1],hub[2]-.02*sc]}),c:'#f7f9fb',gl:.6,spin:{p:hub,ax:'z',sp,ph}});
    const blades=[],tips=[];
    for(let a=0;a<3;a++){
     const rz=a*2*PI/3+(ph||0);
     blades.push(T3.xf(T3.extrude([[-.03*sc,0],[.042*sc,0],[.034*sc,Lb*.28],[.02*sc,Lb*.84],[-.012*sc,Lb*.84],[-.026*sc,Lb*.36]],.007*sc,.002*sc,0),{rz,t:hub}));
     tips.push(T3.xf(T3.extrude([[-.012*sc,Lb*.84],[.02*sc,Lb*.84],[.012*sc,Lb],[0,Lb+.012*sc],[-.008*sc,Lb*.95]],.007*sc,.002*sc,0),{rz,t:hub}));
    }
    out.push({g:merge(blades),c:'#fbfcfd',gl:.55,spin:{p:hub,ax:'z',sp}},{g:merge(tips),c:'#e5484d',gl:.4,spin:{p:hub,ax:'z',sp}});
    return out;
   }
   P.push(strip([-.7,-.55],[-.05,.4],.1),strip([.65,-.25],[-.05,.4],.1),strip([-.05,.4],[.85,.95],.1),strip([.85,.95],[1.3,.95],.1));
   P.push(...turbine(-.7,-.55,.82,1.5,.2),...turbine(.65,-.25,.95,1.15,1.1),...turbine(-.42,.62,.7,1.8,2.3));
   P.push({g:B(.5,.03,.36,.92,0,.86),c:CONCRETE,pat:1},...building(.82,.84,.2,.16,.16,'#e9edf2','#7f8894'),...transformer(1.02,.86,.8));
   const p1=pylon(1.05,.35,.6,PI/2),p2=pylon(1.05,-.9,.6,PI/2);P.push(p1,p2,line(p1,p2,.04));
   P.push(...trees([[-1.15,1.15,1],[-1.2,.85,.8],[.3,1.18,.85],[1.2,-1.2,.8],[-1.2,-1.15,.9],[.2,-1.15,.7]]));
   return {parts:P,yaw:.4,pitch:.42};},

  /* 2 · barrage voûte : gorge rocheuse, retenue, voûte courbe, évacuateurs, usine au pied, rivière, ligne */
  ()=>{
   const P=[base('#3c5c45'),skirt()],ROCK='#7f776d',TOP=.72;
   /* plateaux : tranche en terre (comme le socle), dessus herbeux ; parois rocheuses inclinées vers la gorge */
   P.push({g:merge([B(.42,TOP,2.7,-1.14,0,0,null,.02),B(.42,TOP,2.7,1.14,0,0,null,.02)]),c:ART3D.ground.left,pat:1});
   const slope=sgn=>{const prof=[[-.93,0],[-.76,0],[-.72,.2],[-.66,.42],[-.7,.58],[-.64,TOP],[-.93,TOP]].map(([x,y])=>[x*sgn,y]);
    return T3.extrude(prof,1.35,.01,0);};
   P.push({g:merge([slope(1),slope(-1)]),c:ROCK,pat:1,gl:.15});
   P.push({g:merge([B(.72,.03,2.7,-.99,TOP,0,null,.012),B(.72,.03,2.7,.99,TOP,0,null,.012)]),c:NRG_GRASS,pat:1});
   const rocks=[];for(let i=0;i<10;i++){const sgn=i%2?1:-1;rocks.push(S(.04+.04*hash32(i,3,9),sgn*(.68+.05*hash32(i,4,9)),.05+.55*hash32(i,5,9),-1.2+2.4*hash32(i,6,9),8));}
   P.push({g:merge(rocks),c:'#6f665b',pat:1});
   /* retenue en amont */
   {const arc=[];for(let i=0;i<=16;i++){const a=-.6+1.2*i/16;arc.push([1.3*Math.sin(a),1.15-1.3*Math.cos(a)-.1]);}
    const poly=arc.concat([[arc[16][0],-1.35],[arc[0][0],-1.35]]);
    P.push({g:T3.xf(T3.extrude(poly,.3,0,0),{rx:PI/2,t:[0,.3,0]}),c:'#2a6fc4',m:.2,gl:.95,pat:3});}
   /* voûte : segments sur un arc de rayon 1.3, centre en aval */
   const segs=[],crest=[],rail=[],Rr=1.3,cz=1.15,n=25,DH=.7;
   for(let i=0;i<n;i++){const a=-.6+1.2*i/(n-1),x=Rr*Math.sin(a),z=cz-Rr*Math.cos(a);
    segs.push(T3.xf(T3.extrude([[-.09,0],[.13,0],[.06,DH],[-.09,DH]],.04,0,0),{ry:a+PI/2,t:[x,0,z]}));
    crest.push(T3.xf(T3.box(.075,.03,.2,0,0),{ry:a,t:[x,DH+.015,z]}));
    rail.push(T3.xf(T3.box(.075,.03,.008,0,0),{ry:a,t:[x+Math.sin(a)*.1,DH+.045,z+Math.cos(a)*.1]}));}
   P.push({g:merge(segs),c:'#d8d6cf',pat:1,gl:.2},{g:merge(crest),c:'#a9a79f',pat:1},{g:merge(rail),c:'#e9ecef',m:.5});
   /* évacuateurs : deux nappes d'eau blanche, écume au pied */
   [-.18,.18].forEach(x=>{const a=Math.asin(x/Rr),z=cz-Rr*Math.cos(a);
    P.push({g:T3.xf(T3.extrude([[-.05,0],[.05,0],[.05,DH],[-.05,DH]],.012,0,0),{ry:a,rx:-.17,t:[x,0,z+.13]}),c:'#e3f3ff',e:.5,pulse:.3,pat:3,gl:.9});
    P.push({g:merge([S(.06,x,.05,z+.2,10),S(.05,x+.06,.04,z+.26,10),S(.045,x-.05,.035,z+.27,10)]),c:'#f4fbff',e:.35,pulse:.25});});
   /* rivière en aval */
   P.push({g:B(1.4,.05,1.25,0,0,.72,null,0),c:'#2f7fd6',m:.2,gl:.95,pat:3});
   /* usine hydroélectrique au pied, conduites forcées */
   P.push(...building(.42,.5,.3,.22,.22,'#cfd3d8','#6f7884'));
   P.push({g:merge([tube([.34,.62,-.02],[.36,.16,.4],.03,10),tube([.5,.62,0],[.5,.16,.4],.03,10)]),c:'#59616e',m:.6,gl:.5});
   const up=o=>({...o,g:T3.xf(o.g,{t:[0,TOP+.03,0]})});
   P.push(...transformer(1.0,.45,.8).map(up),...building(1.02,.85,.22,.14,.18,'#e9edf2','#7f8894').map(up));
   const p1=pylon(1.05,.1,.5,0),p2=pylon(1.05,-1.0,.5,0);[p1,p2].forEach(p=>{p.g=T3.xf(p.g,{t:[0,TOP+.03,0]});p.tips=p.tips.map(q=>[q[0],q[1]+TOP+.03,q[2]]);});P.push(p1,p2,line(p1,p2,.04));
   P.push(...trees([[-1.1,1.1,.9],[-1.0,-.95,.85],[-1.2,.35,.75],[-1.05,-.3,.9],[1.2,-.5,.8],[-.9,.7,.7]]).map(up));
   return {parts:P,yaw:.55,pitch:.5};},

  /* 3 · cycle combiné au gaz : salle des turbines, chaudière de récupération, cheminée, aérocondenseur à ventilateurs, sphères, tuyauteries */
  ()=>{
   const P=[base('#5d6573',5),skirt()];
   P.push(strip([-1.3,1.05],[1.3,1.05],.16,.012,'#3d4350',1));
   P.push(...building(-.42,.42,1.0,.42,.5,'#d9dde3','#8f98a4'));
   P.push({g:B(.3,.16,.3,-.75,.42,.42),c:'#bfc6cf',pat:4});
   P.push({g:B(.44,.66,.5,.36,0,.42),c:'#c4cbd4',pat:4,gl:.3},{g:B(.46,.03,.52,.36,.66,.42),c:'#8a939f'});
   P.push({g:B(.16,.18,.3,.06,.18,.42),c:'#a9b1bc',m:.3});
   /* cheminée : fût, bandes, passerelles, panache */
   const sx=.72,sz=.42,sh=1.7;
   P.push({g:L([[0,0],[.13,0],[.13,0],[.11,sh],[.11,sh],[0,sh]],28,sx,0,sz),c:'#e8ebef',gl:.4});
   P.push({g:merge([C(.116,.09,sx,1.3,sz,28),C(.113,.09,sx,1.52,sz,28)]),c:'#e04848',gl:.4});
   P.push({g:merge([TOR(.135,.012,sx,1.05,sz),TOR(.13,.012,sx,1.42,sz),TOR(.12,.016,sx,sh,sz)]),c:'#59616e',m:.6});
   P.push({g:B(.2,.14,.06,.58,.5,sz),c:'#9aa3ae'});
   P.push(...plume([sx,sh+.05,sz],.5,4,.1,'#d5dbe4',.35,1.3));
   /* aérocondenseur : plateau sur pieds, 6 ventilateurs */
   const deckY=.48,dx0=-.75,dz0=-.55;
   const lg=[];for(let i=0;i<4;i++)for(let j=0;j<2;j++)lg.push(tube([dx0-.38+i*.25,0,dz0-.17+j*.34],[dx0-.38+i*.25,deckY,dz0-.17+j*.34],.016,6));
   P.push({g:merge(lg),c:'#8c96a3',m:.5},{g:B(.9,.06,.46,dx0,deckY,dz0),c:'#b8c0ca',pat:4});
   const rings=[],fans=[];
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){const fx=dx0-.28+i*.28,fz=dz0-.11+j*.22;rings.push(TOR(.095,.012,fx,deckY+.075,fz,28));
    P.push({g:merge([0,1,2,3].map(b=>T3.xf(T3.box(.17,.006,.035,.003,0),{ry:b*PI/4,t:[fx,deckY+.07,fz]}))),c:'#3b434f',m:.4,spin:{p:[fx,0,fz],ax:'y',sp:3+i*.3+j*.2}});}
   P.push({g:merge(rings),c:'#d3d8df',m:.4,gl:.5});
   /* sphères de stockage */
   [[.62,-.62],[1.0,-.25]].forEach(([x,z])=>{P.push({g:S(.21,x,.38,z,20),c:'#f2f4f7',m:.25,gl:.7},{g:TOR(.212,.01,x,.38,z,32),c:'#9aa3ae',m:.5});
    P.push({g:merge([0,1,2,3,4,5].map(i=>{const a=i*PI/3;return tube([x+Math.cos(a)*.17,0,z+Math.sin(a)*.17],[x+Math.cos(a)*.19,.36,z+Math.sin(a)*.19],.01,5);})),c:'#8e98a5',m:.5});});
   /* tuyauterie jaune (gaz) sur racks */
   const pipes=[tube([1.3,.14,-.95],[.62,.14,-.95],.024,8),tube([.62,.14,-.95],[.62,.14,-.1],.024,8),tube([.62,.14,-.1],[.1,.14,-.1],.024,8),tube([.1,.14,-.1],[.1,.14,.17],.024,8),
    tube([1.3,.2,-.9],[1.0,.2,-.9],.018,8),tube([1.0,.2,-.9],[1.0,.2,-.48],.018,8)];
   P.push({g:merge(pipes),c:'#f2b705',m:.3,gl:.6});
   P.push({g:merge([[.95,-.95],[.62,-.55],[.35,-.1]].map(([x,z])=>B(.04,.16,.12,x,0,z))),c:'#7d8796',m:.4});
   P.push(...transformer(-.95,.95,1),...transformer(-.65,.95,1));
   return {parts:P,yaw:.6,pitch:.48};},

  /* 4 · centrale nucléaire : deux tours aéroréfrigérantes et leurs panaches, bâtiment réacteur, salle des machines, prise d'eau, poste */
  ()=>{
   const P=[base(NRG_GRASS),skirt()];
   P.push({g:B(2.0,.02,1.6,.1,0,-.05),c:'#bdbab3',pat:5});
   P.push({g:B(.28,.05,2.6,-1.18,0,0,null,0),c:'#2f7fd6',m:.2,gl:.95,pat:3});
   P.push(strip([-1.0,1.08],[1.3,1.08],.14,.012,'#3d4350',1));
   const tower=(x,z,s)=>{
    const prof=[];for(let i=0;i<=14;i++){const u=i/14,y=1.5*s*u,r=s*(.34+.24*Math.pow(Math.abs(u-.72)/.72,1.7)*(u<.72?1:.55));prof.push([r,y]);}
    P.push({g:L(prof,56,x,0,z),c:'#d9d5cd',pat:1,gl:.15});
    P.push({g:L(prof.slice(11).map(([r,y])=>[r+.004,y]),56,x,0,z),c:'#bdb8ae',pat:1});
    P.push({g:TOR(prof[14][0],.018,x,1.5*s,z,56),c:'#aaa59c'});
    const legs=[];for(let i=0;i<20;i++){const a=i/20*2*PI,r=prof[0][0];legs.push(tube([x+Math.cos(a)*r,0,z+Math.sin(a)*r],[x+Math.cos(a+.16)*(r-.02),.09,z+Math.sin(a+.16)*(r-.02)],.012,4));}
    P.push({g:merge(legs),c:'#8f8a82'});
    P.push(...plume([x,1.5*s+.04,z],.55,4,.07,'#f2f5f9',1.1*s,2.4*s));
   };
   tower(-.55,-.55,1);tower(.32,-.72,.86);
   /* îlot nucléaire */
   P.push({g:C(.3,.5,.62,0,.3,40),c:'#eceef1',gl:.35},{g:L([[.3,0],[.29,.07],[.25,.16],[.17,.24],[0,.28]],40,.62,.5,.3),c:'#f2f4f6',gl:.5},{g:TOR(.305,.012,.62,.5,.3,40),c:'#a6adb7'});
   P.push(...building(-.15,.42,.86,.34,.36,'#a8b8cb','#6f7b8a'));
   P.push({g:T3.xf(T3.extrude([[-.43,0],[.43,0],[0,.08]],.18,.005,0),{t:[-.15,.34,.42]}),c:'#7c8796',gl:.3});
   P.push(...building(.95,.62,.24,.16,.2,'#e6e9ed','#7f8894'));
   /* poste et départ de ligne */
   P.push(...transformer(1.05,.2,1),...transformer(1.05,-.05,1));
   const p1=pylon(1.15,-.45,.7,0),p2=pylon(1.15,-1.15,.7,0);P.push(p1,p2,line(p1,p2,.03));
   P.push(...trees([[-.9,1.18,.9],[-.65,1.22,.75],[.2,1.2,.8],[1.22,1.2,.8],[-.95,-1.2,.75]]));
   return {parts:P,yaw:.5,pitch:.42};},

  /* 5 · fusion : tokamak en coupe (plasma visible), 16 bobines en D, solénoïde, injecteurs, pont roulant, salle de contrôle */
  ()=>{
   const P=[base('#2b3242',5),skirt()];
   const hz=[B(2.3,.012,.05,0,0,1.12,null,0),B(2.3,.012,.05,0,0,-1.12,null,0),B(.05,.012,2.3,1.12,0,0,null,0),B(.05,.012,2.3,-1.12,0,0,null,0)];
   P.push({g:merge(hz),c:'#f2c230',e:.15});
   /* socle du cryostat */
   P.push({g:L([[0,0],[1.02,0],[1.02,0],[1.02,.1],[1.02,.1],[.9,.14],[.9,.14],[0,.14]],64,0,0,0),c:'#3e475c',m:.6,gl:.6});
   const Y=.68,R0=.72;
   /* plasma (anneau complet) et enceinte à vide en coupe (on voit le plasma par l'ouverture) */
   P.push({g:TOR(R0,.13,0,Y,0,72),c:'#f0a8ff',e:1.7,pulse:.3,gl:0});
   P.push({g:T3.xf(T3.torus(R0,.27,64,24,PI*.62,PI*2.06,0),{rx:PI/2,t:[0,Y,0]}),c:'#aeb8c8',m:.9,gl:.85});
   P.push({g:merge([T3.xf(T3.torus(R0,.275,4,24,PI*.6,PI*.62,0),{rx:PI/2,t:[0,Y,0]}),T3.xf(T3.torus(R0,.275,4,24,PI*2.06,PI*2.08,0),{rx:PI/2,t:[0,Y,0]})]),c:'#d68bff',e:.5});
   /* bobines toroïdales en D (cuivre), absentes de la coupe */
   const coils=[],Dp=[];
   for(let i=0;i<=18;i++){const th=i/18*PI;Dp.push([.32+.78*Math.sin(th),Y+.5*Math.cos(th)]);}
   Dp.push([.32,Y-.5]);
   for(let k=0;k<16;k++){const a=k/16*2*PI;if(a>PI*.58&&a<PI*1.0)continue;const ca=Math.cos(a),sa=Math.sin(a);
    for(let i=0;i<Dp.length;i++){const p=Dp[i],q=Dp[(i+1)%Dp.length];coils.push(tube([p[0]*ca,p[1],p[0]*sa],[q[0]*ca,q[1],q[0]*sa],.03,10));}}
   P.push({g:merge(coils),c:'#c8803f',m:.85,gl:.75});
   /* bobines poloïdales et solénoïde central */
   P.push({g:merge([TOR(1.1,.03,0,Y+.42,0,64),TOR(1.1,.03,0,Y-.42,0,64)]),c:'#8a93a6',m:.8});
   P.push({g:C(.16,1.36,0,.14,0,32),c:'#7d8799',m:.75,gl:.7},{g:merge([TOR(.165,.012,0,.6,0,32),TOR(.165,.012,0,1.0,0,32)]),c:'#d68bff',e:.8,pulse:.2},{g:C(.19,.06,0,1.5,0,32),c:'#59637a',m:.7});
   /* injecteurs de neutres */
   [[1.05,-.5,-2.4],[-.25,-1.05,-1.35]].forEach(([x,z,ry])=>{
    P.push({g:T3.xf(T3.box(.18,.18,.48,.02,0),{ry,t:[x,Y,z]}),c:'#5b6578',m:.6,gl:.5});
    P.push({g:tube([x,Y,z],[x*.55,Y,z*.55],.045,12),c:'#8f98aa',m:.8});});
   /* pont roulant */
   /* passerelle circulaire autour de l'enceinte */
   P.push({g:merge([TOR(1.16,.012,0,.36,0,72),TOR(1.16,.012,0,.3,0,72)]),c:'#c9d1db',m:.6},{g:merge(Array.from({length:24},(_,i)=>{const a=i/24*2*PI;return C(.008,.36,Math.cos(a)*1.16,0,Math.sin(a)*1.16,5);})),c:'#8a93a6',m:.6});
   /* salle de contrôle vitrée */
   P.push({g:B(.5,.22,.3,-.82,0,.85),c:'#c9d1db',pat:4},{g:B(.46,.08,.006,-.82,.1,1.0,null,0),c:'#7fe3ff',e:1.1,pat:6},{g:B(.52,.025,.32,-.82,.22,.85),c:'#6f7b8a'});
   P.push({g:merge([tube([-1.25,.08,-.4],[-.95,.08,-.4],.03,8),tube([-.95,.08,-.4],[-.95,.08,-.2],.03,8),tube([-1.25,.14,-.3],[-.98,.14,-.3],.022,8)]),c:'#b7c3d6',m:.7});
   return {parts:P,yaw:.35,pitch:.55};}
 ];
})();

/* ---------- rendu ---------- */
let nrg3dGL=null,nrg3dOk=true;
const nrg3dCache={},nrg3dGeo={},nrg3dQueue=[];
const NRG_SM=1024,NRG_LD=(()=>{const l=Math.hypot(-.45,.85,.55);return [-.45/l,.85/l,.55/l];})();   /* lumière commune, en haut à gauche */
const nrgLin=h=>{const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(v=>Math.pow(v,2.2));};
const NRG_VS='attribute vec3 p,n;uniform mat4 M,VP,LVP;varying vec3 vN,vW,vO;varying vec4 vL;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vO=p;vN=mat3(M)*n;vL=LVP*w;gl_Position=VP*w;}';
const NRG_FS=`precision highp float;varying vec3 vN,vW,vO;varying vec4 vL;
uniform vec3 col,eye,ld;uniform float metal,gloss,emis,pat,tm;uniform sampler2D sm;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float unpack(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shadow(float nl){
 vec3 s=vL.xyz/vL.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;
 float b=.0015+.004*(1.-nl),o=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){o+=s.z-b>unpack(texture2D(sm,s.xy+vec2(float(i),float(j))*1.4/${NRG_SM}.))?0.:1.;}
 return o/9.;}
void main(){
 vec3 N=normalize(vN),V=normalize(eye-vW);if(dot(N,V)<0.)N=-N;
 vec3 c0=col;float mt=metal,gl=gloss,em=emis;
 if(pat>.5&&pat<1.5){c0*=.86+.28*vn(vO*9.)+.06*vn(vO*31.);}
 else if(pat<2.5){vec2 q=vec2(vO.x*11.,(vO.z+vO.y*.5)*8.);vec2 f=abs(fract(q)-.5);float ln=step(.44,max(f.x,f.y));c0=mix(c0,vec3(.55,.6,.68),ln*.55);gl=mix(gl,.4,ln);c0*=.92+.12*vn(vO*40.);}
 else if(pat<3.5){vec3 d=vec3(sin(vO.x*14.+tm*1.7)+sin(vO.z*9.-tm*1.3),0.,cos(vO.z*13.+tm*1.5)+sin((vO.x+vO.z)*7.+tm));N=normalize(N+d*.05);c0*=.9+.15*vn(vO*6.+tm*.15);}
 else if(pat<4.5){float r=step(.5,fract((vO.x+vO.z)*26.));c0*=.9+.1*r;c0*=.94+.1*vn(vO*14.);}
 else if(pat<5.5){vec2 f=abs(fract(vO.xz*5.)-.5);c0*=mix(1.,.86,step(.475,max(f.x,f.y)));c0*=.94+.08*vn(vO*18.);gl=min(gl,.2);}
 else if(pat<6.5){float w=step(.25,fract((vO.x+vO.z)*22.))*step(.18,fract(vO.y*30.));em*=.25+.75*w;c0*=.5+.5*w;}
 vec3 L=ld,H=normalize(L+V);float nl=max(dot(N,L),0.),nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,5.);
 float sh=nl>0.?shadow(nl):0.;
 float ao=mix(.58,1.,smoothstep(0.,.28,vW.y));ao=mix(ao,1.,step(.85,N.y)*step(vW.y,.025));
 vec3 sky=vec3(.52,.64,.92),gnd=vec3(.3,.26,.22),amb=mix(gnd,sky,N.y*.5+.5)*.52*ao;
 vec3 R=reflect(-V,N);vec3 env=mix(vec3(.22,.25,.3),vec3(.8,.88,1.02),smoothstep(-.25,.65,R.y));
 float sp=pow(max(dot(N,H),0.),mix(12.,180.,gl))*mix(.04,1.4,gl)*(.4+.6*mt+.4*gl);
 vec3 c=c0*(amb*(1.-mt*.6)+vec3(1.,.95,.88)*nl*sh*1.2*(1.-mt*.5))+env*c0*mt*(.3+.7*fr)*ao+vec3(sp*sh)+env*gl*fr*.22*ao;
 c+=vec3(.36,.52,.86)*pow(1.-nv,3.)*.22*ao;
 c+=c0*em*1.6;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const NRG_DVS='attribute vec3 p;uniform mat4 M,LVP;void main(){gl_Position=LVP*(M*vec4(p,1.));}';
const NRG_DFS='precision highp float;void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}';
function nrg3dInit(){
 if(nrg3dGL||!nrg3dOk)return nrg3dGL;
 try{
  const c=document.createElement('canvas');c.width=720;c.height=480;
  const gl=c.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl){nrg3dOk=false;return null;}
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
  const prog=(vs,fs)=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
   if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');return pr;};
  const pr=prog(NRG_VS,NRG_FS),pd=prog(NRG_DVS,NRG_DFS);
  const U={};['M','VP','LVP','col','eye','ld','metal','gloss','emis','pat','tm','sm'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const UD={M:gl.getUniformLocation(pd,'M'),LVP:gl.getUniformLocation(pd,'LVP')};
  /* carte d'ombres : profondeur codée en RGBA (WebGL 1 sans extension) */
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,NRG_SM,NRG_SM,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST));
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,NRG_SM,NRG_SM);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const fbOk=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);
  const out=document.createElement('canvas');out.width=360;out.height=240;
  nrg3dGL={gl,c,pr,pd,U,UD,tex,fb,fbOk,ap:gl.getAttribLocation(pr,'p'),an:gl.getAttribLocation(pr,'n'),dp:gl.getAttribLocation(pd,'p'),out,ctx:out.getContext('2d')};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();nrg3dGL=null;Object.keys(nrg3dGeo).forEach(k=>delete nrg3dGeo[k]);});
 }catch(e){nrg3dOk=false;nrg3dGL=null;}
 return nrg3dGL;
}
/* géométrie sur la carte graphique : pièces statiques de même matière fusionnées, pièces animées à part */
function nrg3dMesh(R,k){
 if(nrg3dGeo[k])return nrg3dGeo[k];
 const gl=R.gl,d=NRG_MODELS[k]();let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 d.parts.forEach(o=>{if(o.rise){mx[1]=Math.max(mx[1],o.rise.p[1]+o.rise.h*.55);return;}const g=o.g;for(let i=0;i<g.p.length;i++){const a=i%3;mn[a]=Math.min(mn[a],g.p[i]);mx[a]=Math.max(mx[a],g.p[i]);}});
 const groups=new Map(),list=[];
 d.parts.forEach(o=>{
  if(o.spin||o.rise){list.push(o);return;}
  const key=[o.c,o.m||0,o.gl||0,o.e||0,o.pulse||0,o.pat||0].join('|');
  if(!groups.has(key))groups.set(key,{...o,g:{p:[],n:[]}});
  const t=groups.get(key).g;for(let i=0;i<o.g.p.length;i++){t.p.push(o.g.p[i]);t.n.push(o.g.n[i]);}
 });
 const m=[...groups.values(),...list].map(o=>{const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.g.p),gl.STATIC_DRAW);
  const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.g.n),gl.STATIC_DRAW);
  return {pb,nb,n:o.g.p.length/3,col:nrgLin(o.c),m:o.m||0,gl:o.gl==null?.3:o.gl,e:o.e||0,pat:o.pat||0,spin:o.spin,rise:o.rise,pulse:o.pulse||0};});
 return nrg3dGeo[k]={m,mn,mx,yaw:d.yaw||0,pitch:d.pitch==null?.48:d.pitch};
}
/* rotation d'angle a autour de l'axe ax ('x','y','z') passant par le point p */
function nrgSpinMat(X,p,ax,a){
 const c=Math.cos(a),s=Math.sin(a);
 const R=ax==='z'?[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]:ax==='x'?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];
 return X.mul(X.tr(p[0],p[1],p[2]),X.mul(R,X.tr(-p[0],-p[1],-p[2])));
}
/* vapeur : la boule monte de h, dérive avec le vent, grossit puis s'efface (échelle → 0) */
function nrgRiseMat(X,r,t){
 const u=((t*r.sp+r.ph)%1+1)%1,sc=(r.s0+(r.s1-r.s0)*u)*(u>.75?(1-u)/.25:1)*Math.min(1,u*8+.15),p=r.p;
 const S=[sc,0,0,0,0,sc,0,0,0,0,sc,0,0,0,0,1];
 return X.mul(X.tr(p[0]+u*u*(r.dx||.15),p[1]+u*r.h,p[2]),X.mul(S,X.tr(-p[0],-p[1],-p[2])));
}
/* projection orthographique (carte d'ombres) */
const nrgOrtho=(r,n,f)=>[1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
/* dessine la maquette k dans le contexte (taille w × h), angle yaw, temps t (s) */
function nrg3dDraw(k,w,h,yaw,t){
 const R=nrg3dInit();if(!R||!NRG_MODELS[k])return null;
 const gl=R.gl;if(gl.isContextLost())return null;
 const g=nrg3dMesh(R,k),X=trp3dMat();
 const cy=(g.mn[1]+g.mx[1])/2,size=Math.max(g.mx[1]-g.mn[1],Math.hypot(g.mx[0]-g.mn[0],g.mx[2]-g.mn[2])*.82),fov=.52,aspect=w/h;
 const dist=size/2/Math.tan(fov/2)*1.22,p=g.pitch,eye=[0,cy+Math.sin(p)*dist,Math.cos(p)*dist];
 const M=X.rotY(g.yaw+yaw),VP=X.mul(X.persp(fov,aspect,dist*.2,dist*4),X.look(eye,[0,cy-.1,0]));
 /* lumière : orthographique, englobe la maquette (et la vapeur au-dessus) */
 const rad=Math.max(2.1,size*.85),ctr=[0,cy+.2,0],le=[ctr[0]+NRG_LD[0]*rad*2,ctr[1]+NRG_LD[1]*rad*2,ctr[2]+NRG_LD[2]*rad*2];
 const LVP=X.mul(nrgOrtho(rad,.1,rad*4),X.look(le,ctr));
 const mats=g.m.map(o=>o.spin?X.mul(M,nrgSpinMat(X,o.spin.p,o.spin.ax,t*o.spin.sp)):o.rise?X.mul(M,nrgRiseMat(X,o.rise,t)):M);
 if(R.fbOk){
  gl.useProgram(R.pd);gl.bindFramebuffer(gl.FRAMEBUFFER,R.fb);gl.viewport(0,0,NRG_SM,NRG_SM);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(R.UD.LVP,false,LVP);gl.disableVertexAttribArray(R.an);
  g.m.forEach((o,i)=>{if(o.rise||o.e>.6)return;gl.uniformMatrix4fv(R.UD.M,false,mats[i]);gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.dp);gl.vertexAttribPointer(R.dp,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,o.n);});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 gl.useProgram(R.pr);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const U=R.U;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniformMatrix4fv(U.LVP,false,R.fbOk?LVP:[0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1]);
 gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.ld,NRG_LD);gl.uniform1f(U.tm,t);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.tex);gl.uniform1i(U.sm,0);
 g.m.forEach((o,i)=>{
  gl.uniformMatrix4fv(U.M,false,mats[i]);gl.uniform3fv(U.col,o.col);gl.uniform1f(U.metal,o.m);gl.uniform1f(U.gloss,o.gl);gl.uniform1f(U.pat,o.pat);
  gl.uniform1f(U.emis,o.e*(o.pulse?1+o.pulse*Math.sin(t*2.4):1));
  gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.ap);gl.vertexAttribPointer(R.ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.nb);gl.enableVertexAttribArray(R.an);gl.vertexAttribPointer(R.an,3,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,o.n);
 });
 return R;
}
function nrg3dThumbRender(k){
 const R=nrg3dDraw(k,720,480,0,2.6);if(!R)return null;
 const x=R.ctx;x.clearRect(0,0,360,240);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(R.c,0,0,720,480,0,0,360,240);
 const u=R.out.toDataURL('image/webp',.9);return u&&u.length>200?u:null;
}
/* vignette : image si prête, sinon null (et mise en file) */
function nrg3dThumb(k){
 if(k in nrg3dCache)return nrg3dCache[k]||null;
 if(!nrg3dOk)return null;
 if(!nrg3dQueue.includes(k)){nrg3dQueue.push(k);if(nrg3dQueue.length===1)setTimeout(nrg3dPump,16);}
 return null;
}
function nrg3dPump(){
 const k=nrg3dQueue[0];if(k===undefined)return;
 if(!(k in nrg3dCache)){let u=null;if(nrg3dOk)try{u=nrg3dThumbRender(k);}catch(e){nrg3dOk=false;}nrg3dCache[k]=u||false;
  if(u)document.querySelectorAll('[data-n3="'+k+'"]').forEach(el=>{el.removeAttribute('data-n3');el.classList.add('n3');el.innerHTML='<img src="'+esc(u)+'" alt="" draggable="false">';});}
 nrg3dQueue.shift();if(nrg3dQueue.length)setTimeout(nrg3dPump,16);
}

/* ---------- vitrine animée (page Énergie seulement) ---------- */
const nrgView={sel:0,yaw:0,drag:null,raf:0,t0:0,last:0};
/* vitrine hors de l'écran (page défilée vers les cartes d'achat) : boucle arrêtée, relancée quand elle revient (IntersectionObserver) */
let nrgIO=null;
function nrgWatch(cv){
 if(!('IntersectionObserver' in window)||cv.dataset.io)return;cv.dataset.io='1';
 if(!nrgIO)nrgIO=new IntersectionObserver(es=>{es.forEach(e=>{e.target.dataset.vis=e.isIntersecting?'1':'0';if(e.isIntersecting)try{nrgStageKick();}catch(err){}});});
 nrgIO.observe(cv);
}
function nrgStageOk(cv){return cv&&cv.isConnected&&typeof tab!=='undefined'&&tab==='energy'&&!document.hidden&&cv.dataset.vis!=='0';}
/* le graphique générique (plot) dessine dans le premier <canvas> de la page : pas sur la vitrine */
{const _plot=plot;plot=function(){if(tab==='energy')return;_plot();};}
function nrgStageFrame(now){
 nrgView.raf=0;
 const cv=document.getElementById('nrgStage');if(!nrgStageOk(cv))return;
 const anim=typeof canAnimate==='function'&&canAnimate();
 if(now-nrgView.last>=31||!anim){
  nrgView.last=now;const t=(now-nrgView.t0)/1000;
  if(anim&&!nrgView.drag)nrgView.yaw+=.0045;
  const W=cv.width,H=cv.height,R=nrg3dDraw(nrgView.sel,Math.min(720,W),Math.min(480,H),nrgView.yaw,anim?t+2.6:2.6);
  if(R){const x=cv.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(R.c,0,480-Math.min(480,H),Math.min(720,W),Math.min(480,H),0,0,W,H);}
 }
 if(anim)nrgView.raf=requestAnimationFrame(nrgStageFrame);
}
function nrgStageKick(){
 const cv=document.getElementById('nrgStage');
 if(cv)nrgWatch(cv);
 if(!nrgStageOk(cv)||nrgView.raf)return;
 if(!cv.dataset.bound){cv.dataset.bound='1';
  cv.addEventListener('pointerdown',e=>{nrgView.drag={x:e.clientX,y:nrgView.yaw};try{cv.setPointerCapture(e.pointerId);}catch(err){}});
  cv.addEventListener('pointermove',e=>{if(nrgView.drag){nrgView.yaw=nrgView.drag.y+(e.clientX-nrgView.drag.x)*.012;if(!(typeof canAnimate==='function'&&canAnimate()))nrgStageKick();}});
  const up=()=>{nrgView.drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 }
 if(!nrgView.t0)nrgView.t0=performance.now();
 nrgView.raf=requestAnimationFrame(nrgStageFrame);
}
{const _render=render;render=function(...a){const r=_render.apply(this,a);try{nrgStageKick();}catch(e){}return r;};}
document.addEventListener('visibilitychange',()=>{try{nrgStageKick();}catch(e){}});
