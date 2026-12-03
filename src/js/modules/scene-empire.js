/* ===== Scène d'empire en tête du tableau de bord =====
   Une vue isométrique en SVG, construite à chaque render (aucun requestAnimationFrame ; seules petites animations CSS : éoliennes, yachts,
   fumée — figées hors écran par modules/fluidite.js, coupées si l'on réduit les animations) :
   un bâtiment par entreprise dont la silhouette dépend du secteur (galerie, bureaux, usine, tour de verre, tour à gradins, éolienne,
   entrepôt, clinique ; hauteur selon le niveau, couleur du secteur — palette de la Vue Empire), une maison (et parfois une voiture) par bien,
   terrains à bâtir en pointillé sur les cases libres suivantes, quai avec les yachts, ciel jour / crépuscule / nuit selon l'heure réelle
   (fenêtres allumées), un élément acheté pendant la session « pousse » en 1 s (classe em-new),
   un objet par pièce de luxe (véhicule, bateau, avion, demeure ou œuvre selon la gamme), un drapeau par pays d'implantation.
   La chaîne est mise en cache par une clé de contenu : si rien ne change, render() reçoit la même chaîne et morphInto ne touche pas le DOM.
   Toute la scène est un bouton vers la Vue Empire (pages/vue-empire-canvas.js, inchangée). Positions : fonction pure des index (hash32). */
const EM_SECT=ART3D.sect;   /* palette commune (modules/style-3d.js), identique à la Vue Empire */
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
const emShade=art3dShade;
/* boîte isométrique posée sur la case (gx,gy), d'empreinte w (0..1), de hauteur h, à l'altitude z (0 = sol) ; renvoie les 3 faces */
function emBox(gx,gy,w,h,col,z=0){
 const m=(1-w)/2,lift=p=>[p[0],p[1]-z],a=lift(emP(gx+m,gy+m)),b=lift(emP(gx+1-m,gy+m)),c=lift(emP(gx+1-m,gy+1-m)),d=lift(emP(gx+m,gy+1-m)),up=p=>[p[0],p[1]-h];
 return ''
  +'<polygon points="'+emPts([d,c,up(c),up(d)])+'" fill="'+emShade(col,ART3D.light.left)+'"/>'
  +'<polygon points="'+emPts([c,b,up(b),up(c)])+'" fill="'+emShade(col,ART3D.light.right)+'"/>'
  +'<polygon points="'+emPts([up(a),up(b),up(c),up(d)])+'" fill="'+emShade(col,ART3D.light.top)+'"/>'
  +'<path d="M'+emPts([up(d),up(a),up(b)]).replace(/ /g,'L')+'" class="em-rim"/>';
}
/* ombre portée douce (lumière en haut à gauche : l'ombre file vers +gx, en bas à droite de l'écran) */
function emShadow(gx,gy,w,h){
 const m=(1-w)/2,s=Math.min(1.5,h/42),a=emP(gx+m,gy+m),b=emP(gx+1-m+s,gy+m),c=emP(gx+1-m+s,gy+1-m),d=emP(gx+m,gy+1-m);
 return '<polygon points="'+emPts([a,b,c,d])+'" class="em-sh"/>';
}
/* arbre stylisé de maquette : tronc, houppier rond éclairé à gauche */
function emTree(gx,gy,k){
 const [x,y]=emP(gx+.5,gy+.5),r=4.2+hash32(gx,gy,43)*2.4,L=ART3D.tree.leaf[k%3];
 return '<g class="em-t"><ellipse cx="'+emF(x+4)+'" cy="'+emF(y+1)+'" rx="'+emF(r+2)+'" ry="'+emF(r*.45)+'" class="em-shf"/>'
  +'<path d="M'+emF(x)+' '+emF(y)+'v-'+emF(r+2)+'" stroke="'+ART3D.tree.trunk+'" stroke-width="1.6"/>'
  +'<circle cx="'+emF(x)+'" cy="'+emF(y-r-4)+'" r="'+emF(r)+'" fill="'+emShade(L,.82)+'"/>'
  +'<circle cx="'+emF(x-r*.28)+'" cy="'+emF(y-r-4-r*.28)+'" r="'+emF(r*.62)+'" fill="'+emShade(L,1.18)+'"/></g>';
}
/* rangées de fenêtres sur les deux faces visibles ; certaines allumées (tirage pur hash32, stable) */
function emWin(gx,gy,w,h,z,i,step=7){
 const m=(1-w)/2,c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),b=emP(gx+1-m,gy+m),rows=Math.max(1,Math.floor((h-8)/step));let g='';
 for(let r=0;r<rows;r++){const y=-z-6-r*step,lit=hash32(i,r,31)<.62?' lit':'';
  g+='<path d="M'+emF(d[0]+3)+' '+emF(d[1]+y-1.5)+'L'+emF(c[0]-3)+' '+emF(c[1]+y+1.5)+'M'+emF(c[0]+3)+' '+emF(c[1]+y-1.5)+'L'+emF(b[0]-3)+' '+emF(b[1]+y+1.5)+'" class="em-win'+lit+'" stroke-dasharray="3 2.4"/>';}
 return g;
}
const emTop=(gx,gy,h)=>{const t=emP(gx+.5,gy+.5);return [t[0],t[1]-h];};
/* une silhouette par secteur : Commerce, Services, Industrie, Technologie, Finance, Énergie, Transport, Santé */
function emBuilding(gx,gy,lvl,col,i,sec,isNew){
 const H=14+Math.min(lvl,25)*3.6;let g='',top=H;
 if(sec===0){                                   /* commerce : galerie basse et large, auvent rayé, enseigne */
  const h=Math.max(12,H*.55);g=emBox(gx,gy,.84,h,col)+emWin(gx,gy,.84,h,0,i,8);
  const m=.08,c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m);
  g+='<path d="M'+emF(d[0])+' '+emF(d[1]-5)+'L'+emF(c[0])+' '+emF(c[1]-5)+'" class="em-awn"/>';
  const t=emTop(gx,gy,h);g+='<rect x="'+emF(t[0]-6)+'" y="'+emF(t[1]-7)+'" width="12" height="5" rx="1" class="em-sign"/>';top=h+7;
 }else if(sec===2){                             /* industrie : usine à toit en dents de scie, cheminée et fumée */
  const h=Math.max(12,H*.5);g=emBox(gx,gy,.8,h,col);
  for(let k=0;k<3;k++){const p=emP(gx+.18+k*.22,gy+.5);g+='<path d="M'+emF(p[0]-7)+' '+emF(p[1]-h+3)+'l7 -7v7z" fill="'+emShade(col,1.25)+'"/>';}
  g+=emBox(gx+.28,gy-.02,.16,h+18,'#6b6f7a');const ch=emTop(gx+.28,gy-.02,h+18);
  g+='<g class="em-smoke"><circle cx="'+emF(ch[0])+'" cy="'+emF(ch[1]-4)+'" r="3"/><circle cx="'+emF(ch[0]+3)+'" cy="'+emF(ch[1]-10)+'" r="4"/><circle cx="'+emF(ch[0]+7)+'" cy="'+emF(ch[1]-17)+'" r="5"/></g>';top=h+22;
 }else if(sec===3){                             /* technologie : tour de verre fine, antenne */
  const h=H*1.15+6;g=emBox(gx,gy,.5,h,'#5fb7e8')+emWin(gx,gy,.5,h,0,i,5);
  const t=emTop(gx,gy,h);g+='<path d="M'+emF(t[0])+' '+emF(t[1])+'v-10" stroke="#cfe8ff" stroke-width="1.2"/>';top=h+10;
 }else if(sec===4){                             /* finance : tour à gradins et flèche */
  const h1=H*.8+4,h2=H*.38+6;g=emBox(gx,gy,.66,h1,col)+emWin(gx,gy,.66,h1,0,i)+emBox(gx,gy,.42,h2,col,h1);
  const t=emTop(gx,gy,h1+h2);g+='<path d="M'+emF(t[0])+' '+emF(t[1])+'l-2 0 2 -14 2 14z" fill="#f2d27a"/>';top=h1+h2+14;
 }else if(sec===5){                             /* énergie : centrale basse + éolienne qui tourne */
  const h=Math.max(12,H*.55);g=emBox(gx,gy,.5,h,col)+emWin(gx,gy,.5,h,0,i);
  const p=emP(gx+.12,gy+.88),hub=[p[0],p[1]-40],L=13;
  g+='<path d="M'+emF(p[0])+' '+emF(p[1])+'L'+emF(hub[0])+' '+emF(hub[1])+'" stroke="#e8edf5" stroke-width="1.6"/>';
  g+='<g transform="translate('+emF(hub[0])+' '+emF(hub[1])+')"><g class="em-rot"><circle r="'+L+'" fill="none"/>'
   +[0,120,240].map(a=>'<path d="M0 0L'+emF(Math.sin(a*Math.PI/180)*L)+' '+emF(-Math.cos(a*Math.PI/180)*L)+'" stroke="#f4f7fb" stroke-width="2" stroke-linecap="round"/>').join('')+'<circle r="1.6" fill="#cfd6e2"/></g></g>';
  top=Math.max(h,40+L);
 }else if(sec===6){                             /* transport : entrepôt, portes de quai, camion */
  const h=Math.max(12,H*.45);g=emBox(gx,gy,.82,h,col);
  const m=.09,c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m);
  for(let k=1;k<=3;k++){const x=d[0]+(c[0]-d[0])*k/4,y=d[1]+(c[1]-d[1])*k/4;g+='<path d="M'+emF(x-3)+' '+emF(y-1.5)+'v-7l6 3v7z" fill="#1d2230" opacity=".75"/>';}
  const p=emP(gx+1.02,gy+.5);g+='<path d="M'+emF(p[0]-6)+' '+emF(p[1]-6)+'h9v6h-9z" fill="#e9edf4"/><path d="M'+emF(p[0]+3)+' '+emF(p[1]-4)+'h4l1 4h-5z" fill="#ff7a59"/>';top=h;
 }else if(sec===7){                             /* santé : bâtiment clair, croix sur le toit */
  const h=H*.8+4;g=emBox(gx,gy,.64,h,'#dfe8f1')+emWin(gx,gy,.64,h,0,i);
  const t=emTop(gx,gy,h);g+='<path d="M'+emF(t[0]-5)+' '+emF(t[1])+'h10M'+emF(t[0])+' '+emF(t[1]-2.5)+'v5" stroke="#e5484d" stroke-width="2.4"/>';top=h;
 }else{                                          /* services : immeuble de bureaux */
  g=emBox(gx,gy,.62,H,col)+emWin(gx,gy,.62,H,0,i);
 }
 if(lvl>=6){const t=emTop(gx,gy,top);g+='<path d="M'+emF(t[0])+' '+emF(t[1])+'v-12" stroke="'+emShade(col,1.3)+'" stroke-width="1.4"/><circle cx="'+emF(t[0])+'" cy="'+emF(t[1]-12)+'" r="1.8" class="em-beacon"/>';}
 return '<g class="em-b'+(isNew?' em-new':'')+'" data-b="'+i+'">'+g+'</g>';
}
const EM_CARS=['#d93b3b','#f2f4f8','#2b2f3a','#5aa0ff','#f2c45a'];
function emCar(x,y,col){
 return '<g class="em-car"><path d="M'+emF(x-7)+' '+emF(y)+'l2 -4h8l3 4z" fill="'+col+'"/><path d="M'+emF(x-8)+' '+emF(y)+'h17v3h-17z" fill="'+col+'"/><circle cx="'+emF(x-4)+'" cy="'+emF(y+3)+'" r="1.6" fill="#111"/><circle cx="'+emF(x+5)+'" cy="'+emF(y+3)+'" r="1.6" fill="#111"/></g>';
}
function emHouse(gx,gy,hue,id,isNew){
 const col=['#c9b79c','#b9c4cf','#d4a98a','#a9c2a3'][hue%4],h=11,w=.56,m=(1-w)/2;
 const a=emP(gx+m,gy+m),b=emP(gx+1-m,gy+m),c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),r1=[(a[0]+d[0])/2,(a[1]+d[1])/2-h-9],r2=[(b[0]+c[0])/2,(b[1]+c[1])/2-h-9];
 const car=hash32(id,3,11)>.35?(()=>{const p=emP(gx+.92,gy+.82);return emCar(p[0],p[1]-2,EM_CARS[Math.floor(hash32(id,4,11)*EM_CARS.length)]);})():'';
 const win=hash32(id,5,11)<.7?'<path d="M'+emF(d[0]+4)+' '+emF(d[1]-5)+'L'+emF(c[0]-4)+' '+emF(c[1]-5)+'" class="em-win lit" stroke-dasharray="3 3"/>':'';
 return '<g class="em-h'+(isNew?' em-new':'')+'">'+emBox(gx,gy,w,h,col)+win
  +'<polygon points="'+emPts([[d[0],d[1]-h],[c[0],c[1]-h],r2,r1])+'" fill="#8d4a3a"/><polygon points="'+emPts([[c[0],c[1]-h],[b[0],b[1]-h],r2])+'" fill="#6f3a2e"/>'+car+'</g>';
}
const emLuxType=i=>(luxuries[i]&&luxuries[i][0]||'').split(' ')[0];
function emYacht(x,y,isNew){
 return '<g class="em-l em-yacht'+(isNew?' em-new':'')+'"><g class="em-bob"><path d="M'+emF(x-14)+' '+emF(y-3)+'h28l-6 6h-17z" fill="#f4f6fb"/><path d="M'+emF(x-6)+' '+emF(y-3)+'v-6h12l3 6z" fill="#cfd8e6"/><path d="M'+emF(x-3)+' '+emF(y-9)+'v-5" stroke="#cfd8e6"/></g>'
  +'<path d="M'+emF(x-17)+' '+emF(y+4)+'q17 4 34 0" class="em-wake"/></g>';
}
function emLux(gx,gy,i,isNew){
 const t=emLuxType(i),[x,y]=emP(gx+.5,gy+.5),G='#f2c45a',D='#b8862b',cls='em-l'+(isNew?' em-new':'');
 let g;
 if(['Montre','Œuvre','Collection'].includes(t))g='<path d="M'+(x-6)+' '+y+'l6 3 6-3-6-3z" fill="#5b5f6b"/><rect x="'+(x-3)+'" y="'+(y-10)+'" width="6" height="10" fill="#cfd3dc"/><path d="M'+x+' '+(y-21)+'l5 5-5 6-5-6z" fill="'+G+'"/><path d="M'+x+' '+(y-21)+'l5 5h-10z" fill="#fff3c4"/>';
 else if(['Jet','Hélicoptère'].includes(t))g='<path d="M'+(x-13)+' '+(y-16)+'l26 -5 2 2-26 7z" fill="#e7ebf3"/><path d="M'+(x-1)+' '+(y-18)+'l-6 -7h4l9 6z" fill="#b6bfcf"/><path d="M'+(x-1)+' '+(y-14)+'l-4 6h4l6-7z" fill="#b6bfcf"/><ellipse cx="'+x+'" cy="'+(y+2)+'" rx="10" ry="3" fill="#000" opacity=".25"/>';
 else if(['Villa','Château','Île'].includes(t))return '<g class="'+cls+'">'+emBox(gx,gy,.6,14,G)+'<path d="M'+x+' '+(y-34)+'v-7" stroke="'+D+'"/><path d="M'+x+' '+(y-41)+'l7 2-7 2z" fill="#c8102e"/></g>';
 else g='<path d="M'+(x-11)+' '+(y-2)+'q2-7 9-8h7q5 1 6 8z" fill="#d93b3b"/><path d="M'+(x-5)+' '+(y-9)+'l3-4h6l2 4z" fill="#2b2f3a"/><circle cx="'+(x-6)+'" cy="'+(y-1)+'" r="2.4" fill="#111"/><circle cx="'+(x+7)+'" cy="'+(y-1)+'" r="2.4" fill="#111"/>';
 return '<g class="'+cls+'">'+g+'</g>';
}
/* terrain à bâtir : contour en pointillé et piquet */
function emLot(gx,gy){
 const m=.14,a=emP(gx+m,gy+m),b=emP(gx+1-m,gy+m),c=emP(gx+1-m,gy+1-m),d=emP(gx+m,gy+1-m),t=emP(gx+.5,gy+.5);
 return '<g class="em-lot"><polygon points="'+emPts([a,b,c,d])+'"/><path d="M'+emF(t[0])+' '+emF(t[1])+'v-9" class="em-stake"/><path d="M'+emF(t[0])+' '+emF(t[1]-9)+'l6 2-6 2z" class="em-pen"/></g>';
}
/* moment de la journée selon l'heure réelle du joueur : nuit, aube/crépuscule, jour */
function emPhase(){const h=new Date().getHours();return h>=21||h<6?'night':h<8||h>=18?'dusk':'day';}
/* éléments déjà vus pendant la session : seuls les nouveaux poussent (rien n'est sauvegardé) */
const emSeen=new Set();let emSeenInit=false,emGrowAt=0;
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
 const phase=emPhase(),key=biz.map(b=>b.i+':'+b.l).join(',')+'|'+est.map(e=>e.i).join(',')+'|'+lux.join(',')+'|'+ctry.join(',')+'|'+FR.key+'|'+phase;
 if(key===emCacheKey&&!(emGrowAt&&Date.now()-emGrowAt>2500))return emCacheHTML;   /* après la pousse, on retire em-new */
 /* nouveaux éléments depuis le dernier dessin : ils « poussent » (plus de 3 d'un coup = chargement d'une partie, rien n'anime) */
 const ids=B.map(b=>'b'+b.i).concat(E.map(e=>'e'+e.i),L.map(i=>'l'+i)),fresh=emSeenInit?ids.filter(x=>!emSeen.has(x)):[];
 const grow=new Set(fresh.length<=3?fresh:[]);ids.forEach(x=>emSeen.add(x));emSeenInit=true;emGrowAt=grow.size?Date.now():0;
 const cells=emCells(N),LY=L.filter(i=>emLuxType(i)==='Yacht'),LC=L.filter(i=>emLuxType(i)!=='Yacht');
 const put=[];let k=0;
 B.forEach(b=>{const [x,y]=cells[k++],sec=companies[b.i].sector%8;put.push({x,y,sh:emShadow(x,y,.7,14+Math.min(b.l,25)*3.6),svg:emBuilding(x,y,b.l,EM_SECT[sec],b.i,sec,grow.has('b'+b.i))});});
 E.forEach((e,j)=>{const [x,y]=cells[k++];put.push({x,y,sh:emShadow(x,y,.56,16),svg:emHouse(x,y,e.i+j,e.i,grow.has('e'+e.i))});});
 LC.forEach(i=>{const [x,y]=cells[k++];put.push({x,y,svg:emLux(x,y,i,grow.has('l'+i))});});
 const nl=Math.min(cells.length-k,n?3:6),lots=cells.slice(k,k+nl).map(([x,y])=>emLot(x,y)).join('');
 cells.slice(k+nl).filter(([x,y])=>hash32(x,y,41)<.42).slice(0,14).forEach(([x,y],j)=>put.push({x,y,svg:emTree(x,y,j),tree:1}));
 const shadows=put.map(p=>p.sh||'').join('');
 put.sort((a,b)=>a.x+a.y-(b.x+b.y)||a.x-b.x);   /* peintre : de l'arrière vers l'avant */
 const g0=emP(0,0),g1=emP(N,0),g2=emP(N,N),g3=emP(0,N),w1=emP(N+1.15,0),w2=emP(N+1.15,N),G=ART3D.ground,T=9;
 const f0=emP(-1.7,0),f1=emP(-.25,0),f2=emP(-.25,N),f3=emP(-1.7,N);   /* parcelle voisine des amis (multijoueur) */
 const side=(p,q,col)=>'<polygon points="'+emPts([p,q,[q[0],q[1]+T],[p[0],p[1]+T]])+'" fill="'+col+'"/>';
 let grid='';for(let t=1;t<N;t++){const a=emP(t,0),b=emP(t,N),c=emP(0,t),d=emP(N,t);grid+='M'+a.join(' ')+'L'+b.join(' ')+'M'+c.join(' ')+'L'+d.join(' ');}
 const flags=F.map((c,j)=>{const [x,y]=emP(.35+j*((N-.7)/Math.max(F.length,1)),.16);return '<g class="em-f"><title>'+esc(place(c).name)+'</title><ellipse cx="'+emF(x)+'" cy="'+emF(y)+'" rx="2.6" ry="1.1" class="em-shf"/><path d="M'+emF(x)+' '+emF(y)+'v-26" class="em-pole"/>'+emFlag(c,+emF(x+.7),+emF(y-26))+'</g>';}).join('');
 const top=14+Math.min(25,B.reduce((m,b)=>Math.max(m,b.l),0))*3.6+(B.some(b=>b.l>=6)?16:0)+(B.length?0:10),hgt=Math.max(top,FR.top,F.length?44:20)+N*20+56;
 const wid=Math.max(N*40+60,hgt*2.4),vb=emF(-wid/2)+' '+emF(-Math.max(top,FR.top,F.length?44:20)-34)+' '+emF(wid)+' '+emF(hgt);
 const stars=Array.from({length:22},(_,j)=>'<circle cx="'+emF((hash32(j,1,5)-.5)*wid)+'" cy="'+emF(-Math.max(top,44)+hash32(j,2,5)*40)+'" r="'+(hash32(j,3,5)>.8?1.3:.8)+'"/>').join('');
 const svg='<svg class="em-svg" viewBox="'+vb+'" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">'
  +'<defs><linearGradient id="emGround" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+G.top+'"/><stop offset="1" stop-color="'+G.top2+'"/></linearGradient>'
  +'<linearGradient id="emWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+ART3D.water.top+'"/><stop offset="1" stop-color="'+ART3D.water.deep+'"/></linearGradient></defs>'
  +'<g class="em-stars">'+stars+'</g>'
  +'<ellipse cx="'+emF(((FR.n?f3:g3)[0]+w1[0])/2)+'" cy="'+emF(g2[1]+T+4)+'" rx="'+emF((w1[0]-(FR.n?f3:g3)[0])*.5)+'" ry="'+emF(N*3+6)+'" class="em-drop"/>'
  +side(g3,g2,G.left)+side(g2,w2,ART3D.water.deep)+side(w2,w1,emShade(ART3D.water.deep,.7))
  +(FR.n?side(f3,f2,G.left)+'<polygon points="'+emPts([f0,f1,f2,f3])+'" fill="url(#emGround)"/><path d="M'+emPts([f3,f0,f1]).replace(/ /g,'L')+'" class="em-edge"/>':'')
  +'<polygon points="'+emPts([g1,g2,w2,w1])+'" fill="url(#emWater)" class="em-water"/>'
  +'<polygon points="'+emPts([g0,g1,g2,g3])+'" fill="url(#emGround)"/><path d="'+grid+'" class="em-grid"/>'
  +'<path d="M'+emPts([g3,g0,g1]).replace(/ /g,'L')+'" class="em-edge"/>'+lots+shadows
  +LY.map((i,j)=>{const [x,y]=emP(N+.55,(j+.6)*N/Math.max(LY.length,1.4));return emYacht(x,y,grow.has('l'+i));}).join('')
  +FR.svg+flags+put.map(p=>p.svg).join('')+'</svg>';
 const more=(biz.length>B.length?' (+'+(biz.length-B.length)+')':'');
 const chip=(v,l)=>'<span class="em-chip"><b>'+v+'</b> '+l+'</span>';
 const pl=(v,a,b)=>v+' '+(v>1?b:a);
 emCacheHTML='<section class="em-scene em-'+phase+(n?'':' em-empty')+'" aria-label="Ton empire en image">'
  +'<button class="em-open" data-action="go" data-i="'+tabIndex('empire')+'" aria-label="Ouvrir la Vue Empire">'+svg+'</button>'
  +'<div class="em-over"><div class="em-chips">'+chip(biz.length,(biz.length>1?'sociétés':'société')+more)+chip(est.length,est.length>1?'biens':'bien')+chip(lux.length,'luxe')+chip(ctry.length,'pays')+(FR.n?chip(FR.n,FR.n>1?'amis':'ami'):'')+'</div>'
  +(n?'<small class="em-hint">Vue Empire →</small>':'<p class="em-msg">Ton empire commence ici : chaque société, bien ou objet de luxe viendra s’y installer.</p>')+'</div></section>';
 emCacheKey=key;
 return emCacheHTML;
}
