/* ===== Trophées 3D : statuettes en métal poli rendues une seule fois en WebGL brut =====
   Une forme par catégorie (TROPHEE_CATS), 4 matériaux (bronze, argent, or, platine). Matériau : trpMat(x), déterministe —
   dans chaque catégorie, le dernier trophée de TROPHEES est en platine, les autres en bronze/argent/or par tiers, dans l'ordre.
   Rendu : géométrie construite à la main (révolution, extrusions biseautées, tores), un seul contexte WebGL hors écran (512 px,
   réduit à 256 px pour l'anticrénelage), converti en image WebP et mis en cache en mémoire par couple forme+matériau (≤ 40).
   Les images sont produites à la demande, une par tâche (setTimeout), seulement pour celles affichées. Sans WebGL : icône SVG.
   Éclairage commun (modules/style-3d.js) : lumière en haut à gauche, ombres portées par carte d'ombres (l'objet sur son socle et
   sur lui-même), occlusion de contact, liseré froid, tache d'ombre douce sous le socle. Matières (k) : 0 métal poli, 1 laque noire,
   2 métal sombre, 3 pierre taillée (couleur c), 4 métal à continents gravés (globe), 5 velours (couleur c), 6 plaque gravée.
   Aucune boucle d'animation, aucun rng(), rien n'est sauvegardé. */
const TRP_MATS=['bronze','argent','or','platine'];
function trpMat(x){
 const l=TROPHEES.filter(y=>y.cat===x.cat),i=l.indexOf(x),n=l.length;
 if(i<0)return 'bronze';
 if(i===n-1)return 'platine';
 return TRP_MATS[Math.min(2,Math.floor(i*3/(n-1)))];
}

/* ---------- géométrie : listes de triangles {p,n,k,c} (k : matière, c : couleur d'une pierre ou d'un velours) ---------- */
const T3=(()=>{
 const V=(x,y,z)=>[x,y,z],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
 function G(k){return {p:[],n:[],k:k||0};}
 function tri(g,a,b,c,na,nb,nc){g.p.push(...a,...b,...c);g.n.push(...na,...(nb||na),...(nc||na));}
 function flatTri(g,a,b,c,out){let n=nrm(cross(sub(b,a),sub(c,a)));if(out&&dot(n,out)<0)n=[-n[0],-n[1],-n[2]];tri(g,a,b,c,n);}
 function quad(g,a,b,c,d,na,nb,nc,nd){tri(g,a,b,c,na,nb,nc);tri(g,a,c,d,na,nc,nd);}
 /* révolution autour de Y ; un point répété marque une arête vive ; flat : facettes (gemme) */
 function lathe(prof,seg,k,flat){
  const g=G(k),runs=[[]];
  prof.forEach((q,i)=>{const r=runs[runs.length-1];if(i&&q[0]===prof[i-1][0]&&q[1]===prof[i-1][1])runs.push([q]);else r.push(q);});
  runs.forEach(run=>{
   if(run.length<2)return;
   const nn=run.map((q,i)=>{const a=run[Math.max(0,i-1)],b=run[Math.min(run.length-1,i+1)],dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy)||1;return [dy/l,-dr/l];});
   for(let j=0;j<seg;j++){
    const a0=j/seg*Math.PI*2,a1=(j+1)/seg*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    for(let i=0;i<run.length-1;i++){
     const [r0,y0]=run[i],[r1,y1]=run[i+1],[nr0,ny0]=nn[i],[nr1,ny1]=nn[i+1];
     const A=V(r0*c0,y0,r0*s0),B=V(r0*c1,y0,r0*s1),C=V(r1*c1,y1,r1*s1),D=V(r1*c0,y1,r1*s0);
     if(flat){const am=(a0+a1)/2,out=[Math.cos(am)*(nr0+nr1),ny0+ny1,Math.sin(am)*(nr0+nr1)];
      if(r0>1e-6)flatTri(g,A,B,C,out);if(r1>1e-6)flatTri(g,A,C,D,out);continue;}
     quad(g,A,B,C,D,V(nr0*c0,ny0,nr0*s0),V(nr0*c1,ny0,nr0*s1),V(nr1*c1,ny1,nr1*s1),V(nr1*c0,ny1,nr1*s0));
    }
   }
  });
  return g;
 }
 /* tore dans le plan XY (axe Z), arc a0→a1 */
 function torus(R,r,su,sv,a0,a1,k){
  const g=G(k),P=(u,v)=>{const cu=Math.cos(u),suu=Math.sin(u),cv=Math.cos(v),sv2=Math.sin(v);return [[(R+r*cv)*cu,(R+r*cv)*suu,r*sv2],[cv*cu,cv*suu,sv2]];};
  for(let i=0;i<su;i++)for(let j=0;j<sv;j++){
   const u0=a0+(a1-a0)*i/su,u1=a0+(a1-a0)*(i+1)/su,v0=j/sv*Math.PI*2,v1=(j+1)/sv*Math.PI*2;
   const A=P(u0,v0),B=P(u1,v0),C=P(u1,v1),D=P(u0,v1);quad(g,A[0],B[0],C[0],D[0],A[1],B[1],C[1],D[1]);
  }
  return g;
 }
 function sphere(r,seg,k){const p=[];for(let i=0;i<=seg;i++){const a=-Math.PI/2+Math.PI*i/seg;p.push([Math.cos(a)*r,Math.sin(a)*r]);}p[0][0]=0;p[seg][0]=0;return lathe(p,seg*2,k);}
 const area=P=>{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];});return a/2;};
 function earcut(P){ /* polygone simple CCW → indices de triangles */
  const idx=P.map((_,i)=>i),out=[];let guard=0;
  const inT=(p,a,b,c)=>{const s=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return s(a,b,p)>=0&&s(b,c,p)>=0&&s(c,a,p)>=0;};
  while(idx.length>3&&guard++<5000){
   let cut=false;
   for(let i=0;i<idx.length;i++){
    const ia=idx[(i+idx.length-1)%idx.length],ib=idx[i],ic=idx[(i+1)%idx.length],a=P[ia],b=P[ib],c=P[ic];
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=1e-9)continue;
    if(idx.some(j=>j!==ia&&j!==ib&&j!==ic&&inT(P[j],a,b,c)))continue;
    out.push([ia,ib,ic]);idx.splice(i,1);cut=true;break;
   }
   if(!cut)break;
  }
  if(idx.length===3)out.push(idx.slice());
  return out;
 }
 function inset(P,b){ /* décalage vers l'intérieur (onglets bornés) */
  const n=P.length;
  return P.map((p,i)=>{
   const a=P[(i+n-1)%n],c=P[(i+1)%n],e1=nrm([p[1]-a[1],a[0]-p[0],0]),e2=nrm([c[1]-p[1],p[0]-c[0],0]);
   const m=nrm([e1[0]+e2[0],e1[1]+e2[1],0]),l=Math.min(3*b,b/Math.max(.2,dot(m,e1)));
   return [p[0]-m[0]*l,p[1]-m[1]*l];
  });
 }
 /* extrusion le long de Z (de -d à +d) avec chanfrein b sur les deux faces */
 function extrude(P0,d,b,k){
  const P=area(P0)<0?P0.slice().reverse():P0,g=G(k),I=b>0?inset(P,b):P,T=earcut(I),n=P.length;
  T.forEach(([i,j,l])=>{tri(g,[I[i][0],I[i][1],d],[I[j][0],I[j][1],d],[I[l][0],I[l][1],d],[0,0,1]);tri(g,[I[i][0],I[i][1],-d],[I[l][0],I[l][1],-d],[I[j][0],I[j][1],-d],[0,0,-1]);});
  for(let i=0;i<n;i++){
   const j=(i+1)%n,p=P[i],q=P[j],out=nrm([q[1]-p[1],p[0]-q[0],0]),db=d-b;
   quad(g,[p[0],p[1],-db],[q[0],q[1],-db],[q[0],q[1],db],[p[0],p[1],db],out,out,out,out);
   if(b>0){
    const pi=I[i],qi=I[j],nf=nrm([out[0],out[1],1]),nb=nrm([out[0],out[1],-1]);
    quad(g,[p[0],p[1],db],[q[0],q[1],db],[qi[0],qi[1],d],[pi[0],pi[1],d],nf,nf,nf,nf);
    quad(g,[p[0],p[1],-db],[pi[0],pi[1],-d],[qi[0],qi[1],-d],[q[0],q[1],-db],nb,nb,nb,nb);
   }
  }
  return g;
 }
 const box=(w,h,dp,b,k)=>xf(extrude([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],dp/2,b,k),{});
 /* transformation : rotations X, Y, Z (rad) puis translation */
 function xf(g,o){
  const rx=o.rx||0,ry=o.ry||0,rz=o.rz||0,t=o.t||[0,0,0],sc=o.s||1;
  const R=v=>{let [x,y,z]=v,c,s;
   c=Math.cos(rx);s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];
   c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];
   c=Math.cos(rz);s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];return [x,y,z];};
  for(let i=0;i<g.p.length;i+=3){const p=R([g.p[i]*sc,g.p[i+1]*sc,g.p[i+2]*sc]),n=R([g.n[i],g.n[i+1],g.n[i+2]]);g.p[i]=p[0]+t[0];g.p[i+1]=p[1]+t[1];g.p[i+2]=p[2]+t[2];g.n[i]=n[0];g.n[i+1]=n[1];g.n[i+2]=n[2];}
  return g;
 }
 const rrect=(w,h,r,seg)=>{const P=[],c=[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]];
  c.forEach(([x,y,q])=>{for(let i=0;i<=seg;i++){const a=(q+i/seg)*Math.PI/2;P.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}});return P;};
 const cyl=(r,h,seg,k)=>lathe([[0,0],[r,0],[r,0],[r,h],[r,h],[0,h]],seg,k);
 /* tige de a à b (cylindre orienté) */
 const tube=(a,b,r,seg,k)=>{const d=sub(b,a),l=Math.hypot(d[0],d[1],d[2]);return xf(cyl(r,l,seg||10,k),{rx:Math.acos(d[1]/l),ry:Math.atan2(d[0],d[2]),t:a});};
 /* pierre taillée (cabochon facetté) posée sur +Z, couleur c */
 const gem=(r,h,c)=>{const g=lathe([[0,-h*.55],[r,0],[r,0],[r*.98,h*.12],[r*.98,h*.12],[r*.6,h*.42],[r*.6,h*.42],[0,h*.42]],8,3,true);g.c=c;return xf(g,{rx:Math.PI/2});};
 return {G,tri,quad,flatTri,lathe,torus,sphere,extrude,box,xf,rrect,cyl,tube,gem,nrm,dot,cross,sub};
})();

/* socle laqué noir à filet de métal, sous toutes les formes (y < 0) */
function trpPlinth(yaw){
 const P=[T3.lathe([[0,-.36],[.64,-.36],[.64,-.36],[.66,-.34],[.66,-.34],[.66,-.3],[.66,-.3],[.63,-.29],[.63,-.29],[.62,-.28],[.62,-.28],[.62,-.1],[.62,-.1],[.6,-.07],[.6,-.07],[.5,-.07],[.5,-.07],[.48,-.06],[.48,-.06],[0,-.06]],72,1),
  T3.xf(T3.torus(.625,.012,72,8,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,-.3,0]}),
  T3.xf(T3.torus(.6,.014,72,8,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,-.085,0]}),
  T3.lathe([[0,-.06],[.45,-.06],[.45,-.06],[.46,-.045],[.46,-.045],[.46,-.012],[.46,-.012],[.445,0],[.445,0],[0,0]],64,0)];
 /* plaque gravée cintrée, tournée vers le spectateur (l'objet est tourné de yaw au rendu) */
 const g=T3.G(6),a0=-yaw-.36,a1=-yaw+.36,n=18,r=.627,y0=-.255,y1=-.135,e=.006;
 for(let i=0;i<n;i++){const u=a0+(a1-a0)*i/n,v=a0+(a1-a0)*(i+1)/n,cu=Math.cos(u),su=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v);
  T3.quad(g,[r*su,y0,r*cu],[r*sv,y0,r*cv],[r*sv,y1,r*cv],[r*su,y1,r*cu],[su,0,cu],[sv,0,cv],[sv,0,cv],[su,0,cu]);
  T3.quad(g,[r*su,y1,r*cu],[r*sv,y1,r*cv],[(r-e)*sv,y1,(r-e)*cv],[(r-e)*su,y1,(r-e)*cu],[0,1,0]);
  T3.quad(g,[(r-e)*su,y0,(r-e)*cu],[(r-e)*sv,y0,(r-e)*cv],[r*sv,y0,r*cv],[r*su,y0,r*cu],[0,-1,0]);}
 [a0,a1].forEach((a,s)=>{const c=Math.cos(a),sn=Math.sin(a),o=s?[c,0,-sn]:[-c,0,sn];T3.quad(g,[(r-e)*sn,y0,(r-e)*c],[r*sn,y0,r*c],[r*sn,y1,r*c],[(r-e)*sn,y1,(r-e)*c],o);});
 P.push(g);
 return P;
}
const TRP_SHAPES={
 fortune(){ /* coupe à deux anses */
  const cup=T3.lathe([[0,0],[.36,0],[.36,0],[.36,.05],[.36,.05],[.28,.1],[.14,.18],[.075,.28],[.07,.38],[.12,.44],[.07,.5],[.07,.58],[.13,.66],[.28,.76],[.4,.94],[.46,1.16],[.48,1.32],[.48,1.32],[.52,1.35],[.52,1.35],[.5,1.38],[.5,1.38],[.44,1.34],[.44,1.34],[.42,1.16],[.36,.97],[.2,.86],[0,.83]],64,0);
  const h=a=>T3.xf(T3.torus(.21,.038,32,12,-1.85,1.85,0),{t:[.47*a,1.06,0],ry:a<0?Math.PI:0});
  /* filets décoratifs : bague du nœud, ceinture gravée de la coupe, perles du pied */
  const P=[cup,h(1),h(-1),T3.xf(T3.torus(.122,.02,40,10,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.44,0]}),
   T3.xf(T3.torus(.375,.011,64,8,0,Math.PI*2,2),{rx:Math.PI/2,t:[0,.95,0]}),T3.xf(T3.torus(.44,.009,64,8,0,Math.PI*2,2),{rx:Math.PI/2,t:[0,1.12,0]})];
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;P.push(T3.xf(T3.sphere(.022,8,0),{t:[.31*Math.cos(a),.085,.31*Math.sin(a)]}));}
  return {parts:P,yaw:.25};
 },
 entreprises(){ /* tour à gradins et flèche */
  const P=[T3.xf(T3.box(.72,.92,.72,.025,0),{t:[0,.46,0]}),T3.xf(T3.box(.54,.42,.54,.02,0),{t:[0,1.13,0]}),T3.xf(T3.box(.36,.26,.36,.02,0),{t:[0,1.47,0]}),
   T3.xf(T3.lathe([[0,0],[.05,0],[.05,.06],[.018,.1],[.008,.42],[0,.44]],16,0),{t:[0,1.6,0]})];
  for(let i=0;i<6;i++)P.push(T3.xf(T3.box(.75,.025,.75,0,2),{t:[0,.12+i*.14,0]}));
  for(let i=0;i<2;i++)P.push(T3.xf(T3.box(.57,.025,.57,0,2),{t:[0,1.02+i*.14,0]}));
  /* meneaux verticaux sur les quatre faces des deux premiers étages, auvent d'entrée, couronne */
  [[.72,.06,.9,5],[.54,.94,.36,4],[.36,1.36,.22,3]].forEach(([w,y0,h,n])=>{for(let f=0;f<4;f++)for(let i=1;i<n;i++){const x=-w/2+w*i/n;
   P.push(T3.xf(T3.box(.022,h,.03,.006,0),{t:[x,y0+h/2,w/2+.008],ry:f*Math.PI/2}));}});
  P.push(T3.xf(T3.box(.3,.03,.12,.01,0),{t:[0,.2,.41]}),T3.xf(T3.box(.18,.16,.02,.004,2),{t:[0,.08,.365]}));
  P.push(T3.xf(T3.box(.4,.04,.4,.012,0),{t:[0,1.62,0]}));
  return {parts:P,yaw:.62};
 },
 patrimoine(){ /* clé debout, anneau en forme de maison */
  const house=[[-.36,.0],[.36,.0],[.36,.36],[0,.64],[-.36,.36]];
  const P=[T3.xf(T3.extrude(house,.07,.035,0),{t:[0,1.02,0]}),T3.xf(T3.extrude([[-.1,0],[.1,0],[.1,.2],[-.1,.2]],.02,.01,2),{t:[0,1.08,.07]}),
   T3.xf(T3.extrude([[-.07,0],[.07,0],[.07,.1],[-.07,.1]],.02,.01,2),{t:[0,1.38,.07]}),
   T3.xf(T3.cyl(.065,1.06,24,0),{t:[0,0,0]}),T3.xf(T3.torus(.08,.03,24,10,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.98,0]})];
  P.push(T3.xf(T3.box(.09,.16,.1,.015,0),{t:[.2,1.52,0]}),T3.xf(T3.box(.12,.03,.12,.008,0),{t:[.2,1.6,0]}),
   T3.xf(T3.extrude([[-.04,0],[.04,0],[.04,.07],[-.04,.07]],.02,.01,2),{t:[-.17,1.2,.07]}),T3.xf(T3.extrude([[-.04,0],[.04,0],[.04,.07],[-.04,.07]],.02,.01,2),{t:[.17,1.2,.07]}),
   T3.xf(T3.torus(.075,.018,24,8,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.62,0]}),T3.xf(T3.torus(.075,.018,24,8,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.72,0]}));
  P.push(T3.xf(T3.box(.26,.1,.1,.015,0),{t:[.19,.12,0]}),T3.xf(T3.box(.18,.08,.1,.015,0),{t:[.15,.32,0]}),T3.xf(T3.box(.1,.12,.1,.015,0),{t:[.11,.48,0]}));
  return {parts:P,yaw:.45};
 },
 marches(){ /* histogramme montant et flèche */
  const P=[T3.xf(T3.box(1.2,.08,.5,.02,2),{t:[0,.04,0]})],H=[.42,.68,.98,1.32];
  H.forEach((h,i)=>{P.push(T3.xf(T3.box(.2,h,.26,.025,0),{t:[-.42+i*.28,.08+h/2,0]}),T3.xf(T3.box(.22,.025,.28,.008,2),{t:[-.42+i*.28,.08+h-.04,0]}));});
  for(let i=0;i<4;i++)P.push(T3.xf(T3.lathe([[0,0],[.1,0],[.1,0],[.105,.01],[.105,.01],[.105,.028],[.105,.028],[.1,.038],[.1,.038],[0,.038]],32,0),{t:[.5+(i%2)*.012,.08+i*.04,-.12]}));
  const pts=[[-.55,.62],[-.2,.92],[.06,.86],[.42,1.36]],arr=[],w=.035;
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);arr.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);}
  const tip=pts[3],dl=[tip[0]-pts[2][0],tip[1]-pts[2][1]],L=Math.hypot(dl[0],dl[1]),ux=dl[0]/L,uy=dl[1]/L;
  const head=[[tip[0]-ux*.16-uy*.11,tip[1]-uy*.16+ux*.11],[tip[0]+ux*.06,tip[1]+uy*.06],[tip[0]-ux*.16+uy*.11,tip[1]-uy*.16-ux*.11]];
  const back=[];for(let i=pts.length-1;i>=0;i--){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);back.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]);}
  arr.pop();back.shift();
  P.push(T3.xf(T3.extrude(arr.concat([[tip[0]-ux*.16-uy*w,tip[1]-uy*.16+ux*w]],[head[0],head[1],head[2]],[[tip[0]-ux*.16+uy*w,tip[1]-uy*.16-ux*w]],back),.035,.012,0),{t:[0,0,.2]}));
  return {parts:P,yaw:.35};
 },
 carriere(){ /* mallette */
  const P=[T3.xf(T3.extrude(T3.rrect(1.2,.82,.1,5),.19,.045,0),{t:[0,.43,0]}),T3.xf(T3.extrude(T3.rrect(1.23,.05,.02,2),.205,.0,2),{t:[0,.62,0]}),
   T3.xf(T3.torus(.2,.042,28,12,0,Math.PI,0),{t:[0,.84,0]}),T3.xf(T3.box(.1,.08,.06,.01,0),{t:[-.2,.84,0]}),T3.xf(T3.box(.1,.08,.06,.01,0),{t:[.2,.84,0]})];
  [-.36,.36].forEach(x=>P.push(T3.xf(T3.box(.12,.1,.05,.012,0),{t:[x,.62,.21]}),T3.xf(T3.box(.05,.03,.03,.006,2),{t:[x,.6,.24]})));
  P.push(T3.xf(T3.extrude(T3.rrect(.16,.12,.025,3),.02,.01,0),{t:[0,.53,.2]}),T3.xf(T3.cyl(.016,.02,12,2),{rx:Math.PI/2,t:[0,.53,.21]}));
  [[-.57,.06],[.57,.06],[-.57,.8],[.57,.8]].forEach(([x,y])=>P.push(T3.xf(T3.extrude(T3.rrect(.11,.11,.05,3),.205,.02,0),{t:[x-(x>0?.01:-.01),y-(y>.5?.01:-.01),0]})));
  [-.45,-.15,.15,.45].forEach(x=>P.push(T3.xf(T3.sphere(.03,8,2),{t:[x,.02,0]})));
  return {parts:P,yaw:.42};
 },
 savoir(){ /* globe sur pied, méridien incliné */
  const P=[(g=>{g.k=4;return g;})(T3.sphere(.46,40,0)),T3.xf(T3.torus(.46,.012,64,6,0,Math.PI*2,2),{rx:Math.PI/2}),T3.xf(T3.torus(.4,.009,56,6,0,Math.PI*2,2),{rx:Math.PI/2,t:[0,.22,0],s:1}),
   T3.xf(T3.torus(.4,.009,56,6,0,Math.PI*2,2),{rx:Math.PI/2,t:[0,-.22,0]})];
  P.push(T3.xf(T3.torus(.54,.03,64,10,-Math.PI/2,Math.PI/2,0),{}),T3.xf(T3.sphere(.04,10,0),{t:[0,.54,0]}),T3.xf(T3.cyl(.012,1.12,8,2),{t:[0,-.56,0]}));
  P.forEach(g=>T3.xf(g,{t:[0,.54,0]}));P.forEach(g=>T3.xf(g,{rz:.32,t:[.08,.5,0]}));
  P.push(T3.lathe([[0,0],[.3,0],[.3,0],[.3,.05],[.3,.05],[.2,.1],[.07,.18],[.05,.38],[.08,.48],[.04,.52],[0,.53]],40,0));
  return {parts:P,yaw:.3};
 },
 dynastie(){ /* couronne à 8 fleurons */
  const g=T3.G(0),N=8,S=N*8,R0=.5,y0=.12,yb=.46,yp=1.0,th=.045,P=[];
  const top=a=>{const f=(a/(Math.PI*2)*N)%1;return yb+(yp-yb)*Math.pow(1-Math.abs(f-.5)*2,1.6);};
  const rad=y=>R0+.12*(y-y0);
  for(let i=0;i<S;i++){
   const a0=i/S*Math.PI*2,a1=(i+1)/S*Math.PI*2,h0=top(a0+1e-9),h1=top(a1-1e-9),L=6;
   for(let j=0;j<L;j++){
    const ya0=y0+(h0-y0)*j/L,ya1=y0+(h0-y0)*(j+1)/L,yb0=y0+(h1-y0)*j/L,yb1=y0+(h1-y0)*(j+1)/L;
    [[0,1],[1,-1]].forEach(([inn,sg])=>{
     const d=inn?th:0,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),ny=-.12*sg;
     const n0=T3.nrm([c0*sg,ny,s0*sg]),n1=T3.nrm([c1*sg,ny,s1*sg]);
     T3.quad(g,[(rad(ya0)-d)*c0,ya0,(rad(ya0)-d)*s0],[(rad(yb0)-d)*c1,yb0,(rad(yb0)-d)*s1],[(rad(yb1)-d)*c1,yb1,(rad(yb1)-d)*s1],[(rad(ya1)-d)*c0,ya1,(rad(ya1)-d)*s0],n0,n1,n1,n0);
    });
   }
   const A=[rad(h0)*Math.cos(a0),h0,rad(h0)*Math.sin(a0)],B=[rad(h1)*Math.cos(a1),h1,rad(h1)*Math.sin(a1)],
    C=[(rad(h1)-th)*Math.cos(a1),h1,(rad(h1)-th)*Math.sin(a1)],D=[(rad(h0)-th)*Math.cos(a0),h0,(rad(h0)-th)*Math.sin(a0)];
   const n=T3.nrm(T3.cross(T3.sub(B,A),T3.sub(D,A)));T3.quad(g,A,B,C,D,n[1]<0?[-n[0],-n[1],-n[2]]:n);
  }
  P.push(g,T3.xf(T3.torus(rad(y0)+.005,.045,72,12,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,y0,0]}),T3.xf(T3.torus(rad(.34),.03,72,10,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.34,0]}));
  for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,r=rad(yp)-th/2;P.push(T3.xf(T3.sphere(.055,10,0),{t:[r*Math.cos(a),yp+.03,r*Math.sin(a)]}));
   const a2=i/N*Math.PI*2,r2=rad(.24)+.004;P.push(T3.xf(T3.gem(.05,.06,i%2?[.2,.38,1]:[1,.12,.16]),{ry:Math.PI/2-a2,t:[r2*Math.cos(a2),.24,r2*Math.sin(a2)]}));}
  /* bonnet de velours, globe crucigère */
  const cap=T3.lathe([[.47,.12],[.47,.4],[.44,.6],[.36,.74],[.22,.82],[0,.85]],48,5);cap.c=[.2,.008,.03];P.push(cap);
  P.push(T3.xf(T3.sphere(.07,14,0),{t:[0,.91,0]}),T3.xf(T3.box(.03,.16,.03,.008,0),{t:[0,1.04,0]}),T3.xf(T3.box(.11,.03,.03,.008,0),{t:[0,1.06,0]}));
  P.push(T3.lathe([[0,.0],[.44,.0],[.44,0],[.44,.1],[.44,.1],[0,.1]],48,2));
  return {parts:P,yaw:.1};
 },
 defis(){ /* étoile à facettes sur tige */
  const g=T3.G(0),R=.62,r=.27,cz=.18,e=.05,cy=1.05,pts=[];
  for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r:R;pts.push([Math.cos(a)*rr,cy+Math.sin(a)*rr]);}
  for(let i=0;i<10;i++){const p=pts[i],q=pts[(i+1)%10];
   [[1],[-1]].forEach(([s])=>{const C=[0,cy,cz*s],A=[p[0],p[1],e*s],B=[q[0],q[1],e*s];T3.flatTri(g,C,A,B,[0,0,s]);});
   const out=T3.nrm([q[1]-p[1],p[0]-q[0],0]),o2=(i%2?[-out[0],-out[1],0]:out),dir=T3.nrm([(p[0]+q[0])/2,(p[1]+q[1])/2-cy,0]);
   const on=T3.dot(o2,dir)<0?[-o2[0],-o2[1],0]:o2;
   T3.quad(g,[p[0],p[1],-e],[q[0],q[1],-e],[q[0],q[1],e],[p[0],p[1],e],on,on,on,on);
  }
  const stem=T3.lathe([[0,0],[.22,0],[.22,0],[.22,.04],[.22,.04],[.12,.08],[.05,.16],[.04,.5],[.07,.54],[.04,.58],[.035,.82],[0,.82]],32,0);
  const ring=T3.xf(T3.torus(.7,.014,80,8,0,Math.PI*2,2),{rx:Math.PI/2-.35,rz:.25,t:[0,cy,0]});
  return {parts:[g,stem,ring,T3.xf(T3.torus(.06,.02,20,8,0,Math.PI*2,0),{rx:Math.PI/2,t:[0,.82,0]})],yaw:.42};
 },
 evenements(){ /* écu et éclair */
  const shield=(k,dy)=>{const P=[];
   for(let i=0;i<=10;i++){const a=i/10;P.push([(-.48+.96*a)*k,1.42+.06*Math.sin(a*Math.PI)*k-dy]);}
   for(let i=1;i<14;i++){const t=i/14;P.push([.48*k*Math.pow(1-Math.pow(t,2.2),.6),1.42-dy-(1.04-dy*1.5)*t]);}
   P.push([0,.38+dy*.5]);
   for(let i=13;i>=1;i--){const t=i/14;P.push([-.48*k*Math.pow(1-Math.pow(t,2.2),.6),1.42-dy-(1.04-dy*1.5)*t]);}
   return P;};
  const bolt=[[.1,1.3],[-.18,.86],[-.02,.86],[-.12,.5],[.2,.98],[.03,.98],[.16,1.3]];
  const P=[T3.extrude(shield(1,0),.09,.045,0),T3.xf(T3.extrude(shield(.84,.08),.012,.006,2),{t:[0,0,.09]}),T3.xf(T3.extrude(bolt.map(([x,y])=>[x,y-.9]),.05,.03,0),{rx:-.3,ry:.2,s:1.18,t:[0,.9,.12]}),
   T3.lathe([[0,0],[.22,0],[.22,0],[.22,.04],[.22,.04],[.1,.1],[.05,.2],[.05,.42],[0,.42]],32,0)];
  [[-.36,1.36],[.36,1.36],[-.33,.95],[.33,.95],[0,.5]].forEach(([x,y])=>P.push(T3.xf(T3.sphere(.03,10,0),{t:[x,y,.09]})));
  return {parts:P,yaw:.4};
 },
 achats(){ /* brillant taillé sur griffes */
  const gem=T3.lathe([[0,.42],[.34,.8],[.58,1.04],[.58,1.04],[.58,1.09],[.58,1.09],[.47,1.21],[.3,1.31],[.3,1.31],[0,1.31]],16,3,true);gem.c=[.9,.96,1.06];
  T3.xf(gem,{ry:Math.PI/16});
  const P=[gem,T3.lathe([[0,0],[.24,0],[.24,0],[.24,.04],[.24,.04],[.12,.1],[.06,.2],[.06,.36],[.18,.5],[.17,.52],[.05,.4],[0,.4]],32,2)];
  /* griffes : six tiges courbes de la coupelle à la ceinture */
  for(let i=0;i<6;i++){const a=(i+.5)/6*Math.PI*2,c=Math.cos(a),s=Math.sin(a),q=[[.12,.5],[.37,.8],[.61,1.03],[.61,1.1]];
   for(let j=0;j<3;j++)P.push(T3.tube([q[j][0]*c,q[j][1],q[j][0]*s],[q[j+1][0]*c,q[j+1][1],q[j+1][0]*s],.018,8,0));
   P.push(T3.xf(T3.sphere(.026,8,0),{t:[.61*c,1.11,.61*s]}));}
  return {parts:P,yaw:.3,pitch:.32};
 }
};

/* ---------- rendu WebGL (un seul contexte, réutilisé) ---------- */
const TRP_ALB={bronze:[.80,.46,.26],argent:[.93,.93,.92],or:[1,.68,.2],platine:[.78,.86,1]};
const TRP_SM=1024,TRP_LD=(()=>{const l=Math.hypot(-.45,.85,.55);return [-.45/l,.85/l,.55/l];})();   /* lumière commune (style-3d) */
let trp3dGL=null,trp3dOk=true;
const trp3dCache={},trp3dGeo={},trp3dQueue=[];
const TRP_VS='attribute vec3 p,n;uniform mat4 M,VP,LVP;varying vec3 vN,vW,vO,vNo;varying vec4 vL;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vO=p;vNo=n;vN=mat3(M)*n;vL=LVP*w;gl_Position=VP*w;}';
const TRP_FS=`precision highp float;varying vec3 vN,vW,vO,vNo;varying vec4 vL;
uniform vec3 alb,eye,tint,gc,ld;uniform vec4 bx;uniform vec2 pc;uniform float kind;uniform sampler2D sm;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float unpack(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shadow(float nl){
 vec3 s=vL.xyz/vL.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;
 float b=.0012+.003*(1.-nl),o=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){o+=s.z-b>unpack(texture2D(sm,s.xy+vec2(float(i),float(j))*1.1/${TRP_SM}.))?0.:1.;}
 return o/25.;}
/* studio : fond bleu nuit (direction commune), grande boîte à lumière en haut à gauche, découpes latérales, sol sombre */
vec3 env(vec3 r){
 float y=r.y;vec3 c=mix(vec3(.08,.08,.1),vec3(.42,.43,.47),smoothstep(-.35,.3,y));
 c+=vec3(.7)*smoothstep(.35,.95,dot(r,normalize(vec3(.1,.25,1.))));
 c+=vec3(.09,.11,.15)*smoothstep(.3,1.,y);
 c+=vec3(.5)*exp(-abs(y+.04)*22.);
 c+=vec3(5.2,5.,4.7)*smoothstep(.80,.93,dot(r,normalize(vec3(-.55,.62,.56))));
 c+=vec3(1.9,2.1,2.5)*smoothstep(.88,.975,dot(r,normalize(vec3(.95,.25,.1))));
 c+=vec3(2.,2.1,2.3)*smoothstep(.84,.95,dot(r,normalize(vec3(.15,.55,-.82))));
 c+=vec3(1.1)*smoothstep(.9,.99,dot(r,normalize(vec3(-.9,.05,.35))));
 return c*tint;}
void main(){
 vec3 N=normalize(vN),V=normalize(eye-vW);if(dot(N,V)<0.)N=-N;
 float k=kind;
 if(k>8.5){ /* tache d'ombre douce sous le socle (fond transparent) */
  float d=length((vW.xz-vec2(.12,-.1))/vec2(.86,.8));float a=.55*pow(clamp(1.-d,0.,1.),1.6);gl_FragColor=vec4(0.,0.,0.,a);return;}
 vec3 R=reflect(-V,N),L=ld,H=normalize(L+V);
 float nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,5.),nl=max(dot(N,L),0.),sp=pow(max(dot(N,H),0.),110.);
 float sh=shadow(max(nl,.2)),occ=mix(.5,1.,sh);
 /* occlusion de contact : pied de l'objet sur le socle, bas du socle */
 float ao=mix(.7,1.,smoothstep(0.,.12,vW.y))*mix(1.,.8,step(vW.y,.001)*step(-.065,vW.y)*(1.-smoothstep(.3,.47,length(vW.xz))));
 ao*=mix(.7,1.,smoothstep(-.36,-.29,vW.y));
 vec3 a=alb,col;
 if(k>5.5){ /* plaque gravée : deux lignes de texte simulées */
  float hd=length(vO.xz/.627-pc);float ln=step(abs(vO.y+.172),.006)*step(hd,.42)+step(abs(vO.y+.208),.005)*step(hd,.28);
  ln*=step(.18,fract(hd*7.+.3));
  vec3 F=a+(1.-a)*fr;col=env(R)*F*(1.-.75*ln)+F*sp*2.6*sh;col*=occ;}
 else if(k>4.5){ /* velours : diffus coloré, lisière brillante */
  vec3 c=gc*(.88+.12*vn(vO*140.));col=c*(.18+.7*nl*sh)*ao+c*pow(1.-nv,2.)*.7+vec3(.01);}
 else if(k>3.5){ /* globe : continents mats (bruit sur la direction de la normale propre), océans polis */
  vec3 q=normalize(vNo);float m=vn(q*2.6)*.62+vn(q*6.)*.28+vn(q*15.)*.1;float land=smoothstep(.5,.53,m);
  vec3 F=a+(1.-a)*fr;vec3 sea=env(R)*F+F*sp*3.*sh;
  vec3 R2=normalize(R+(vec3(vn(vO*40.),vn(vO*40.+7.),vn(vO*40.+3.))-.5)*.9);
  vec3 ld2=env(R2)*a*.55+a*nl*sh*.5+vec3(.02);
  col=mix(sea*occ,ld2,land);col*=1.-.35*smoothstep(.49,.51,m)*(1.-smoothstep(.51,.53,m));}
 else if(k>2.5){ /* pierre taillée : reflet + réfraction teintée + étincelles */
  vec3 T=refract(-V,N,.62);float F=.06+.94*fr;
  vec3 f=floor(N*3.7+.5);float fc=h3(f);   /* chaque facette renvoie un éclat différent */
  col=env(R)*F*1.1+env(normalize(T*vec3(1.,-1.,1.)+(f-1.)*.3))*gc*(.12+2.4*fc*fc)+gc*.02+vec3(1.)*pow(max(dot(N,H),0.),260.)*6.*sh;}
 else if(k>1.5){vec3 d=a*.5;vec3 F=d+(1.-d)*fr;col=(env(R)*F*.6+d*nl*.12)*occ+F*sp*1.5*sh;}
 else if(k>.5){float F=.04+.96*fr;col=vec3(.012)+vec3(.02)*nl*sh+env(R)*F*.9*occ+vec3(.5)*sp*.6*sh;}
 else{vec3 F=a+(1.-a)*fr;col=(env(R)*F+a*nl*.10)*occ+F*sp*3.*sh;}
 col*=ao;
 col*=.75+.45*clamp(dot(vW-bx.xyz,normalize(vec3(-.45,.8,.3)))/bx.w+.45,0.,1.);
 col+=vec3(.36,.52,.86)*pow(1.-nv,3.)*.18*smoothstep(-.1,.2,vW.y); /* liseré froid du ciel nocturne */
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
const TRP_DVS='attribute vec3 p;uniform mat4 M,LVP;void main(){gl_Position=LVP*(M*vec4(p,1.));}';
const TRP_DFS='precision highp float;void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}';
function trp3dInit(){
 if(trp3dGL||!trp3dOk)return trp3dGL;
 try{
  const c=document.createElement('canvas');c.width=c.height=512;
  const gl=c.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl){trp3dOk=false;return null;}
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs)=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
   if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');return pr;};
  const pr=prog(TRP_VS,TRP_FS),pd=prog(TRP_DVS,TRP_DFS);
  const U={};['M','VP','LVP','alb','eye','tint','kind','bx','gc','ld','pc','sm'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const UD={M:gl.getUniformLocation(pd,'M'),LVP:gl.getUniformLocation(pd,'LVP')};
  /* carte d'ombres : profondeur codée en RGBA (WebGL 1 sans extension) */
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TRP_SM,TRP_SM,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST));
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,TRP_SM,TRP_SM);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const fbOk=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);
  /* tache d'ombre sous le socle : un disque, dessiné en premier avec mélange */
  const disc=[],ring=48;for(let i=0;i<ring;i++){const u=i/ring*Math.PI*2,v=(i+1)/ring*Math.PI*2;disc.push(0,-.362,0,1.1*Math.cos(v),-.362,1.1*Math.sin(v),1.1*Math.cos(u),-.362,1.1*Math.sin(u));}
  const db=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(disc),gl.STATIC_DRAW);
  const dn=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(disc.map((v,i)=>i%3===1?1:0)),gl.STATIC_DRAW);
  const out=document.createElement('canvas');out.width=out.height=256;
  trp3dGL={gl,c,pr,pd,U,UD,tex,fb,fbOk,disc:{pb:db,nb:dn,c:disc.length/3},ap:gl.getAttribLocation(pr,'p'),an:gl.getAttribLocation(pr,'n'),dp:gl.getAttribLocation(pd,'p'),out,ctx:out.getContext('2d')};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();trp3dGL=null;Object.keys(trp3dGeo).forEach(k=>delete trp3dGeo[k]);});
 }catch(e){trp3dOk=false;trp3dGL=null;}
 return trp3dGL;
}
function trp3dMesh(R,shape){
 if(trp3dGeo[shape])return trp3dGeo[shape];
 const gl=R.gl,d=TRP_SHAPES[shape](),parts=d.parts.concat(trpPlinth(d.yaw||0));
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 parts.forEach(g=>{for(let i=0;i<g.p.length;i++){const a=i%3;mn[a]=Math.min(mn[a],g.p[i]);mx[a]=Math.max(mx[a],g.p[i]);}});
 const m=parts.map(g=>{const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.p),gl.STATIC_DRAW);
  const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.n),gl.STATIC_DRAW);return {pb,nb,c:g.p.length/3,k:g.k,gc:g.c||[1,1,1]};});
 return trp3dGeo[shape]={m,mn,mx,yaw:d.yaw||0,pitch:d.pitch==null?.2:d.pitch};
}
function trp3dMat(){ /* petites matrices 4×4 (colonnes) */
 const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
 return {mul,
  persp:(f,a,n,fa)=>{const t=1/Math.tan(f/2);return [t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];},
  ortho:(r,n,f)=>[1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
  look:(e,c)=>{const z=T3.nrm(T3.sub(e,c)),x=T3.nrm(T3.cross([0,1,0],z)),y=T3.cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-T3.dot(x,e),-T3.dot(y,e),-T3.dot(z,e),1];},
  rotY:a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},
  tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]};
}
function trp3dRender(shape,mat){
 const R=trp3dInit();if(!R||!TRP_SHAPES[shape])return null;
 const gl=R.gl;if(gl.isContextLost())return null;
 const g=trp3dMesh(R,shape),X=trp3dMat();
 const cy=(g.mn[1]+g.mx[1])/2,hgt=g.mx[1]-g.mn[1],wid=Math.max(g.mx[0]-g.mn[0],g.mx[2]-g.mn[2]);
 const size=Math.max(hgt,wid*1.05),fov=.5,dist=size/2/Math.tan(fov/2)*1.2,p=g.pitch;
 const eye=[0,cy+Math.sin(p)*dist,Math.cos(p)*dist];
 const M=X.mul(X.rotY(g.yaw),X.tr(0,0,0)),VP=X.mul(X.persp(fov,1,dist*.3,dist*3),X.look(eye,[0,cy,0]));
 /* passe d'ombre : vue orthographique depuis la lumière */
 const rad=Math.hypot(hgt,wid)*.6,ctr=[0,cy,0],le=ctr.map((v,i)=>v+TRP_LD[i]*rad*2),LVP=X.mul(X.ortho(rad,.05,rad*4),X.look(le,ctr));
 if(R.fbOk){
  gl.useProgram(R.pd);gl.bindFramebuffer(gl.FRAMEBUFFER,R.fb);gl.viewport(0,0,TRP_SM,TRP_SM);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(R.UD.LVP,false,LVP);gl.uniformMatrix4fv(R.UD.M,false,M);gl.disableVertexAttribArray(R.an);
  g.m.forEach(o=>{gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.dp);gl.vertexAttribPointer(R.dp,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,o.c);});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 gl.useProgram(R.pr);gl.viewport(0,0,512,512);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const U=R.U,tint=mat==='platine'?[.9,.97,1.1]:[1,1,1],yw=g.yaw;
 gl.uniformMatrix4fv(U.VP,false,VP);gl.uniformMatrix4fv(U.LVP,false,R.fbOk?LVP:[0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1]);
 gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.ld,TRP_LD);gl.uniform3fv(U.alb,TRP_ALB[mat]||TRP_ALB.or);gl.uniform3fv(U.tint,tint);gl.uniform4fv(U.bx,[0,cy,0,size]);
 gl.uniform2fv(U.pc,[Math.sin(-yw),Math.cos(-yw)]);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.tex);gl.uniform1i(U.sm,0);
 const draw=(o,Mx)=>{gl.uniformMatrix4fv(U.M,false,Mx);gl.uniform1f(U.kind,o.k);gl.uniform3fv(U.gc,o.gc||[1,1,1]);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.ap);gl.vertexAttribPointer(R.ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.nb);gl.enableVertexAttribArray(R.an);gl.vertexAttribPointer(R.an,3,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,o.c);};
 /* tache d'ombre (repère du monde, translucide), puis l'objet opaque */
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 draw({...R.disc,k:9},X.tr(0,0,0));
 gl.disable(gl.BLEND);gl.depthMask(true);
 g.m.forEach(o=>draw(o,M));
 const x=R.ctx;x.clearRect(0,0,256,256);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(R.c,0,0,256,256);
 const u=R.out.toDataURL('image/webp',.9);
 return u&&u.length>200?u:null;
}
/* synchrone (écran de déblocage) ou différé (mur) ; null = pas d'image (repli SVG) */
function trp3dGet(shape,mat,now){
 const k=shape+':'+mat;
 if(k in trp3dCache)return trp3dCache[k]||null;
 if(!trp3dOk)return null;
 if(now){let u=null;try{u=trp3dRender(shape,mat);}catch(e){trp3dOk=false;}trp3dCache[k]=u||false;return u;}
 if(!trp3dQueue.includes(k)){trp3dQueue.push(k);if(trp3dQueue.length===1)setTimeout(trp3dPump,16);}
 return null;
}
function trp3dPump(){
 const k=trp3dQueue[0];if(!k)return;
 const [shape,mat]=k.split(':');
 if(!(k in trp3dCache)){let u=null;if(trp3dOk)try{u=trp3dRender(shape,mat);}catch(e){trp3dOk=false;}trp3dCache[k]=u||false;
  if(u)document.querySelectorAll('[data-t3="'+k+'"]').forEach(el=>{el.removeAttribute('data-t3');el.classList.add('t3');el.innerHTML=trpImg(u);});}
 trp3dQueue.shift();if(trp3dQueue.length)setTimeout(trp3dPump,16);
}
function trpImg(u,cls){return '<img class="'+(cls||'trp-3d')+'" src="'+esc(u)+'" alt="" draggable="false">';}
/* vignette du mur : image 3D si en cache, sinon icône SVG (remplacée dès que l'image est prête) */
function trophyIco(x){
 const mat=trpMat(x),u=trp3dGet(x.cat,mat),ic=(TROPHEE_CATS[x.cat]||[])[1];
 return u?'<span class="trp-ico t3">'+trpImg(u)+'</span>':'<span class="trp-ico"'+(trp3dOk?' data-t3="'+x.cat+':'+mat+'"':'')+'>'+svgIcon(NAV_ICONS[ic]||'',22)+'</span>';
}
function trophyImg(x){try{return trp3dGet(x.cat,trpMat(x),true);}catch(e){return null;}}
/* écran de déblocage : image déjà en cache, ou dessinée après coup (setTimeout) puis posée à la place de l'icône si l'écran est encore ouvert */
function trophyImgCached(x){try{return trp3dCache[x.cat+':'+trpMat(x)]||null;}catch(e){return null;}}
function trophyImgLater(x){setTimeout(()=>{const u=trophyImg(x),m=byId('moment'),ic=m&&m.querySelector('.m-ico'),v=m&&m.querySelector('.m-val');
 if(u&&ic&&v&&v.textContent===x.name){const im=document.createElement('img');im.className='m-trp'+(trpMat(x)==='platine'?' plat':'');im.src=u;im.alt='';ic.replaceWith(im);}},60);}
