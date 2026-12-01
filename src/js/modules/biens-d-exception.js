/* === V6.2 : BIENS D'EXCEPTION ===
   Huit catégories immobilières au-dessus de l'Île privée (types 31 à 38). Ajouter des catégories change le nombre d'emplacements par catégorie
   (31 → 39) : migrate() est enveloppée pour convertir les anciennes sauvegardes (emplacements des biens et collatéraux des crédits). */
const X7_OLD_TYPES=31;
const _migrateX7=migrate;
migrate=function(data){
 data=_migrateX7(data);
 try{
  const T=estateCatalog.length;
  if(data&&Array.isArray(data.estates)&&data.estates.length===X7_OLD_TYPES*4&&T!==X7_OLD_TYPES){
   const remap=j=>(j%X7_OLD_TYPES)+T*Math.floor(j/X7_OLD_TYPES), est=Array(T*4).fill(null);
   data.estates.forEach((p,j)=>{if(p)est[remap(j)]=p;});
   data.estates=est;
   if(Array.isArray(data.debt))data.debt.forEach(d=>{if(d&&Number.isInteger(d.collateral)&&d.collateral>=0&&d.collateral<X7_OLD_TYPES*4)d.collateral=remap(d.collateral);});
  }
 }catch(e){}
 return data;
};
/* Illustrations vectorielles intégrées (aucune image externe) */
(function(){
 const R=(x,y,w,h,f,x2='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+x2+'/>';
 const P=(pts,f)=>'<polygon points="'+pts+'" fill="'+f+'"/>';
 const E=(cx,cy,rx,ry,f)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const wins=(x,y,w,h,step,col,seed)=>{let o='';for(let i=0;i<w;i+=step)for(let j=0;j<h;j+=step+3)if(((i*7+j*13+seed)%5)>1)o+=R(x+i,y+j,3,4,col);return o;};
 const svg=(sky,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky[0]+'"/><stop offset="1" stop-color="'+sky[1]+'"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/>'+body+'</svg>';
 const tree=(x,y,s,c)=>P((x)+','+(y-s*2)+' '+(x-s)+','+y+' '+(x+s)+','+y,c);
 const art=[];
 /* 31 Château historique */
 {let b='<path d="M0 200Q100 165 200 192T400 178V260H0Z" fill="#2f5d3a"/>'+R(0,224,400,36,'#2b6f8f')+R(110,112,180,92,'#cbbd9f')+R(92,86,38,118,'#d6c8aa')+R(270,86,38,118,'#d6c8aa')+R(168,66,64,138,'#d9cbad');
  for(let i=0;i<7;i++)b+=R(112+i*26,104,14,8,'#cbbd9f');
  b+=P('86,86 111,52 136,86','#a63d40')+P('264,86 289,52 314,86','#a63d40')+P('162,66 200,22 238,66','#a63d40')+R(199,10,2,14,'#4a3b2a')+P('201,10 218,15 201,20','#e9c47d');
  b+='<path d="M180 204V170a20 20 0 0 1 40 0V204Z" fill="#4a3426"/>'+R(100,110,10,16,'#3b3a46')+R(290,110,10,16,'#3b3a46')+R(190,100,20,24,'#3b3a46')+R(190,140,20,22,'#3b3a46')+tree(40,205,18,'#1f4a2c')+tree(360,205,22,'#1f4a2c');
  art.push(svg(['#27395f','#f2b880'],b));}
 /* 32 Stade et complexe sportif */
 {let b=R(0,196,400,64,'#2d4a35')+E(200,158,160,66,'#7e8aa0')+E(200,152,132,50,'#a7b2c6')+E(200,152,108,38,'#2e8b4f');
  for(let i=0;i<9;i++)b+=R(110+i*20,128,10,48,'#3a9d5d');
  b+='<ellipse cx="200" cy="152" rx="108" ry="38" fill="none" stroke="#e8f3e8" stroke-width="2"/>'+R(199,118,2,68,'#e8f3e8');
  for(const x of [48,352]){b+=R(x-2,70,4,110,'#5d6575')+R(x-16,58,32,14,'#2b3140');for(let k=0;k<4;k++)b+='<circle cx="'+(x-12+k*8)+'" cy="65" r="3" fill="#ffe9a8"/>';}
  b+=R(160,196,80,6,'#6b7385');
  art.push(svg(['#162040','#ff9d6c'],b));}
 /* 33 Station de ski */
 {let b=P('0,200 90,70 170,200','#e9eef5')+P('90,70 120,110 70,110','#ffffff')+P('120,200 250,40 380,200','#d6dfeb')+P('250,40 290,100 215,100','#ffffff')+P('260,200 340,100 420,200','#c3cede')+R(0,196,400,64,'#f3f7fb');
  b+='<path d="M20 90L360 175" stroke="#3b3f4a" stroke-width="2"/>'+R(176,128,16,14,'#c4203d')+R(184,120,0.01,8,'#3b3f4a');
  for(const [x,w] of [[40,40],[96,34],[300,44]])b+=R(x,206,w,26,'#7a4e2d')+P((x-4)+',206 '+(x+w/2)+',186 '+(x+w+4)+',206','#f3f7fb')+R(x+6,214,8,10,'#ffd27a');
  b+=tree(165,226,12,'#1f5b3a')+tree(190,230,14,'#1f5b3a')+tree(250,228,13,'#1f5b3a')+tree(272,232,12,'#1f5b3a');
  art.push(svg(['#3e6ea8','#dfeaf6'],b));}
 /* 34 Quartier d'affaires */
 {let b=R(0,222,400,38,'#232b3d');
  const hs=[120,170,90,200,140,110,185,100,150,128,175,95];
  hs.forEach((h,i)=>{const x=6+i*32,w=26;b+=R(x,222-h,w,h,i%3?'#33415f':'#2a3652')+wins(x+3,222-h+6,w-6,h-10,6,'#ffd88a',i*3);});
  b+=R(0,222,400,3,'#e9c47d');
  art.push(svg(['#1b2440','#f08c5a'],b));}
 /* 35 Aéroport régional */
 {let b=R(0,170,400,90,'#6f8c58')+P('150,170 250,170 400,260 0,260','#4a4f5c')+P('200,176 204,176 214,258 190,258','#d8d8d8');
  for(let i=0;i<5;i++)b+=R(198+i*2,186+i*14,4,8,'#f0f0f0');
  b+=R(20,138,120,32,'#c9ccd6')+R(20,132,120,6,'#e9c47d')+R(300,100,16,70,'#d9d9e0')+R(292,86,32,18,'#3b6a9a')+R(290,82,36,5,'#c4203d');
  b+=P('60,70 150,64 160,70 150,76','#ffffff')+P('96,70 120,40 126,42 112,70','#e8e8ee')+P('96,70 120,100 126,98 112,70','#e8e8ee')+P('60,70 50,56 56,56 70,70','#e8e8ee');
  art.push(svg(['#6aa7e0','#f4e4c1'],b));}
 /* 36 Archipel privé */
 {let b=R(0,150,400,110,'#2a8fb8');
  for(let i=0;i<14;i++)b+='<path d="M'+(10+i*29)+' '+(176+(i%3)*22)+'q8 -6 16 0" stroke="#bfe6f3" stroke-width="2" fill="none"/>';
  for(const [x,y,rx] of [[110,170,70],[290,190,56],[210,222,40]]){b+=E(x,y,rx,16,'#f0dca8')+E(x,y-6,rx*.78,10,'#3f8f4e');}
  b+=R(94,138,26,18,'#ffffff')+P('90,138 107,126 124,138','#c4203d');
  for(const [x,y] of [[78,160],[140,160],[276,180],[310,182]]){b+=R(x,y-22,3,22,'#6b4a2a')+E(x,y-26,12,5,'#2f7d3f');}
  b+=P('330,210 360,210 350,222 335,222','#ffffff')+R(344,196,2,14,'#4a4a55')+P('346,196 358,208 346,208','#fdfdfd');
  art.push(svg(['#4aa3df','#fbe3b8'],b));}
 /* 37 Ville nouvelle */
 {let b=R(0,214,400,46,'#3b7a4a')+R(0,222,400,10,'#4a4f5c')+R(0,226,400,2,'#e9c47d');
  const hs=[70,100,60,130,88,150,76,110,64,120,92,70,104,58];
  hs.forEach((h,i)=>{const x=4+i*28,w=22;b+=R(x,214-h,w,h,i%2?'#cfd8e6':'#b7c3d6')+R(x,214-h,w,5,'#4fae6a')+wins(x+3,214-h+9,w-6,h-14,6,'#6a85a8',i*5);});
  for(let i=0;i<10;i++)b+=tree(14+i*40,238,9,'#245a33');
  art.push(svg(['#2c4e7a','#f6c38a'],b));}
 /* 38 Mégatour écologique */
 {let b=R(0,226,400,34,'#2f6b3f')+E(80,70,48,14,'#ffffff')+E(320,52,54,13,'#ffffff')+E(300,96,34,10,'#ffffff');
  b+=P('160,226 175,36 225,36 240,226','#cfd8e6')+R(196,10,8,28,'#aab6c8')+R(199,2,2,10,'#aab6c8');
  for(let k=0;k<9;k++){const y=50+k*19,w=46+k*5;b+=R(200-w/2,y,w,6,'#3f9f5a')+R(200-w/2+4,y-4,w-8,4,'#2d7d44');}
  b+=wins(176,44,48,170,7,'#ffe9a8',2);
  for(let i=0;i<12;i++)b+=tree(20+i*34,236,10,'#1f5b33');
  art.push(svg(['#25507c','#cfe8f7'],b));}
 art.forEach((s,i)=>{estatePhotos[31+i]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);});
})();

