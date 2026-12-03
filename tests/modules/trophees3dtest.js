/* Trophées 3D : règle de matériau (1 platine par catégorie, le dernier), rendu WebGL non vide, cache, mur (images + silhouettes),
   écran de déblocage avec le trophée en grand, repli SVG sans WebGL, aucune erreur de page. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const errs=[];
 const setup=`offlineRunning=true;s=fresh();s.seed=9;s.cash=2e6;session=true;s.paused=true;ensureV4();offlineRunning=false;ensureTrp();s.v4.trp.init=true;`;
 // 1) avec WebGL
 let p=await b.newPage({viewport:{width:1000,height:800}}); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]');
 const R=await p.evaluate(async(setup)=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));eval(setup);
  // règle de matériau
  const cats=Object.keys(TROPHEE_CATS),ord={bronze:0,argent:1,or:2,platine:3};
  R.rule=cats.every(k=>{const l=TROPHEES.filter(x=>x.cat===k),m=l.map(trpMat);
   return m.filter(x=>x==='platine').length===1&&m[m.length-1]==='platine'&&m.every((x,i)=>!i||ord[x]>=ord[m[i-1]]);});
  R.tiers=['f1','f2','f3','f4','f5','f6','f7'].map(id=>trpMat(TROPHEES.find(x=>x.id===id))).join()==='bronze,bronze,argent,argent,or,or,platine';
  const fake={id:'zz',cat:'carriere',name:'x',desc:'x',ok:()=>false};TROPHEES.push(fake);
  R.auto=trpMat(fake)==='platine'&&trpMat(TROPHEES.find(x=>x.id==='c2'))!=='platine';TROPHEES.pop();
  const variants=new Set(TROPHEES.map(x=>x.cat+':'+trpMat(x)));R.variants=variants.size<=40;
  // rendu non vide (pixels opaques) pour les 10 formes
  const opaque=async u=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);
   const d=x.getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)n++;return n/4096;};
  R.shapes=Object.keys(TRP_SHAPES).length===10&&cats.every(k=>TRP_SHAPES[k]);
  const cov=[];for(const k of cats){const u=trp3dGet(k,'or',true);cov.push(u&&/^data:image\//.test(u)?await opaque(u):0);}
  R.render=cov.every(c=>c>.08&&c<.9);
  R.shadows=!!(trp3dGL&&trp3dGL.fbOk); // carte d'ombres disponible
  {const t0=performance.now();trp3dRender('dynastie','platine');R.fast=performance.now()-t0<1500;}
  // cache : pas de second rendu
  let calls=0;const _r=trp3dRender;trp3dRender=function(){calls++;return _r.apply(this,arguments);};
  const u1=trp3dGet('fortune','or',true),u2=trp3dGet('fortune','or');R.cache=u1===u2&&calls===0;
  // mur : images à la demande, silhouettes pour les verrouillés, liseré platine
  s.v4.trp.got={f1:2,f7:3};navigate(tabIndex('achievements'));render(true);
  const t0=performance.now();while(trp3dQueue.length&&performance.now()-t0<30000)await wait(40);
  trp3dRender=_r;
  R.wall=document.querySelectorAll('.trp .trp-3d').length===TROPHEES.length&&!document.querySelector('[data-t3]');
  const pre=cats.filter(k=>variants.has(k+':or')).length,extra=cats.length-pre;
  R.lazy=calls===variants.size-pre; // seules les variantes affichées et pas encore en cache
  R.cacheSize=Object.keys(trp3dCache).length===variants.size+extra;
  const lk=document.querySelector('.trp:not(.on) .trp-3d');R.silhouette=!!lk&&/brightness\(0\)/.test(getComputedStyle(lk).filter);
  const pl=[...document.querySelectorAll('.trp.mt-platine')];R.plat=pl.length===cats.length&&getComputedStyle(pl[0],'::after').borderTopWidth==='1px';
  render(true);R.stable=document.querySelectorAll('.trp .trp-3d').length===TROPHEES.length;
  // écran de déblocage : trophée en grand
  s.v4.trp.got={};s.v4.trp.init=true;s.cash=2e4;s.t=DAY*5;trophyCheck();
  const m=document.getElementById('moment');R.moment=!!m&&!!m.querySelector('img.m-trp')&&/^data:image/.test(m.querySelector('img.m-trp').src);
  if(m){m.click();await wait(400);}
  return R;
 },setup);
 await p.close();
 // 2) sans WebGL : repli sur l'icône SVG
 p=await b.newPage({viewport:{width:1000,height:800}}); p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a);};});
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]');
 const F=await p.evaluate(async(setup)=>{
  eval(setup);s.v4.trp.got={f1:2};const R={};
  R.img=trophyImg(TROPHEES[0])===null&&trp3dOk===false;
  navigate(tabIndex('achievements'));render(true);await new Promise(r=>setTimeout(r,300));
  R.svg=document.querySelectorAll('.trp .trp-ico svg').length===TROPHEES.length&&!document.querySelector('.trp-3d')&&!document.querySelector('[data-t3]');
  s.v4.trp.got={};s.cash=2e4;s.t=DAY*5;trophyCheck();const m=document.getElementById('moment');R.moment=!!m&&!m.querySelector('img')&&!!m.querySelector('.m-ico');
  return R;
 },setup);
 const all={...R,...Object.fromEntries(Object.entries(F).map(([k,v])=>['noGL_'+k,v]))};
 console.log(JSON.stringify(all),errs);
 const ok=Object.values(all).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
