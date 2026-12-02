/* ===== Scène d'empire en tête du tableau de bord =====
   Une vue isométrique en SVG, construite à chaque render (aucune animation permanente, aucun requestAnimationFrame) :
   un immeuble par entreprise (hauteur selon le niveau, couleur du secteur — palette de la Vue Empire), une maison par bien immobilier,
   un objet par pièce de luxe (véhicule, bateau, avion, demeure ou œuvre selon la gamme), un drapeau par pays d'implantation.
   La chaîne est mise en cache par une clé de contenu : si rien ne change, render() reçoit la même chaîne et morphInto ne touche pas le DOM.
   Toute la scène est un bouton vers la Vue Empire (pages/vue-empire-canvas.js, inchangée). Positions : fonction pure des index (hash32). */
const EM_SECT=['#e8a33d','#3fc1b0','#8b97ab','#5aa0ff','#b48af2','#f1cf3a','#ff7a59','#58d38c'];   /* = HEX de la Vue Empire */
const EM_MAX={biz:42,est:14,lux:12,flag:12};
/* drapeaux simplifiés (bandes, canton, croix, disque) */
const EM_FLAGS=[
 {v:['#0055a4','#fff','#ef4135']},{v:['#d52b1e','#fff','#d52b1e']},{h:['#b22234','#fff','#b22234','#fff','#b22234'],k:'#3c3b6e'},{v:['#006847','#fff','#ce1126']},
 {h:['#009c3b'],d:'#ffdf00'},{h:['#74acdf','#fff','#74acdf']},{h:['#fff','#d52b1e'],k:'#0039a6'},{h:['#012169'],x:['#fff','#c8102e']},
 {h:['#000','#dd0000','#ffce00']},{h:['#aa151b','#f1bf00','#f1bf00','#aa151b']},{v:['#009246','#fff','#ce2b37']},{v:['#006600','#ff0000','#ff0000']},
 {h:['#ae1c28','#fff','#21468b']},{h:['#ba0c2f'],n:['#fff','#00205b']},{h:['#006aa7'],n:['#fecc00']},{h:['#d52b1e'],c:'#fff'},
 {h:['#fff','#dc143c']},{v:['#002b7f','#fcd116','#ce1126']},{h:['#c1272d'],o:'#006233'},{h:['#ce1126','#fff','#000']},
 {h:['#000','#bb0000','#006600']},{h:['#e03c31','#fff','#007749','#fff','#001489']},{v:['#008751','#fff','#008751']},{h:['#e30a17'],o:'#fff'},
 {h:['#00732f','#fff','#000'],b:'#ff0000'},{h:['#ff9933','#fff','#138808']},{h:['#ff0000','#fff']},{h:['#da251d'],o:'#ffcd00'},
 {h:['#de2910'],q:'#ffde00'},{h:['#fff'],o:'#bc002d'},{h:['#fff'],o:'#cd2e3a'},{h:['#00008b'],q:'#fff'},
 {h:['#00247d'],q:'#fff'},{h:['#ef3340','#fff']}
];
function emFlag(c,x,y){
 const f=EM_FLAGS[c]||{h:['#888','#ccc']},W=18,H=12;let g='';
 if(f.v)f.v.forEach((col,k)=>g+='<rect x="'+(x+k*W/f.v.length).toFixed(1)+'" y="'+y+'" width="'+(W/f.v.length+.3).toFixed(1)+'" height="'+H+'" fill="'+col+'"/>');
 else f.h.forEach((col,k)=>g+='<rect x="'+x+'" y="'+(y+k*H/f.h.length).toFixed(1)+'" width="'+W+'" height="'+(H/f.h.length+.3).toFixed(1)+'" fill="'+col+'"/>');
 if(f.k)g+='<rect x="'+x+'" y="'+y+'" width="7.5" height="6.5" fill="'+f.k+'"/>';
 if(f.b)g+='<rect x="'+x+'" y="'+y+'" width="5" height="'+H+'" fill="'+f.b+'"/>';
 if(f.x)g+='<path d="M'+x+' '+y+'L'+(x+W)+' '+(y+H)+'M'+(x+W)+' '+y+'L'+x+' '+(y+H)+'" stroke="'+f.x[0]+'" stroke-width="2.4"/><path d="M'+(x+W/2)+' '+y+'v'+H+'M'+x+' '+(y+H/2)+'h'+W+'" stroke="'+f.x[0]+'" stroke-width="3.6"/><path d="M'+(x+W/2)+' '+y+'v'+H+'M'+x+' '+(y+H/2)+'h'+W+'" stroke="'+f.x[1]+'" stroke-width="2"/>';
 if(f.n){g+='<path d="M'+(x+6.5)+' '+y+'v'+H+'M'+x+' '+(y+H/2)+'h'+W+'" stroke="'+f.n[0]+'" stroke-width="'+(f.n[1]?3.4:2.6)+'"/>';if(f.n[1])g+='<path d="M'+(x+6.5)+' '+y+'v'+H+'M'+x+' '+(y+H/2)+'h'+W+'" stroke="'+f.n[1]+'" stroke-width="1.6"/>';}
 if(f.c)g+='<path d="M'+(x+W/2)+' '+(y+2.5)+'v7M'+(x+W/2-3.5)+' '+(y+H/2)+'h7" stroke="'+f.c+'" stroke-width="2.2"/>';
 if(f.d)g+='<path d="M'+(x+W/2)+' '+(y+1.5)+'L'+(x+W-2)+' '+(y+H/2)+'L'+(x+W/2)+' '+(y+H-1.5)+'L'+(x+2)+' '+(y+H/2)+'Z" fill="'+f.d+'"/><circle cx="'+(x+W/2)+'" cy="'+(y+H/2)+'" r="2.3" fill="#002776"/>';
 if(f.o)g+='<circle cx="'+(x+W/2)+'" cy="'+(y+H/2)+'" r="3" fill="'+f.o+'"/>';
 if(f.q)g+='<circle cx="'+(x+4.5)+'" cy="'+(y+3.5)+'" r="1.8" fill="'+f.q+'"/>';
 return g;
}
const emP=(gx,gy)=>[(gx-gy)*20,(gx+gy)*10];   /* isométrie : case de 40 × 20 */
const emF=n=>n.toFixed(1);
const emPts=a=>a.map(p=>emF(p[0])+','+emF(p[1])).join(' ');
const emShade=(hex,k)=>{const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(Math.max(0,Math.min(255,v*k))));return 'rgb('+c.join(',')+')';};
/* boîte isométrique posée sur la case (gx,gy), d'empreinte w (0..1) et de hauteur h ; renvoie les 3 faces */
function emBox(gx,gy,w,h,col){
 const m=(1-w)/2,a=emP(gx+m,gy+m),b=emP(gx+1-m,gy+m),c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),up=p=>[p[0],p[1]-h];
 return '<polygon points="'+emPts([d,c,up(c),up(d)])+'" fill="'+emShade(col,.62)+'"/>'
  +'<polygon points="'+emPts([c,b,up(b),up(c)])+'" fill="'+emShade(col,.85)+'"/>'
  +'<polygon points="'+emPts([up(a),up(b),up(c),up(d)])+'" fill="'+emShade(col,1.12)+'"/>';
}
function emBuilding(gx,gy,lvl,col,i){
 const h=14+Math.min(lvl,25)*3.6,w=.62;let g=emBox(gx,gy,w,h,col);
 const m=(1-w)/2,c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),b=emP(gx+1-m,gy+m),rows=Math.max(1,Math.floor((h-8)/7));
 for(let r=0;r<rows;r++){const y=-6-r*7;   /* rangées de fenêtres sur les deux faces visibles */
  g+='<path d="M'+emF(d[0]+3)+' '+emF(d[1]+y-1.5)+'L'+emF(c[0]-3)+' '+emF(c[1]+y+1.5)+'M'+emF(c[0]+3)+' '+emF(c[1]+y-1.5)+'L'+emF(b[0]-3)+' '+emF(b[1]+y+1.5)+'" class="em-win" stroke-dasharray="3 2.4"/>';}
 if(lvl>=6){const t=emP(gx+.5,gy+.5);g+='<path d="M'+emF(t[0])+' '+emF(t[1]-h)+'v-12" stroke="'+emShade(col,1.3)+'" stroke-width="1.4"/><circle cx="'+emF(t[0])+'" cy="'+emF(t[1]-h-12)+'" r="1.8" class="em-beacon"/>';}
 return '<g class="em-b" data-b="'+i+'">'+g+'</g>';
}
function emHouse(gx,gy,hue){
 const col=['#c9b79c','#b9c4cf','#d4a98a','#a9c2a3'][hue%4],h=11,w=.56,m=(1-w)/2;
 const a=emP(gx+m,gy+m),b=emP(gx+1-m,gy+m),c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),r1=[(a[0]+d[0])/2,(a[1]+d[1])/2-h-9],r2=[(b[0]+c[0])/2,(b[1]+c[1])/2-h-9];
 return '<g class="em-h">'+emBox(gx,gy,w,h,col)
  +'<polygon points="'+emPts([[d[0],d[1]-h],[c[0],c[1]-h],r2,r1])+'" fill="#8d4a3a"/><polygon points="'+emPts([[c[0],c[1]-h],[b[0],b[1]-h],r2])+'" fill="#6f3a2e"/></g>';
}
function emLux(gx,gy,i){
 const t=(luxuries[i]&&luxuries[i][0]||'').split(' ')[0],[x,y]=emP(gx+.5,gy+.5),G='#f2c45a',D='#b8862b';
 let g;
 if(['Montre','Œuvre','Collection'].includes(t))g='<path d="M'+(x-6)+' '+y+'l6 3 6-3-6-3z" fill="#5b5f6b"/><rect x="'+(x-3)+'" y="'+(y-10)+'" width="6" height="10" fill="#cfd3dc"/><path d="M'+x+' '+(y-21)+'l5 5-5 6-5-6z" fill="'+G+'"/><path d="M'+x+' '+(y-21)+'l5 5h-10z" fill="#fff3c4"/>';
 else if(['Yacht'].includes(t))g='<path d="M'+(x-14)+' '+(y-3)+'h28l-6 6h-17z" fill="#f4f6fb"/><path d="M'+(x-6)+' '+(y-3)+'v-6h12l3 6z" fill="#cfd8e6"/><path d="M'+(x-16)+' '+(y+4)+'q16 4 32 0" stroke="#5aa0ff" fill="none" opacity=".6"/>';
 else if(['Jet','Hélicoptère'].includes(t))g='<path d="M'+(x-13)+' '+(y-16)+'l26 -5 2 2-26 7z" fill="#e7ebf3"/><path d="M'+(x-1)+' '+(y-18)+'l-6 -7h4l9 6z" fill="#b6bfcf"/><path d="M'+(x-1)+' '+(y-14)+'l-4 6h4l6-7z" fill="#b6bfcf"/><ellipse cx="'+x+'" cy="'+(y+2)+'" rx="10" ry="3" fill="#000" opacity=".25"/>';
 else if(['Villa','Château','Île'].includes(t))return '<g class="em-l">'+emBox(gx,gy,.6,14,G)+'<path d="M'+x+' '+(y-34)+'v-7" stroke="'+D+'"/><path d="M'+x+' '+(y-41)+'l7 2-7 2z" fill="#c8102e"/></g>';
 else g='<path d="M'+(x-11)+' '+(y-2)+'q2-7 9-8h7q5 1 6 8z" fill="#d93b3b"/><path d="M'+(x-5)+' '+(y-9)+'l3-4h6l2 4z" fill="#2b2f3a"/><circle cx="'+(x-6)+'" cy="'+(y-1)+'" r="2.4" fill="#111"/><circle cx="'+(x+7)+'" cy="'+(y-1)+'" r="2.4" fill="#111"/>';
 return '<g class="em-l">'+g+'</g>';
}
/* cases autour du centre, de la plus proche à la plus éloignée (ordre fixe) */
function emCells(N){
 const c=(N-1)/2,out=[];
 for(let x=0;x<N;x++)for(let y=0;y<N;y++)out.push([x,y,Math.hypot(x-c,y-c)+hash32(x,y,97)*.35]);
 return out.sort((a,b)=>a[2]-b[2]);
}
let emCacheKey='',emCacheHTML='';
function emScene(){
 if(!s||!s.businesses)return '';
 const biz=s.businesses.map((b,i)=>b?{i,l:b.level|0,v:businessValue(b,i),c:b.office&&b.office.country}:null).filter(Boolean).sort((a,b)=>b.v-a.v||a.i-b.i);
 const est=s.estates.map((p,i)=>p?{i,c:p.country}:null).filter(Boolean),lux=s.lux.map((o,i)=>o?i:-1).filter(i=>i>=0);
 const ctry=[...new Set(biz.map(b=>b.c).concat(est.map(e=>e.c)).filter(c=>Number.isInteger(c)))].sort((a,b)=>a-b);
 const B=biz.slice(0,EM_MAX.biz),E=est.slice(0,EM_MAX.est),L=lux.slice(0,EM_MAX.lux),F=ctry.slice(0,EM_MAX.flag);
 const n=B.length+E.length+L.length,N=Math.max(5,Math.min(10,Math.ceil(Math.sqrt(n*1.7))+1));
 const FR=typeof mpSceneTowers==='function'?mpSceneTowers(N):{key:'',svg:'',top:0,n:0};   /* amis de la salle (multijoueur-empire.js) */
 const key=biz.map(b=>b.i+':'+b.l).join(',')+'|'+est.map(e=>e.i).join(',')+'|'+lux.join(',')+'|'+ctry.join(',')+'|'+FR.key;
 if(key===emCacheKey)return emCacheHTML;
 const cells=emCells(N);
 const put=[];let k=0;
 B.forEach(b=>{const [x,y]=cells[k++];put.push({x,y,svg:emBuilding(x,y,b.l,EM_SECT[companies[b.i].sector%8],b.i)});});
 E.forEach((e,j)=>{const [x,y]=cells[k++];put.push({x,y,svg:emHouse(x,y,e.i+j)});});
 L.forEach(i=>{const [x,y]=cells[k++];put.push({x,y,svg:emLux(x,y,i)});});
 put.sort((a,b)=>a.x+a.y-(b.x+b.y)||a.x-b.x);   /* peintre : de l'arrière vers l'avant */
 const g0=emP(0,0),g1=emP(N,0),g2=emP(N,N),g3=emP(0,N);
 let grid='';for(let t=1;t<N;t++){const a=emP(t,0),b=emP(t,N),c=emP(0,t),d=emP(N,t);grid+='M'+a.join(' ')+'L'+b.join(' ')+'M'+c.join(' ')+'L'+d.join(' ');}
 const flags=F.map((c,j)=>{const [x,y]=emP(j*(N/Math.max(F.length,1))+.4,-.55);return '<g class="em-f"><title>'+esc(place(c).name)+'</title><path d="M'+emF(x)+' '+emF(y)+'v-30" stroke="#cfd5e2" stroke-width="1.3"/>'+emFlag(c,+emF(x+.6),+emF(y-30))+'</g>';}).join('');
 const top=14+Math.min(25,B.reduce((m,b)=>Math.max(m,b.l),0))*3.6+(B.some(b=>b.l>=6)?16:0)+(B.length?0:10),hgt=Math.max(top,FR.top,F.length?44:20)+N*20+40;
 const wid=Math.max(N*40+60,hgt*2.4),vb=emF(-wid/2)+' '+emF(-Math.max(top,FR.top,F.length?44:20)-34)+' '+emF(wid)+' '+emF(hgt);
 const stars=Array.from({length:22},(_,j)=>'<circle cx="'+emF((hash32(j,1,5)-.5)*wid)+'" cy="'+emF(-Math.max(top,44)+hash32(j,2,5)*40)+'" r="'+(hash32(j,3,5)>.8?1.3:.8)+'"/>').join('');
 const svg='<svg class="em-svg" viewBox="'+vb+'" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">'
  +'<defs><linearGradient id="emGround" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22302a"/><stop offset="1" stop-color="#131c18"/></linearGradient></defs>'
  +'<g class="em-stars">'+stars+'</g>'
  +'<polygon points="'+emPts([[g0[0],g0[1]+6],[g1[0]+8,g1[1]+6],[g2[0],g2[1]+14],[g3[0]-8,g3[1]+6]])+'" fill="#05070c" opacity=".55"/>'
  +'<polygon points="'+emPts([g0,g1,g2,g3])+'" fill="url(#emGround)" stroke="#3b4a40" stroke-width="1"/><path d="'+grid+'" class="em-grid"/>'
  +FR.svg+flags+put.map(p=>p.svg).join('')+'</svg>';
 const more=(biz.length>B.length?' (+'+(biz.length-B.length)+')':'');
 const chip=(v,l)=>'<span class="em-chip"><b>'+v+'</b> '+l+'</span>';
 const pl=(v,a,b)=>v+' '+(v>1?b:a);
 emCacheHTML='<section class="em-scene'+(n?'':' em-empty')+'" aria-label="Ton empire en image">'
  +'<button class="em-open" data-action="go" data-i="'+tabIndex('empire')+'" aria-label="Ouvrir la Vue Empire">'+svg+'</button>'
  +'<div class="em-over"><div class="em-chips">'+chip(biz.length,(biz.length>1?'sociétés':'société')+more)+chip(est.length,est.length>1?'biens':'bien')+chip(lux.length,'luxe')+chip(ctry.length,'pays')+(FR.n?chip(FR.n,FR.n>1?'amis':'ami'):'')+'</div>'
  +(n?'<small class="em-hint">Vue Empire →</small>':'<p class="em-msg">Ton empire commence ici : chaque société, bien ou objet de luxe viendra s’y installer.</p>')+'</div></section>';
 emCacheKey=key;
 return emCacheHTML;
}
