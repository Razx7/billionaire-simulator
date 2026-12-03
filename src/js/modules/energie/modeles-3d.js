/* ===== Énergie : maquettes 3D des six centrales (WebGL brut, géométrie T3 de trophees-3d.js) =====
   NRG_MODELS[k]() renvoie des pièces {g, c (couleur), m (métal 0-1), e (émission), spin {p, ax, sp}, pulse}.
   - Vignettes : rendu unique en WebP (cache nrg3dCache), produit à la demande une image par tâche (file nrg3dQueue).
   - Vitrine de la page Énergie (canvas #nrgStage) : la maquette choisie tourne (pales, plasma…), glisser pour la faire pivoter.
     La boucle requestAnimationFrame ne tourne que sur la page Énergie, onglet visible, vitrine à l'écran ; elle s'arrête d'elle-même
     dès qu'une de ces conditions manque (relancée par render). Si l'on réduit les animations : une image fixe.
   Sans WebGL : icône SVG. Aucun rng(), rien n'est sauvegardé. */
/* le vert du socle, un peu assombri : l'éclairage WebGL l'avive par rapport aux scènes dessinées */
const NRG_GRASS='#3f6a4c';
const NRG_MODELS=(()=>{
 const PI=Math.PI;
 const B=(w,h,d,x,y,z,o)=>T3.xf(T3.box(w,h,d,Math.min(w,h,d)*.08,0),Object.assign({t:[x,y+h/2,z]},o||{}));
 const C=(r,h,x,y,z,seg)=>T3.xf(T3.cyl(r,h,seg||24,0),{t:[x,y,z]});
 const S=(r,x,y,z)=>T3.xf(T3.sphere(r,12,0),{t:[x,y,z]});
 const base=(col,w)=>({g:T3.xf(T3.extrude(T3.rrect(w||2.7,w||2.7,.28,6),.09,.035,0),{rx:-PI/2,t:[0,-.09,0]}),c:col});
 const skirt=w=>({g:T3.xf(T3.extrude(T3.rrect((w||2.7)+.06,(w||2.7)+.06,.3,6),.06,.02,0),{rx:-PI/2,t:[0,-.2,0]}),c:ART3D.ground.left});
 /* arbres de maquette (direction 3D commune, modules/style-3d.js) */
 const trees=l=>l.map(([x,z,s0],k,_,s=(s0||1)*1.25)=>[{g:C(.028*(s||1),.16*(s||1),x,0,z,8),c:ART3D.tree.trunk},{g:S(.12*(s||1),x,.2*(s||1),z),c:ART3D.tree.leaf[k%3],m:.05}]).flat();
 function turbine(x,z,sc,sp){
  const P=[],H=2.0*sc,L=.62*sc;
  P.push({g:T3.xf(T3.lathe([[0,0],[.075*sc,0],[.075*sc,0],[.04*sc,H],[.04*sc,H],[0,H]],20,0),{t:[x,0,z]}),c:'#eef2f6',m:.15});
  P.push({g:B(.12*sc,.12*sc,.36*sc,x,H-.04*sc,z-.02*sc),c:'#f4f6f9',m:.2});
  const hub=[x,H+.02*sc,z+.19*sc],bl=[];
  bl.push(T3.xf(T3.sphere(.06*sc,10,0),{t:hub}));
  for(let a=0;a<3;a++){
   const g=T3.extrude([[-.035*sc,0],[.035*sc,0],[.02*sc,L],[0,L+.02*sc],[-.012*sc,L*.6]],.008*sc,0,0);
   bl.push(T3.xf(g,{rz:a*2*PI/3+.3,t:hub}));
  }
  bl.forEach(g=>P.push({g,c:'#ffffff',m:.1,spin:{p:hub,ax:'z',sp}}));
  return P;
 }
 return [
  /* 0 · ferme solaire : 4 × 3 panneaux inclinés sur pieds, onduleur */
  ()=>{const P=[base(NRG_GRASS),skirt()].concat(trees([[-1.12,1.1],[-.7,1.16,.8],[.25,1.14,.9]]));
   for(let r=0;r<3;r++)for(let c=0;c<4;c++){
    const x=-.9+c*.6,z=-.75+r*.66,o={rx:-.5};
    P.push({g:T3.xf(T3.box(.54,.024,.38,.006,0),{rx:-.5,t:[x,.32,z]}),c:'#c9d2de',m:.7});
    P.push({g:T3.xf(T3.box(.5,.03,.34,.006,0),{rx:-.5,t:[x,.335,z+.006]}),c:'#18386f',m:.85});
    P.push({g:B(.03,.3,.03,x-.2,0,z+.05),c:'#8e99a8',m:.6},{g:B(.03,.3,.03,x+.2,0,z+.05),c:'#8e99a8',m:.6});
   }
   P.push({g:B(.34,.26,.24,1.05,0,1.0),c:'#f2f4f7',m:.1},{g:B(.36,.04,.26,1.05,.26,1.0),c:'#ffc94a',m:.3});
   return {parts:P,yaw:.5};},
  /* 1 · parc éolien : trois éoliennes */
  ()=>{const P=[base(NRG_GRASS),skirt()].concat(trees([[-1.1,.95],[1.1,-1.0,.9],[.35,1.12,.8],[-1.12,-1.1,.85]]),turbine(-.7,-.55,.8,1.6),turbine(.65,-.2,.95,1.25),turbine(-.05,.6,.7,1.9));
   P.push({g:B(.3,.2,.22,.9,0,.95),c:'#e9edf2'});return {parts:P,yaw:.35};},
  /* 2 · barrage : retenue, mur, déversoirs, usine, rivière */
  ()=>{const P=[base('#3c5c45'),skirt()];
   P.push({g:B(.34,1.05,1.5,-1.15,0,-.55),c:'#4f8a4c'},{g:B(.34,1.05,1.5,1.15,0,-.55),c:'#4f8a4c'});
   P.push({g:B(2.0,.72,1.15,0,0,-.66),c:'#2f7fd6',m:.6});
   P.push({g:B(2.3,.95,.26,0,0,0),c:'#cfd0cb',m:.05},{g:B(2.32,.06,.3,0,.95,0),c:'#b4b6b0'});
   for(let k=-1;k<=1;k++)P.push({g:B(.2,.78,.05,k*.45,.05,.15),c:'#e6f4ff',e:.35});
   P.push({g:B(.55,.04,1.15,0,0,.72),c:'#2f86e0',m:.6});
   P.push({g:B(.62,.32,.4,.78,0,.48),c:'#8d99a8',m:.2},{g:B(.66,.05,.44,.78,.32,.48),c:'#3f9bff',m:.3});
   return {parts:P,yaw:.45};},
  /* 3 · centrale à gaz : hall, cheminées rayées, sphères de stockage, conduites */
  ()=>{const P=[base('#59606b'),skirt()];
   P.push({g:B(1.1,.5,.62,-.25,0,.35),c:'#dde1e7',m:.1},{g:B(1.12,.07,.64,-.25,.5,.35),c:'#ff8a4c',m:.2});
   [[.55,-.3],[.85,-.45]].forEach(([x,z])=>{P.push({g:C(.09,1.7,x,0,z),c:'#eceff3',m:.1});
    [1.3,1.56].forEach(y=>P.push({g:C(.096,.12,x,y,z),c:'#e5484d'}));
    P.push({g:S(.12,x+.05,1.84,z),c:'#dfe3ea',e:.15},{g:S(.09,x+.16,1.95,z),c:'#e8ebf0',e:.15});});
   [[-.85,-.55],[-.28,-.7]].forEach(([x,z])=>{P.push({g:S(.27,x,.4,z),c:'#f3f5f8',m:.45});
    [[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]].forEach(([a,b])=>P.push({g:C(.022,.25,x+a,0,z+b,8),c:'#8a94a3',m:.6}));});
   P.push({g:T3.xf(T3.cyl(.045,1.0,12,0),{rz:PI/2,t:[.4,.18,-.15]}),c:'#c0c6cf',m:.7});
   return {parts:P,yaw:.55};},
  /* 4 · nucléaire : deux tours de refroidissement, dôme, salle des machines, vapeur */
  ()=>{const P=[base(NRG_GRASS),skirt()].concat(trees([[-1.15,1.12],[1.12,-1.0,.9],[1.15,1.1,.85],[.55,1.15,.75]]));
   const tower=(x,z,s)=>{P.push({g:T3.xf(T3.lathe([[.55*s,0],[.47*s,.4*s],[.37*s,.9*s],[.35*s,1.15*s],[.39*s,1.38*s],[.42*s,1.45*s]],40,0),{t:[x,0,z]}),c:'#d3cec6'});
    P.push({g:T3.xf(T3.torus(.42*s,.025,40,6,0,2*PI,0),{rx:PI/2,t:[x,1.45*s,z]}),c:'#b9b3aa'});
    [[0,.2,.3],[.12,.4,.26],[-.1,.55,.22]].forEach(([dx,dy,r])=>P.push({g:S(r*s,x+dx*s,1.45*s+dy*s,z),c:'#f4f7fb',e:.25,pulse:.08}));};
   tower(-.7,-.45,1);tower(.2,-.8,.85);
   P.push({g:C(.34,.42,.75,0,.3),c:'#e9edf2',m:.1},{g:T3.xf(T3.lathe([[.34,0],[.33,.08],[.28,.2],[.18,.3],[0,.34]],32,0),{t:[.75,.42,.3]}),c:'#eef1f5',m:.15});
   P.push({g:B(.8,.34,.42,-.2,0,.6),c:'#9aa7b8',m:.2},{g:B(.82,.05,.44,-.2,.34,.6),c:'#9cff6e',m:.2});
   return {parts:P,yaw:.4};},
  /* 5 · fusion : tokamak, bobines, plasma lumineux, solénoïde */
  ()=>{const P=[base('#2f3647'),skirt()];
   P.push({g:C(1.0,.12,0,0,0,48),c:'#3e475c',m:.6});
   P.push({g:T3.xf(T3.torus(.72,.24,56,20,0,2*PI,0),{rx:PI/2,t:[0,.6,0]}),c:'#a9b3c4',m:.9});
   for(let k=0;k<12;k++){const a=k/12*2*PI;P.push({g:T3.xf(T3.torus(.3,.045,24,8,0,2*PI,0),{ry:-a,t:[Math.cos(a)*.72,.6,Math.sin(a)*.72]}),c:'#c8803f',m:.85});}
   P.push({g:T3.xf(T3.torus(.72,.1,56,14,0,2*PI,0),{rx:PI/2,t:[0,.6,0]}),c:'#e3a2ff',e:1.4,pulse:.35});
   P.push({g:C(.15,1.25,0,.12,0),c:'#7d8799',m:.7},{g:C(.19,.08,0,1.3,0),c:'#d68bff',e:.6,pulse:.25});
   [0,1,2,3].forEach(k=>{const a=k*PI/2+PI/4;P.push({g:C(.05,.38,Math.cos(a)*.98,.12,Math.sin(a)*.98,10),c:'#59637a',m:.6});});
   return {parts:P,yaw:.3,pitch:.55};}
 ];
})();

/* ---------- rendu ---------- */
let nrg3dGL=null,nrg3dOk=true;
const nrg3dCache={},nrg3dGeo={},nrg3dQueue=[];
const nrgLin=h=>{const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(v=>Math.pow(v,2.2));};
function nrg3dInit(){
 if(nrg3dGL||!nrg3dOk)return nrg3dGL;
 try{
  const c=document.createElement('canvas');c.width=720;c.height=480;
  const gl=c.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl){nrg3dOk=false;return null;}
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
  const pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat4 M,VP;varying vec3 vN,vW;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;gl_Position=VP*w;}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 vN,vW;uniform vec3 col,eye;uniform float metal,emis;
void main(){vec3 N=normalize(vN),V=normalize(eye-vW);if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.45,.85,.55)),H=normalize(L+V);float nl=max(dot(N,L),0.),nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,5.);
 vec3 sky=vec3(.55,.68,.95),gnd=vec3(.28,.24,.2),amb=mix(gnd,sky,N.y*.5+.5)*.55;
 vec3 R=reflect(-V,N);vec3 env=mix(vec3(.35,.38,.42),vec3(.85,.92,1.05),smoothstep(-.2,.6,R.y));
 float sp=pow(max(dot(N,H),0.),mix(30.,140.,metal))*mix(.25,1.6,metal);
 vec3 c=col*(amb*(1.-metal*.6)+vec3(1.,.96,.9)*nl*1.15*(1.-metal*.5))+env*col*metal*(.35+.65*fr)+vec3(sp)+vec3(.06)*fr;
 c+=col*emis*1.6;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');
  gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);
  const U={};['M','VP','col','eye','metal','emis'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const out=document.createElement('canvas');out.width=360;out.height=240;
  nrg3dGL={gl,c,U,ap:gl.getAttribLocation(pr,'p'),an:gl.getAttribLocation(pr,'n'),out,ctx:out.getContext('2d')};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();nrg3dGL=null;Object.keys(nrg3dGeo).forEach(k=>delete nrg3dGeo[k]);});
 }catch(e){nrg3dOk=false;nrg3dGL=null;}
 return nrg3dGL;
}
function nrg3dMesh(R,k){
 if(nrg3dGeo[k])return nrg3dGeo[k];
 const gl=R.gl,d=NRG_MODELS[k]();let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 d.parts.forEach(o=>{const g=o.g;for(let i=0;i<g.p.length;i++){const a=i%3;mn[a]=Math.min(mn[a],g.p[i]);mx[a]=Math.max(mx[a],g.p[i]);}});
 const m=d.parts.map(o=>{const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.g.p),gl.STATIC_DRAW);
  const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.g.n),gl.STATIC_DRAW);
  return {pb,nb,n:o.g.p.length/3,col:nrgLin(o.c),m:o.m||0,e:o.e||0,spin:o.spin,pulse:o.pulse||0};});
 return nrg3dGeo[k]={m,mn,mx,yaw:d.yaw||0,pitch:d.pitch==null?.48:d.pitch};
}
/* rotation d'angle a autour de l'axe ax ('x','y','z') passant par le point p */
function nrgSpinMat(X,p,ax,a){
 const c=Math.cos(a),s=Math.sin(a);
 const R=ax==='z'?[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]:ax==='x'?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];
 return X.mul(X.tr(p[0],p[1],p[2]),X.mul(R,X.tr(-p[0],-p[1],-p[2])));
}
/* dessine la maquette k dans le contexte (taille w × h), angle yaw, temps t (s) */
function nrg3dDraw(k,w,h,yaw,t){
 const R=nrg3dInit();if(!R||!NRG_MODELS[k])return null;
 const gl=R.gl;if(gl.isContextLost())return null;
 const g=nrg3dMesh(R,k),X=trp3dMat();
 const cy=(g.mn[1]+g.mx[1])/2,size=Math.max(g.mx[1]-g.mn[1],Math.hypot(g.mx[0]-g.mn[0],g.mx[2]-g.mn[2])*.82),fov=.52,aspect=w/h;
 const dist=size/2/Math.tan(fov/2)*1.25,p=g.pitch,eye=[0,cy+Math.sin(p)*dist,Math.cos(p)*dist];
 const M=X.rotY(g.yaw+yaw),VP=X.mul(X.persp(fov,aspect,dist*.2,dist*4),X.look(eye,[0,cy-.1,0]));
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const U=R.U;gl.uniformMatrix4fv(U.VP,false,VP);
 /* œil dans le repère de l'objet tourné : l'éclairage suit la caméra fixe */
 gl.uniform3fv(U.eye,eye);
 g.m.forEach(o=>{
  const Mo=o.spin?X.mul(M,nrgSpinMat(X,o.spin.p,o.spin.ax,t*o.spin.sp)):M;
  gl.uniformMatrix4fv(U.M,false,Mo);gl.uniform3fv(U.col,o.col);gl.uniform1f(U.metal,o.m);
  gl.uniform1f(U.emis,o.e*(o.pulse?1+o.pulse*Math.sin(t*2.4):1));
  gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.ap);gl.vertexAttribPointer(R.ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.nb);gl.enableVertexAttribArray(R.an);gl.vertexAttribPointer(R.an,3,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,o.n);
 });
 return R;
}
function nrg3dThumbRender(k){
 const R=nrg3dDraw(k,720,480,0,.8);if(!R)return null;
 const x=R.ctx;x.clearRect(0,0,360,240);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(R.c,0,0,720,480,0,0,360,240);
 const u=R.out.toDataURL('image/webp',.88);return u&&u.length>200?u:null;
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
function nrgStageOk(cv){return cv&&cv.isConnected&&typeof tab!=='undefined'&&tab==='energy'&&!document.hidden;}
/* le graphique générique (plot) dessine dans le premier <canvas> de la page : pas sur la vitrine */
{const _plot=plot;plot=function(){if(tab==='energy')return;_plot();};}
function nrgStageFrame(now){
 nrgView.raf=0;
 const cv=document.getElementById('nrgStage');if(!nrgStageOk(cv))return;
 const anim=typeof canAnimate==='function'&&canAnimate();
 if(now-nrgView.last>=31||!anim){
  nrgView.last=now;const t=(now-nrgView.t0)/1000;
  if(anim&&!nrgView.drag)nrgView.yaw+=.0045;
  const W=cv.width,H=cv.height,R=nrg3dDraw(nrgView.sel,Math.min(720,W),Math.min(480,H),nrgView.yaw,anim?t:.8);
  if(R){const x=cv.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(R.c,0,480-Math.min(480,H),Math.min(720,W),Math.min(480,H),0,0,W,H);}
 }
 if(anim)nrgView.raf=requestAnimationFrame(nrgStageFrame);
}
function nrgStageKick(){
 const cv=document.getElementById('nrgStage');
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
