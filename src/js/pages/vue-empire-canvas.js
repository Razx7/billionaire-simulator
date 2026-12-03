/* === V4.6 : VUE EMPIRE ANIMÉE (isométrique, canvas) === */
(function(){
const _plot=plot;
plot=function(){if(tab==='empire')return;_plot();};

const styleEl=document.createElement('style');
styleEl.textContent=
 '.empire-wrap{position:relative;margin-top:12px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#05070f}'
 +'#empire-canvas{width:100%;height:clamp(380px,62vh,660px);display:block;touch-action:pan-y}'
 +'.empire-tip{position:absolute;pointer-events:none;z-index:3;width:232px;background:var(--panel);border:1px solid var(--gold);border-radius:10px;padding:9px 12px;font-size:12.5px;box-shadow:0 8px 24px #000a}'
 +'.empire-legend{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center}'
 +'.empire-legend i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px}'
 +'.empire-legend .ramp{display:inline-block;width:160px;height:9px;border-radius:6px;margin:0 6px}';
document.head.appendChild(styleEl);

const HEX=ART3D.sect;   /* direction 3D commune : modules/style-3d.js */
const A3=k=>art3dRgb(k);
const COL=HEX.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const ESTATE=[155,176,131], RED=[235,92,92], AMBER=[233,196,125], GREEN=[70,220,150];
const STAGES=['Extraction','Transformation','Industrie','Distribution','Immobilier'];
const ACCENT=['#58d38c','#3fc1b0','#8b97ab','#5aa0ff','#9bb083','#5aa0ff'];
const DIST=[[0,0],[1,0],[0,1],[1,1],[2,0]];
const TW=64,TH=32,PER=4,STEP=1.5,GAP=1.9;
const P=(gx,gy)=>[(gx-gy)*TW/2,(gx+gy)*TH/2];
const mixC=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgb=(c,k=1,a=1)=>'rgba('+c.map(v=>Math.round(clip(v*k,0,255))).join(',')+','+a+')';
const hash=(a,b,c)=>{let h=Math.imul(a+1,374761393)^Math.imul(b+7,668265263)^Math.imul(c+13,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const poly=(ctx,pts)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();};

let mode='sector',cacheKey='',nodes=[],byI=new Map(),links=[],exportsL=[],plates=[],layout=null,hub=[0,0];
let trees=[],parts=[],floats=[],smoke=[],rain=[],sel=null,mouse=null,ptype='mouse',tipKey='';
let view={sc:1,tx:0,ty:0},animT=0,clockF=0,lastTs=0;
const accMap=new Map();
const stars=Array.from({length:70},(_,i)=>({x:Math.sin(i*91.7)*.5+.5,y:(Math.sin(i*37.3+1)*.5+.5)*.55,p:i*1.7}));

function build(){
 const nb=s.businesses.reduce((k,b)=>k+(b?1+b.level*.001:0),0), ne=s.estates.reduce((k,p)=>k+(p?1+p.level*.001:0),0);
 const key=s.t+'|'+mode+'|'+nb+'|'+ne+'|'+s.profile.group;
 if(key===cacheKey)return;
 cacheKey=key;
 const items=[[],[],[],[],[]];
 s.businesses.forEach((b,i)=>{if(b)items[stage(i)].push({kind:'biz',i,b});});
 s.estates.forEach((p,i)=>{if(p)items[4].push({kind:'estate',i,p});});
 const rows=Math.max(2,Math.ceil(Math.max(...items.map(a=>a.length))/PER));
 const PW=PER*STEP+.3, PD=rows*STEP+.3, PX=PW+GAP, PY=PD+GAP;
 nodes=[];byI=new Map();
 items.forEach((arr,st)=>arr.forEach((n,k)=>{
  const [dx,dy]=DIST[st];
  n.st=st;n.k=k;
  n.gx=dx*PX+(k%PER)*STEP+.35;n.gy=dy*PY+Math.floor(k/PER)*STEP+.35;
  if(n.kind==='biz'){
   n.f=businessFinance(n.b,n.i);n.sector=companies[n.i].sector;n.w=.86;n.h=12+n.b.level*4.6;byI.set(n.i,n);
   const o=n.b.office;
   n.alert=!!n.f.blockedSupply||(o.supplier>=0&&!supplyLink(n.b,n.i));
  }else{
   n.f=estateFinance(n.p,n.i);n.sector=-1;n.w=.68;n.alert=false;
   n.h=7+n.p.level*3+Math.min(30,Math.log10(properties[n.i][1])*3.2);
  }
  const g=P(n.gx+n.w/2,n.gy+n.w/2);
  n.gc=g;n.top=[g[0],g[1]-n.h];
  n.bb=[P(n.gx,n.gy+n.w)[0],P(n.gx,n.gy)[1]-n.h-4,P(n.gx+n.w,n.gy)[0],P(n.gx+n.w,n.gy+n.w)[1]];
  n.depth=n.gx+n.gy+n.w;nodes.push(n);
 }));
 nodes.sort((a,b)=>a.depth-b.depth);
 plates=DIST.map(([dx,dy],st)=>({st,x:dx*PX,y:dy*PY,w:PW,d:PD,n:items[st].length}));
 /* arbres de maquette sur les cases libres des quartiers (positions pures : hash) */
 trees=[];
 DIST.forEach(([dx,dy],st)=>{for(let k=items[st].length;k<PER*rows;k++){
  if(hash(k,st,19)>.55)continue;
  const gx=dx*PX+(k%PER)*STEP+.35+.43+(hash(k,st,23)-.5)*.5,gy=dy*PY+Math.floor(k/PER)*STEP+.35+.43+(hash(k,st,29)-.5)*.5;
  trees.push({gx,gy,r:5+hash(k,st,31)*3.5,c:k%3,depth:gx+gy+.1});
 }});
 trees.sort((a,b)=>a.depth-b.depth);
 plates.push({st:5,x:2*PX,y:PY,w:PW,d:PD,sea:true,n:0});
 {const pl=plates[5],c=P(pl.x+pl.w/2,pl.y+pl.d/2);hub=[c[0],c[1]-34];}
 const W=3*PX-GAP, D=2*PY-GAP, maxH=Math.max(70,...nodes.map(n=>n.h));
 layout={x0:P(0,D)[0]-30,x1:P(W,0)[0]+30,y0:P(0,0)[1]-maxH-34,y1:P(W,D)[1]+56};
 links=[];exportsL=[];
 nodes.forEach(n=>{
  if(n.kind!=='biz')return;
  const o=n.b.office;
  if(o.supplier>=0&&byI.has(o.supplier)){
   const key=o.supplier+'>'+n.i;
   links.push({key,from:byI.get(o.supplier),to:n,ok:supplyLink(n.b,n.i),acc:accMap.get(key)??Math.random()});
  }
  if(o.exportTo>=0){
   const key='x'+n.i;
   exportsL.push({key,n,blocked:!!n.f.blockedSupply,acc:accMap.get(key)??Math.random()});
  }
 });
}

function colorOf(n){
 if(n.kind==='estate')return ESTATE;
 if(mode==='profit'){const r=clip(n.f.net/Math.max(1,n.f.revenue),-.6,.6)/.6;return r<0?mixC(RED,AMBER,1+r):mixC(AMBER,GREEN,r);}
 if(mode==='stress')return mixC(GREEN,RED,clip(n.b.stress/80,0,1));
 return COL[n.sector]||COL[0];
}

function windows(ctx,p0,p1,h,cols,rows,seed,night){
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const on=hash(seed,r,c)<.72;
  const u0=(c+.16)/cols,u1=(c+.84)/cols,v0=(r+.22)/rows,v1=(r+.82)/rows;
  const X=(u,v)=>[p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u-h*(.08+v*.84)];
  poly(ctx,[X(u0,v0),X(u1,v0),X(u1,v1),X(u0,v1)]);
  ctx.fillStyle=on&&night>.15?'rgba(255,214,120,'+(.35+.6*night)+')':'rgba(140,190,230,'+(.1+.1*(1-night))+')';
  ctx.fill();
 }
}

function drawNode(ctx,n,day,time,hovered){
 const col=colorOf(n), lum=.5+.5*day, w=n.w, h=n.h, night=1-day;
 const a=P(n.gx,n.gy),b=P(n.gx+w,n.gy),c=P(n.gx+w,n.gy+w),d=P(n.gx,n.gy+w);
 const U=p=>[p[0],p[1]-h];
 const a2=U(a),b2=U(b),c2=U(c),d2=U(d);
 const site=n.kind==='estate'&&n.p.ready>s.t;
 ctx.globalAlpha=site?.55:1;
 const face=(k,top,bot)=>{const g=ctx.createLinearGradient(0,top,0,bot);g.addColorStop(0,rgb(col,k*1.1+.05));g.addColorStop(1,rgb(col,k*.55));return g;};
 ctx.fillStyle=face(.78*lum+.18,Math.min(d2[1],c2[1]),Math.max(d[1],c[1]));poly(ctx,[d,c,c2,d2]);ctx.fill();
 ctx.fillStyle=face(.52*lum+.12,Math.min(c2[1],b2[1]),Math.max(c[1],b[1]));poly(ctx,[c,b,b2,c2]);ctx.fill();
 {const g=ctx.createLinearGradient(a2[0],a2[1],c2[0],c2[1]);g.addColorStop(0,rgb(col,1.28*lum+.14));g.addColorStop(1,rgb(col,.96*lum+.08));ctx.fillStyle=g;poly(ctx,[a2,b2,c2,d2]);ctx.fill();}
 const rows=clip(Math.round(h/13),1,9);
 const seed=n.kind==='biz'?n.i:500+n.i;
 const active=n.kind==='biz'?(n.b.staff.length>0||n.f.net>0):(n.p.lease&&n.p.empty<=0&&n.p.ready<=s.t);
 windows(ctx,d,c,h,3,rows,seed,active?night:0);
 windows(ctx,c,b,h,3,rows,seed+97,active?night:0);
 ctx.globalAlpha=1;
 ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;poly(ctx,[a2,b2,c2,d2]);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,'+(.2+.22*day)+')';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(d2[0],d2[1]);ctx.lineTo(a2[0],a2[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();
 ctx.strokeStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(c2[0],c2[1]);ctx.stroke();
 const tc=[(a2[0]+c2[0])/2,(a2[1]+c2[1])/2];
 if(h>34&&n.sector!==3&&n.sector!==2&&n.sector!==5){
  const ux=tc[0]+10,uy=tc[1]-5;
  ctx.fillStyle='rgba(30,36,44,.85)';ctx.fillRect(ux,uy,9,5);ctx.fillStyle='rgba(150,165,180,.8)';ctx.fillRect(ux,uy-1.6,9,2);
  ctx.fillStyle='rgba(30,36,44,.85)';ctx.fillRect(tc[0]-19,tc[1]-1,6,4);
 }
 n.chim=null;
 if(n.kind==='biz'){
  if(n.sector===3){
   ctx.strokeStyle='rgba(220,230,240,.8)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(tc[0],tc[1]);ctx.lineTo(tc[0],tc[1]-18);ctx.stroke();
   if(Math.sin(time*4+n.i)>0){ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(tc[0],tc[1]-18,2.2,0,6.283);ctx.fill();}
  }
  if(n.sector===2||n.sector===5){
   ctx.fillStyle='#2b3036';ctx.fillRect(tc[0]-14,tc[1]-14,7,14);
   ctx.fillStyle='#4a525b';ctx.fillRect(tc[0]-14,tc[1]-14,7,2.5);
   if(!n.b.office.green)n.chim=[tc[0]-10.5,tc[1]-15];
  }
  if(n.b.office.green){
   ctx.fillStyle='#4fe09a';
   [[-9,-1],[0,3],[9,-2]].forEach(([ox,oy])=>{ctx.beginPath();ctx.arc(tc[0]+ox,tc[1]+oy,3.6,0,6.283);ctx.fill();});
  }
  ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.9)';
  if(n.sector!==3&&n.sector!==2&&n.sector!==5)ctx.fillText(n.b.level,tc[0],tc[1]+3.5);
 }
 if(site){
  ctx.strokeStyle='rgba(255,220,140,.8)';ctx.lineWidth=1.4;ctx.beginPath();
  ctx.moveTo(tc[0]+8,tc[1]+4);ctx.lineTo(tc[0]+8,tc[1]-26);ctx.lineTo(tc[0]-14,tc[1]-26);ctx.stroke();
 }
 const bad=n.kind==='biz'&&(n.f.net<0||n.alert), warn=n.kind==='biz'&&n.b.stress>40;
 if(bad||warn){
  const pulse=.5+.5*Math.sin(time*5);
  ctx.strokeStyle=(bad?'rgba(255,110,110,':'rgba(240,190,90,')+(.35+.5*pulse)+')';ctx.lineWidth=2.2;
  poly(ctx,[a,b,c,d]);ctx.stroke();
 }
 if(n.alert){
  const y=tc[1]-24-Math.sin(time*3)*2;
  ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(tc[0],y,7,0,6.283);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('!',tc[0],y+3.5);
 }
 if(hovered){
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2;poly(ctx,[d,c,b,b2,a2,d2]);ctx.stroke();
 }
}

function drawPlates(ctx,day,time){
 plates.forEach(pl=>{
  const a=P(pl.x,pl.y),b=P(pl.x+pl.w,pl.y),c=P(pl.x+pl.w,pl.y+pl.d),d=P(pl.x,pl.y+pl.d);
  const lift=p=>[p[0],p[1]+9];
  const lk=.62+.38*day;
  ctx.fillStyle=LIGHT?'#e2e2e2':pl.sea?rgb(A3(ART3D.water.deep),lk):rgb(A3(ART3D.ground.left),lk);
  poly(ctx,[d,c,lift(c),lift(d)]);ctx.fill();
  ctx.fillStyle=LIGHT?'#cfcfcf':pl.sea?rgb(A3(ART3D.water.deep),lk*.7):rgb(A3(ART3D.ground.right),lk);
  poly(ctx,[c,b,lift(b),lift(c)]);ctx.fill();
  if(LIGHT)ctx.fillStyle='#f5f5f5';
  else{
   const cc=P(pl.x+pl.w/2,pl.y+pl.d/2),rr=Math.hypot(b[0]-d[0],b[1]-d[1])/2,g=ctx.createRadialGradient(cc[0],cc[1],4,cc[0],cc[1],rr);
   const base=A3(pl.sea?ART3D.water.top:ART3D.ground.top),k=.6+.4*day;
   g.addColorStop(0,rgb(base,k*1.08));g.addColorStop(1,rgb(base,k*.82));ctx.fillStyle=g;
  }
  poly(ctx,[a,b,c,d]);ctx.fill();
  /* liseré clair sur les arêtes arrière (lumière en haut à gauche), fil d'accent du maillon de la chaîne sur le pourtour */
  ctx.strokeStyle=LIGHT?'#bbb':pl.sea?ART3D.water.foam:ART3D.ground.edge;ctx.globalAlpha=.55;ctx.lineWidth=1.2;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(d[0],d[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  ctx.strokeStyle=ACCENT[pl.st];ctx.globalAlpha=.4;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke();ctx.globalAlpha=1;
  if(pl.sea){
   ctx.lineWidth=1;
   for(let i=0;i<7;i++){
    const gy=pl.y+((i+(time*.35)%1)/7)*pl.d;
    ctx.strokeStyle='rgba(170,215,245,'+(.1+.12*Math.sin(time*1.4+i))+')';
    const p=P(pl.x,gy),q=P(pl.x+pl.w,gy);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
   }
   for(let i=0;i<16;i++){
    const gx=pl.x+hash(i,pl.st,3)*pl.w,gy=pl.y+hash(i,pl.st,7)*pl.d,al=Math.max(0,Math.sin(time*1.8+i*2.3))*(.15+.45*day);
    if(al<.05)continue;const q=P(gx,gy);ctx.strokeStyle='rgba(235,248,255,'+al+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(q[0]-4,q[1]);ctx.lineTo(q[0]+4,q[1]);ctx.stroke();
   }
   const u=(time*.05)%1,sp=P(pl.x+u*pl.w,pl.y+pl.d*.78),bob=Math.sin(time*2)*1.2;
   ctx.fillStyle='#e8e2d0';poly(ctx,[[sp[0]-9,sp[1]-3+bob],[sp[0]+9,sp[1]-3+bob],[sp[0]+5,sp[1]+2+bob],[sp[0]-5,sp[1]+2+bob]]);ctx.fill();
   ctx.fillStyle='#fff';poly(ctx,[[sp[0],sp[1]-3+bob],[sp[0],sp[1]-14+bob],[sp[0]+7,sp[1]-3+bob]]);ctx.fill();
  }else{
   ctx.strokeStyle='rgba(170,220,185,.1)';ctx.lineWidth=1;
   for(let i=1;i<PER;i++){
    const p=P(pl.x+i*STEP,pl.y),q=P(pl.x+i*STEP,pl.y+pl.d);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
   }
   for(let j=1;j<pl.d/STEP;j++){
    const p=P(pl.x,pl.y+j*STEP),q=P(pl.x+pl.w,pl.y+j*STEP);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
   }
  }
 });
}
/* étiquettes des quartiers : dessinées en dernier, sur une pastille ; chacune essaie plusieurs places autour de son plateau
   (bord avant, coin avant, bord droit, coin arrière) et garde la première qui ne recouvre ni un bâtiment ni une autre étiquette */
function drawPlateLabels(ctx){
 ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const used=[],hit=(r,q)=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1];
 plates.forEach(pl=>{
  const txt=pl.sea?'Marché mondial':STAGES[pl.st]+(pl.n?' · '+pl.n:''),w=ctx.measureText(txt).width+18;
  const c=P(pl.x+pl.w,pl.y+pl.d),m=P(pl.x+pl.w/2,pl.y+pl.d),r=P(pl.x+pl.w,pl.y+pl.d/2),a=P(pl.x,pl.y);
  const cand=[[m[0],m[1]+22],[c[0],c[1]+20],[r[0]+w/2+6,r[1]+16],[a[0],a[1]-16],[m[0],m[1]-14]];
  let pos=cand[0];
  for(const p of cand){const rc=[p[0]-w/2,p[1]-11,p[0]+w/2,p[1]+11];if(!nodes.some(n=>hit(rc,n.bb))&&!used.some(u=>hit(rc,u))){pos=p;break;}}
  used.push([pos[0]-w/2,pos[1]-11,pos[0]+w/2,pos[1]+11]);
  const [x,y]=pos;
  ctx.fillStyle=LIGHT?'rgba(255,255,255,.9)':'rgba(6,10,24,.72)';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x-w/2,y-10,w,20,10);else ctx.rect(x-w/2,y-10,w,20);ctx.fill();
  ctx.strokeStyle=ACCENT[pl.st];ctx.globalAlpha=.6;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=LIGHT?'#222':'rgba(235,242,236,.92)';ctx.fillText(txt,x,y+.5);
 });
 ctx.textBaseline='alphabetic';
}
/* arbre de maquette : ombre portée, tronc, houppier éclairé en haut à gauche */
function drawTree(ctx,tr,day){
 const [x,y]=P(tr.gx,tr.gy),r=tr.r,lk=.62+.38*day,L=A3(ART3D.tree.leaf[tr.c]);
 ctx.fillStyle='rgba(3,6,16,.3)';ctx.beginPath();ctx.ellipse(x+r*.9,y+1.5,r*1.3,r*.45,0,0,6.283);ctx.fill();
 ctx.strokeStyle=rgb(A3(ART3D.tree.trunk),lk);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-r-2);ctx.stroke();
 ctx.fillStyle=rgb(L,.8*lk);ctx.beginPath();ctx.arc(x,y-r-5,r,0,6.283);ctx.fill();
 ctx.fillStyle=rgb(L,1.2*lk);ctx.beginPath();ctx.arc(x-r*.3,y-r-5-r*.3,r*.6,0,6.283);ctx.fill();
}

function drawLinks(ctx,time){
 ctx.lineCap='round';
 links.forEach(l=>{
  const [x0,y0]=l.from.gc,[x1,y1]=l.to.gc;
  ctx.setLineDash([]);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
  ctx.strokeStyle=l.ok?'rgba(110,229,174,.8)':'rgba(255,120,120,.85)';ctx.lineWidth=2;
  ctx.setLineDash([6,8]);ctx.lineDashOffset=l.ok?-time*26:0;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
 });
 ctx.setLineDash([]);
}
const expCtrl=e=>[(e.n.top[0]+hub[0])/2,Math.min(e.n.top[1],hub[1])-70];
function expPoint(e,t){
 const [x0,y0]=e.n.top,[x2,y2]=hub,[cx,cy]=expCtrl(e),u=1-t;
 return [u*u*x0+2*u*t*cx+t*t*x2,u*u*y0+2*u*t*cy+t*t*y2];
}
function drawExports(ctx,time){
 exportsL.forEach(e=>{
  const [cx,cy]=expCtrl(e);
  ctx.strokeStyle=e.blocked?'rgba(255,120,120,.7)':'rgba(233,196,125,.5)';ctx.lineWidth=1.5;
  ctx.setLineDash([4,7]);ctx.lineDashOffset=e.blocked?0:-time*22;
  ctx.beginPath();ctx.moveTo(e.n.top[0],e.n.top[1]);ctx.quadraticCurveTo(cx,cy,hub[0],hub[1]);ctx.stroke();
 });
 ctx.setLineDash([]);
}
function drawHub(ctx,time,day){
 const [x,y]=hub,r=22;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,y+r+10,r*.9,6,0,0,6.283);ctx.fill();
 ctx.strokeStyle='#8b97ab';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+r);ctx.lineTo(x,y+r+10);ctx.stroke();
 {const hg=ctx.createRadialGradient(x,y,r*.6,x,y,r*2.6);hg.addColorStop(0,'rgba(100,180,255,'+(.28+.12*Math.sin(time*2))+')');hg.addColorStop(1,'rgba(100,180,255,0)');ctx.fillStyle=hg;ctx.beginPath();ctx.arc(x,y,r*2.6,0,6.283);ctx.fill();}
 const g=ctx.createRadialGradient(x-7,y-8,3,x,y,r);
 g.addColorStop(0,'#7fc6ff');g.addColorStop(1,'#1d4f86');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();
 ctx.strokeStyle='rgba(220,240,255,.45)';ctx.lineWidth=1;
 for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(x,y,Math.abs(Math.cos(time*.5+k*Math.PI/4))*r,r,0,0,6.283);ctx.stroke();}
 [-.5,0,.5].forEach(f=>{const yy=y+f*r,half=Math.sqrt(Math.max(0,r*r-(f*r)**2));ctx.beginPath();ctx.moveTo(x-half,yy);ctx.lineTo(x+half,yy);ctx.stroke();});
}

function drawParticles(ctx){
 parts.forEach(p=>{
  if(p.k===0){
   const [x0,y0]=p.l.from.gc,[x1,y1]=p.l.to.gc,x=x0+(x1-x0)*p.t,y=y0+(y1-y0)*p.t,col=COL[p.l.from.sector]||COL[0];
   ctx.fillStyle=rgb(col,1.15);ctx.fillRect(x-3,y-7,6,4);
   ctx.fillStyle=rgb(col,.6);ctx.fillRect(x-3,y-3,6,3);
  }else{
   const [x,y]=expPoint(p.e,p.t);
   ctx.fillStyle='rgba(233,196,125,.28)';ctx.beginPath();ctx.arc(x,y,6,0,6.283);ctx.fill();
   ctx.fillStyle='#f4d58d';ctx.beginPath();ctx.arc(x,y,2.8,0,6.283);ctx.fill();
  }
 });
 smoke.forEach(m=>{
  ctx.fillStyle='rgba(200,205,210,'+(.34*(1-m.t/m.life))+')';
  ctx.beginPath();ctx.arc(m.x,m.y,m.r*(1+m.t*.9),0,6.283);ctx.fill();
 });
 ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.lineWidth=3;
 floats.forEach(f=>{
  const al=1-f.t/1.8,y=f.y-f.t*22;
  ctx.strokeStyle='rgba(0,0,0,'+.6*al+')';ctx.strokeText(f.txt,f.x,y);
  ctx.fillStyle='rgba(110,229,174,'+al+')';ctx.fillText(f.txt,f.x,y);
 });
}

function update(dt){
 if(dt<=0)return;
 links.forEach(l=>{
  if(l.ok){
   l.acc+=dt*.7*(1+Math.min(1.5,l.to.b.office.inventory/2000));
   if(l.acc>=1){l.acc-=1;if(parts.length<220)parts.push({k:0,l,t:0,sp:.2+Math.random()*.1});}
  }
  accMap.set(l.key,l.acc);
 });
 exportsL.forEach(e=>{
  if(!e.blocked){
   e.acc+=dt*.45;
   if(e.acc>=1){e.acc-=1;if(parts.length<220)parts.push({k:1,e,t:0,sp:.16+Math.random()*.06});}
  }
  accMap.set(e.key,e.acc);
 });
 parts=parts.filter(p=>(p.t+=p.sp*dt)<1);
 nodes.forEach(n=>{
  const net=n.kind==='biz'?n.f.net:n.f.rent-n.f.fee;
  if(net>0&&floats.length<40&&Math.random()<dt*.12)floats.push({x:n.top[0],y:n.top[1]-8,t:0,txt:'+'+compact(net)});
  if(n.chim&&smoke.length<120&&Math.random()<dt*4)smoke.push({x:n.chim[0]+(Math.random()-.5)*3,y:n.chim[1],vx:6+Math.random()*6,vy:-(14+Math.random()*8),t:0,life:1.6+Math.random()*.8,r:2.2+Math.random()*1.5});
 });
 floats=floats.filter(f=>(f.t+=dt)<1.8);
 smoke=smoke.filter(m=>{m.t+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;return m.t<m.life;});
}

function drawSky(ctx,cw,ch,day,time){
 const phase=(clockF%240)/240;
 const SK=ART3D.sky;let top=mixC(A3(SK.night[0]),A3(SK.day[0]),day),bot=mixC(A3(SK.night[2]),A3(SK.day[2]),day);
 if(LIGHT){top=[246,246,246];bot=[222,222,222];}
 const tint={3:[[130,30,40],.38],4:[[90,80,96],.26],2:[[130,62,150],.2],1:[[40,130,86],.16],5:[[60,120,140],.12]}[s.cycle];
 if(tint){top=mixC(top,tint[0],tint[1]);bot=mixC(bot,tint[0],tint[1]);}
 const g=ctx.createLinearGradient(0,0,0,ch);
 g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));
 ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
 if(!LIGHT){
  const hk=Math.max(0,1-Math.abs(day-.42)*3.2);
  if(hk>.02){const hg=ctx.createRadialGradient(cw/2,ch*.62,10,cw/2,ch*.62,cw*.7);hg.addColorStop(0,'rgba(255,150,100,'+.22*hk+')');hg.addColorStop(1,'rgba(255,150,90,0)');ctx.fillStyle=hg;ctx.fillRect(0,0,cw,ch);}
  if(day>.25)for(let i=0;i<5;i++){
   const cx=((i*.23+time*.004*(1+i*.2))%1.3-.15)*cw,cy=ch*(.1+.09*i%.4),al=.07*day;
   ctx.fillStyle='rgba(255,255,255,'+al+')';for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(cx+k*26-40,cy+(k%2)*5,44+k*6,12,0,0,6.283);ctx.fill();}
  }
  const sb=ch*.6,N=46,bw=cw/N,H=i=>16+hash(i,4,9)*Math.min(90,ch*.16)*(.5+.5*Math.sin(i*.35)**2);
  ctx.fillStyle=rgb(mixC(bot,[0,0,0],.55),1,.42);ctx.beginPath();ctx.moveTo(0,ch);
  for(let i=0;i<N;i++){ctx.lineTo(i*bw,sb-H(i));ctx.lineTo((i+1)*bw,sb-H(i));}
  ctx.lineTo(cw,ch);ctx.closePath();ctx.fill();
  if(day<.6)for(let i=0;i<N;i++){const bh=H(i);for(let r=0;r<bh/9;r++)if(hash(i,r,11)<.28){ctx.fillStyle='rgba(255,214,120,'+(.5*(1-day))+')';ctx.fillRect(i*bw+2+hash(i,r,5)*(bw-7),sb-bh+4+r*9,2,3);}}
 }
 const sa=LIGHT?0:(1-day)*(1-day)*.9;
 if(sa>.02)stars.forEach(st=>{ctx.fillStyle='rgba(255,255,255,'+sa*(.6+.4*Math.sin(time*1.5+st.p))+')';ctx.fillRect(st.x*cw,st.y*ch,1.6,1.6);});
 const a=(phase-.25)*6.2832,sun=Math.sin(a)>=0,ba=sun?a:a-Math.PI;
 const bx=cw/2-Math.cos(ba)*cw*.42,by=ch*.4-Math.sin(ba)*ch*.32;
 const gl=ctx.createRadialGradient(bx,by,2,bx,by,sun?52:40);
 gl.addColorStop(0,sun?'rgba(255,236,200,.38)':'rgba(200,220,255,.3)');gl.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=gl;ctx.beginPath();ctx.arc(bx,by,sun?52:40,0,6.283);ctx.fill();
 ctx.fillStyle=sun?'#fff3dc':'#e4ecf8';ctx.beginPath();ctx.arc(bx,by,sun?10:8,0,6.283);ctx.fill();
}

function pick(){
 if(!mouse)return null;
 const x=(mouse.x-view.tx)/view.sc,y=(mouse.y-view.ty)/view.sc;
 for(let k=nodes.length-1;k>=0;k--){const bb=nodes[k].bb;if(x>=bb[0]&&x<=bb[2]&&y>=bb[1]&&y<=bb[3])return nodes[k];}
 return null;
}
function tipHTML(n){
 if(n.kind==='biz'){
  const b=n.b,o=b.office,f=n.f;
  return '<strong>'+esc(businessName(b,n.i))+'</strong><br><span class="muted">'+esc(place(o.country).name)+' · '+STAGES[n.st]+'</span>'
   +metrics([['Niveau',b.level],['Résultat / s',compact(f.net)],['Équipe',b.staff.length+' / '+maxTeam(b)],['Stock',o.inventory+' u.'],['Stress',Math.round(b.stress)+' / 100']])
   +(n.alert?'<div class="bad">⚠ Approvisionnement perturbé</div>':'')+'<small class="muted">Clique pour ouvrir les comptes</small>';
 }
 const p=n.p;
 return '<strong>'+esc(properties[n.i][0])+'</strong><br><span class="muted">'+esc(place(p.country).name)+'</span>'
  +metrics([['Valeur',compact(estateValue(p,n.i))],['Loyer net / s',compact(n.f.rent-n.f.fee)],['Statut',p.ready>s.t?'Chantier':p.lease?(p.empty?'Vacant':'Loué'):'Non loué']])
  +'<small class="muted">Clique pour ouvrir l’immobilier</small>';
}

let LIGHT=false;
let uz=1,panX=0,panY=0,baseSc=1,cwLast=600,chLast=480,drag=null,justDragged=false;
function frame(c,dt){
 LIGHT=document.body.dataset.theme==='slate';
 const dpr=Math.max(1,window.devicePixelRatio||1),cw=c.clientWidth||600,ch=c.clientHeight||480;
 if(c.width!==Math.round(cw*dpr)||c.height!==Math.round(ch*dpr)){c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);}
 const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 build();
 clockF=clip(clockF+dt,s.t,s.t+1);
 animT+=dt;
 update(dt);
 const day=.5+.5*Math.sin((clockF%240)/240*6.2832-1.5708), time=animT;
 drawSky(ctx,cw,ch,day,time);
 const L=layout,bw=L.x1-L.x0,bh=L.y1-L.y0,base=clip(Math.min(cw/bw,ch/bh)*.96,.28,1.5),sc=base*uz;
 cwLast=cw;chLast=ch;baseSc=base;
 view={sc,tx:cw/2-(L.x0+bw/2)*sc+panX,ty:ch/2-(L.y0+bh/2)*sc+8+panY};
 const hv=pick()||(ptype==='touch'?sel:null);
 c.style.cursor=hv?'pointer':'default';
 ctx.save();ctx.translate(view.tx,view.ty);ctx.scale(sc,sc);
 drawPlates(ctx,day,time);
 drawLinks(ctx,time);
 ctx.fillStyle=LIGHT?'rgba(0,0,0,.12)':'rgba(3,6,16,.32)';
 nodes.forEach(n=>{
  const s=Math.min(1.6,n.h/55);poly(ctx,[P(n.gx,n.gy),P(n.gx+n.w+s,n.gy),P(n.gx+n.w+s,n.gy+n.w),P(n.gx,n.gy+n.w)]);ctx.fill();
 });
 if(day<.6){
  ctx.globalCompositeOperation='lighter';
  nodes.forEach(n=>{
   const net=n.kind==='biz'?n.f.net:n.f.rent-n.f.fee;if(net<=0)return;
   const g=ctx.createRadialGradient(n.gc[0],n.gc[1],2,n.gc[0],n.gc[1],62);
   g.addColorStop(0,rgb(colorOf(n),1,.34*(1-day)));g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(n.gc[0],n.gc[1],62,0,6.283);ctx.fill();
  });
  ctx.globalCompositeOperation='source-over';
 }
 {let ti=0;nodes.forEach(n=>{while(ti<trees.length&&trees[ti].depth<n.depth)drawTree(ctx,trees[ti++],day);drawNode(ctx,n,day,time,n===hv);});while(ti<trees.length)drawTree(ctx,trees[ti++],day);}
 drawExports(ctx,time);
 drawHub(ctx,time,day);
 drawParticles(ctx);
 drawPlateLabels(ctx);
 ctx.restore();
 if(s.cycle===3||s.cycle===4){
  if(!rain.length)for(let i=0;i<140;i++)rain.push({x:Math.random()*cw,y:Math.random()*ch,v:380+Math.random()*220});
  ctx.strokeStyle='rgba(180,205,235,.32)';ctx.lineWidth=1;ctx.beginPath();
  rain.forEach(r=>{r.y+=r.v*dt;r.x-=r.v*dt*.2;if(r.y>ch){r.y=-10;r.x=Math.random()*cw+40;}if(r.x<0)r.x+=cw;ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-3,r.y+11);});
  ctx.stroke();
 }else if(rain.length)rain=[];
 const vg=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.4,cw/2,ch/2,Math.max(cw,ch)*.75);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,LIGHT?'rgba(0,0,0,.05)':'rgba(0,0,0,.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,cw,ch);
 const hh=Math.floor((clockF%240)/10),mm=Math.floor(((clockF%10)/10)*60);
 ctx.font='600 12px system-ui';ctx.textAlign='left';ctx.fillStyle=LIGHT?'#000':'rgba(255,255,255,.9)';
 ctx.fillText('Jour '+day_()+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+' · '+macro()[0],14,22);
 let by=32;
 const banner=(txt,fill)=>{ctx.font='600 12px system-ui';const w=ctx.measureText(txt).width+20;ctx.fillStyle=fill;ctx.fillRect(10,by,w,22);ctx.fillStyle='#fff';ctx.fillText(txt,20,by+15);by+=26;};
 const dis=activeDisruption();
 if(dis)banner('⚠ '+dis.label+' · '+Math.max(0,dis.until-s.t)+' s','rgba(130,24,34,'+(.7+.15*Math.sin(time*4))+')');
 const ev=activeEvent();
 if(ev)banner(ev[0]+' · '+Math.max(0,s.eventUntil-s.t)+' s','rgba(60,52,20,.78)');
 if(!nodes.length){
  ctx.font='600 15px system-ui';ctx.textAlign='center';ctx.fillStyle=LIGHT?'#222':'rgba(255,255,255,.85)';
  ctx.fillText('Crée ta première entreprise pour voir ton empire grandir',cw/2,ch-26);
 }
 const tip=byId('empire-tip');
 if(tip){
  if(hv){
   const key=hv.kind+hv.i+'|'+s.t;
   if(key!==tipKey){tip.innerHTML=tipHTML(hv);tipKey=key;}
   tip.hidden=false;
   const px=mouse&&ptype!=='touch'?mouse.x:hv.top[0]*sc+view.tx,py=mouse&&ptype!=='touch'?mouse.y:hv.top[1]*sc+view.ty;
   tip.style.left=(px+16+236>cw?px-252:px+16)+'px';
   tip.style.top=clip(py+12,4,Math.max(4,ch-170))+'px';
  }else{tip.hidden=true;tipKey='';}
 }
}
const day_=()=>Math.floor(s.t/DAY)+1;

/* la boucle ne tourne que sur l'onglet Empire : ailleurs elle s'arrête, et render() la relance au retour sur l'onglet */
let looping=false;
function wake(){if(!looping&&session&&tab==='empire'){looping=true;requestAnimationFrame(loop);}}
function loop(now){
 if(tab!=='empire'||!session){looping=false;return;}
 requestAnimationFrame(loop);
 if(document.hidden)return;
 const c=byId('empire-canvas');if(!c)return;
 let dt=Math.min(.05,(now-lastTs)/1000);lastTs=now;
 if(!(dt>0))dt=0;
 dt=s.paused||!canAnimate()?0:dt*clip(s.speed,.5,2);
 frame(c,dt);
}

function empirePage(){
 build();
 const biz=nodes.filter(n=>n.kind==='biz'), estates=nodes.length-biz.length;
 const ok=links.filter(l=>l.ok).length;
 const stuck=biz.filter(n=>n.alert);
 const deficit=biz.filter(n=>n.f.net<0&&!n.alert);
 const top=[...biz].sort((a,b)=>b.f.net-a.f.net).slice(0,3);
 const net=operating().net;
 const legend=mode==='sector'?sectors.map((nm,i)=>'<span class="pill"><i style="background:'+HEX[i]+'"></i>'+nm+'</span>').join('')
  :'<span class="muted">'+(mode==='profit'?'Déficit':'Stress faible')+'</span><span class="ramp" style="background:linear-gradient(90deg,'+(mode==='profit'?'#eb5c5c,#e9c47d,#46dc96':'#46dc96,#e9c47d,#eb5c5c')+')"></span><span class="muted">'+(mode==='profit'?'Rentable':'Stress élevé')+'</span>';
 const row=n=>'<p>'+esc(businessName(n.b,n.i))+' · <span class="'+(n.f.net<0?'bad':'good')+'">'+compact(n.f.net)+' / s</span> '+button('Ouvrir','focusFirm',n.i)+'</p>';
 return heading('Vue Empire','Ton groupe en direct : chaque bâtiment est une société, sa hauteur suit son niveau, les camions transportent tes flux internes et les cargos partent vers le marché mondial.')
  +'<div class="tiles">'+tile('Sociétés',biz.length+(estates?' · '+estates+' biens':''))+tile('Flux internes actifs',ok+' / '+links.length)
  +tile('Goulots',stuck.length,stuck.length?'bad':'good')+tile('Résultat net / s','<span data-live="passive">'+compact(net)+'</span>',net<0?'bad':'good')+'</div>'
  +'<div class="card section"><div class="row">'+select('Colorer par','empireMode',[['sector','Secteur'],['profit','Rentabilité'],['stress','Stress']],mode)
  +'<small class="muted">'+(matchMedia('(hover:none)').matches?'Touche un bâtiment pour le détail, touche-le encore pour ouvrir ses comptes. Pince pour zoomer.':'Survole un bâtiment pour le détail, clique pour ouvrir ses comptes. Molette pour zoomer, double-clic pour recentrer.')+'</small>'
  +'<span class="right">'+jump('Mes sociétés','owned')+jump('Créer','business',!biz.length)+'</span></div>'
  +'<div class="empire-wrap"><canvas id="empire-canvas" tabindex="0" aria-label="Vue isométrique animée de ton empire : '+biz.length+' sociétés. Flèches pour déplacer, plus et moins pour zoomer, zéro pour recentrer. La liste complète est dans Mes sociétés."></canvas><div class="empire-tools" role="group" aria-label="Contrôles de la vue"><button type="button" data-empire="in" aria-label="Zoom avant">+</button><button type="button" data-empire="out" aria-label="Zoom arrière">−</button><button type="button" data-empire="reset" aria-label="Recentrer la vue">⌖</button></div><div class="empire-tip" id="empire-tip" hidden></div></div>'
  +'<div class="empire-legend">'+legend+'</div></div>'
  +((stuck.length||deficit.length||top.length)?'<div class="grid section">'
   +(stuck.length||deficit.length?'<section class="card"><h2>À surveiller</h2>'+[...stuck,...deficit].slice(0,6).map(row).join('')+'</section>':'')
   +(top.length?'<section class="card"><h2>Meilleures sociétés</h2>'+top.map(row).join('')+'</section>':'')+'</div>':'');
}

tabs.push(['empire','Vue Empire','◉']);
function franchiseCard(){
 const rows=s.businesses.map((b,i)=>[b,i]).filter(([b])=>!!b);
 if(!rows.length)return '';
 return '<section class="card section"><h2>Franchise & abonnements</h2><p class="muted">Franchise : vends ta marque à des exploitants (niveau 3 minimum, 3 contrats max). Chaque contrat rapporte 6 % du chiffre d’affaires de la société et use sa réputation. Abonnements : réservés aux entreprises technologiques.</p>'
  +'<div class="table"><table><thead><tr><th>Société</th><th>Franchises</th><th>Royalties / s</th><th>Abonnés</th><th>Actions</th></tr></thead><tbody>'
  +rows.map(([b,i])=>{const n=frCount(i),f=businessFinance(b,i),tech=companies[i].sector===3;
   return '<tr><td>'+esc(businessName(b,i))+'</td><td>'+n+' / 3</td><td>'+compact(franchiseRoyalty(b,i,f))+'</td><td>'+(tech?(b.saas?Math.round(b.subs||0)+' / '+saasCap(b):'Inactif'):'—')+'</td><td>'
    +button('Franchise · '+compact(franchiseCost(b,n)),'franchiseSign',i,0,b.level<3||n>=3)+button('Résilier','franchiseCancel',i,0,!n)
    +(tech?button(b.saas?'Arrêter l’abonnement':'Lancer l’abonnement','saasToggle',i):'')+'</td></tr>';}).join('')
  +'</tbody></table></div></section>';
}
const _holdingPage=pages.holding;
pages.holding=()=>_holdingPage()+franchiseCard();
navGroups[0][1].splice(2,0,'empire');
pages.empire=empirePage;

const V=byId('view');
const setMouse=e=>{const r=e.target.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top};};
V.addEventListener('pointermove',e=>{if(e.target.id!=='empire-canvas')return;e.stopPropagation();ptype=e.pointerType;setMouse(e);},true);
V.addEventListener('pointerdown',e=>{if(e.target.id!=='empire-canvas')return;ptype=e.pointerType;setMouse(e);},true);
V.addEventListener('pointerout',e=>{if(e.target.id!=='empire-canvas')return;e.stopPropagation();if(ptype!=='touch')mouse=null;},true);
V.addEventListener('click',e=>{
 if(e.target.id!=='empire-canvas')return;
 e.stopPropagation();setMouse(e);
 if(justDragged){justDragged=false;return;}
 const n=pick();
 if(!n){sel=null;return;}
 if(ptype==='touch'&&sel!==n){sel=n;return;}
 sel=null;
 if(n.kind==='biz')dispatch('focusFirm',n.i);
 else{listingMode='owned';listingPage=0;navigate(tabIndex('estate'));}
},true);
document.addEventListener('change',e=>{
 if(e.target.id==='empireMode'){mode=e.target.value;cacheKey='';render();}
});
function zoomAt(mx,my,f){
 const wx=(mx-view.tx)/view.sc,wy=(my-view.ty)/view.sc;
 const nuz=clip(uz*f,.6,4),sc2=baseSc*nuz,L=layout,bw=L.x1-L.x0,bh=L.y1-L.y0;
 const tb=cwLast/2-(L.x0+bw/2)*sc2,tbY=chLast/2-(L.y0+bh/2)*sc2+8;
 uz=nuz;panX=mx-wx*sc2-tb;panY=my-wy*sc2-tbY;
}
const resetView=()=>{uz=1;panX=0;panY=0;};
V.addEventListener('wheel',e=>{
 if(e.target.id!=='empire-canvas')return;
 e.preventDefault();
 const r=e.target.getBoundingClientRect();
 zoomAt(e.clientX-r.left,e.clientY-r.top,e.deltaY<0?1.12:1/1.12);
},{capture:true,passive:false});
/* Tactile : pincement à deux doigts (le glissement à un doigt reste géré plus bas) */
const touches=new Map();let pinchD=0;
const pinchDist=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
V.addEventListener('pointerdown',e=>{
 if(e.target.id!=='empire-canvas'||e.pointerType!=='touch')return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===2){drag=null;justDragged=true;pinchD=pinchDist();}
},true);
window.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size!==2)return;
 const [a,b]=[...touches.values()],d=pinchDist(),c=byId('empire-canvas');
 if(c&&pinchD>0){const r=c.getBoundingClientRect();zoomAt((a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top,d/pinchD);}
 pinchD=d;
},true);
const endTouch=e=>{touches.delete(e.pointerId);if(touches.size<2)pinchD=0;};
window.addEventListener('pointerup',endTouch,true);
window.addEventListener('pointercancel',endTouch,true);
/* Boutons + / − / recentrer et clavier (flèches, + / −, 0) */
V.addEventListener('click',e=>{
 const b=e.target.closest('[data-empire]');if(!b)return;
 e.stopPropagation();
 const a=b.dataset.empire;
 if(a==='in')zoomAt(cwLast/2,chLast/2,1.25);else if(a==='out')zoomAt(cwLast/2,chLast/2,1/1.25);else resetView();
},true);
V.addEventListener('keydown',e=>{
 if(e.target.id!=='empire-canvas'||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;let used=true;
 if(k==='+'||k==='=')zoomAt(cwLast/2,chLast/2,1.2);
 else if(k==='-'||k==='_')zoomAt(cwLast/2,chLast/2,1/1.2);
 else if(k==='0')resetView();
 else if(k==='ArrowLeft')panX+=40;else if(k==='ArrowRight')panX-=40;
 else if(k==='ArrowUp')panY+=40;else if(k==='ArrowDown')panY-=40;
 else used=false;
 if(used)e.preventDefault();
},true);
V.addEventListener('pointerdown',e=>{if(e.target.id!=='empire-canvas'||e.button!==0)return;justDragged=false;drag={x:e.clientX,y:e.clientY,px:panX,py:panY,moved:false};},true);
window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;panX=drag.px+dx;panY=drag.py+dy;},true);
window.addEventListener('pointerup',()=>{if(drag){justDragged=drag.moved;drag=null;}},true);
V.addEventListener('dblclick',e=>{if(e.target.id==='empire-canvas')resetView();},true);
if(location.hash==='#debug')window.empireView=()=>({sc:view.sc,tx:view.tx,ty:view.ty,uz,panX,panY,nodes:nodes.map(n=>({kind:n.kind,top:n.top,bb:n.bb}))});
{const _render=render;render=function(...a){const r=_render.apply(this,a);wake();return r;};}
wake();
})();

