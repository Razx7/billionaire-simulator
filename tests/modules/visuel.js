/* Contrôle visuel automatique : toutes les pages × tous les thèmes × 3 tailles d'écran (ordinateur 1280×800, tablette 768×1024,
   téléphone 390×844), sur une partie riche (sociétés, biens, luxe, centrales). Relève :
   - débordement horizontal : la page défile de côté (élément qui dépasse à droite, hors conteneur défilant ou masqué) ;
   - texte illisible : contraste texte / fond < 3:1 (fond uni retrouvé en remontant les parents ; ignoré sur image ou dégradé),
     ou texte transparent ;
   - boutons qui se chevauchent (deux boutons visibles dont les rectangles se recouvrent de plus de 30 % du plus petit).
   Usage : node tests/modules/visuel.js [thèmes séparés par des virgules] [tailles : d,t,m] */
const { chromium } = require('playwright');
const A=process.argv.slice(2).filter(a=>!/\.html$/.test(a));
const path=require('path');
const ONLY=(A[0]||'').split(',').filter(Boolean),SIZES=(A[1]||'d,t,m').split(',');
const VIEWS={d:[1280,800,'ordinateur'],t:[768,1024,'tablette'],m:[390,844,'téléphone']};
(async()=>{
 const b=await chromium.launch();const found=new Map();let pagesSeen=0;
 for(const sz of SIZES){const [w,h,vn]=VIEWS[sz];
  const cx=await b.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500});const p=await cx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(__dirname,'..','..','index.html'));await p.waitForSelector('html[data-ready]');
  const themes=await p.evaluate(()=>{
   offlineRunning=true;s=fresh();s.seed=777;s.profile.mode='sandbox';s.cash=5e10;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*40;
   const tryA=(n,...a)=>{try{actions[n](...a);}catch(e){}};
   navigate(tabIndex('business'));render(true);for(let i=0;i<14;i++)tryA('firm',i*5%companies.length);
   navigate(tabIndex('estate'));render(true);for(let i=0;i<5;i++)tryA('property',i,0);for(let i=0;i<5;i++)tryA('luxury',i);
   for(let k=0;k<3;k++)tryA('nrgBuy',k);offlineRunning=true;for(let i=0;i<DAY*3;i++)step();offlineRunning=false;
   s.notifications=false;document.querySelectorAll('#moment,#title').forEach(e=>e.remove());
   return VALID_THEMES.slice();
  });
  for(const th of themes){if(ONLY.length&&!ONLY.includes(th))continue;
   const tabIds=await p.evaluate(th=>{s.theme=th;render(true);return tabs.map(t=>t[0]);},th);
   await p.waitForTimeout(1500);
   for(const id of tabIds){
    pagesSeen++;
    const R=await p.evaluate(id=>{
     navigate(tabIndex(id));render(true);document.querySelectorAll('#moment').forEach(e=>e.remove());
     const out=[],W=innerWidth;
     const sel=e=>{let r=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'');const q=e.parentElement;return (q&&q!==document.body?(q.tagName.toLowerCase()+(q.classList.length?'.'+q.classList[0]:''))+' > ':'')+r;};
     const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0.05;};
     /* 1. débordement horizontal */
     if(document.documentElement.scrollWidth>W+1){
      const clipped=e=>{for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(/(auto|scroll|hidden|clip)/.test(c.overflowX))return true;}return false;};
      const offs=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>W+1&&getComputedStyle(e).position!=='fixed'&&!clipped(e);});
      const top=offs.filter(e=>!offs.includes(e.parentElement)).slice(0,3);
      out.push(['débordement horizontal',top.map(e=>sel(e)+' (droite '+Math.round(e.getBoundingClientRect().right)+' px)').join(' ; ')||'scrollWidth '+document.documentElement.scrollWidth]);
     }
     /* 2. contraste */
     const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return [v[0],v[1],v[2],v.length>3?v[3]:1];};
     const lum=([r,g,b])=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;};return .2126*f(r)+.7152*f(g)+.0722*f(b);};
     const bgOf=e=>{let acc=null;for(let q=e;q;q=q.parentElement){const c=getComputedStyle(q);if(c.backgroundImage&&c.backgroundImage!=="none"&&q!==document.body&&q!==document.documentElement)return null;if(/blur/.test(c.backdropFilter||''))return null;const v=parse(c.backgroundColor);
       if(v&&v[3]>0){if(!acc)acc=v.slice();else{const a=acc[3];acc=[acc[0]*a+v[0]*(1-a),acc[1]*a+v[1]*(1-a),acc[2]*a+v[2]*(1-a),a+v[3]*(1-a)];}if(acc[3]>=.98)return acc;}}
      return acc&&acc[3]>.5?acc:null;};
     const roots=[byId('view'),document.querySelector('aside'),document.querySelector('.bar')].filter(Boolean);
     let nc=0;
     for(const root of roots)for(const e of root.querySelectorAll('*')){
      if(nc>=4)break;
      if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1))continue;
      if(e.closest('svg,canvas,[aria-hidden="true"]'))continue;
      if(!vis(e))continue;
      const c=getComputedStyle(e);if(c.webkitBackgroundClip==='text'||c.backgroundClip==='text')continue;
      const fg=parse(c.color);if(!fg)continue;
      if(fg[3]<.15){out.push(['texte invisible',sel(e)+' « '+e.textContent.trim().slice(0,30)+' » couleur '+c.color]);nc++;continue;}
      const bg=bgOf(e);if(!bg)continue;
      const f=[fg[0]*fg[3]+bg[0]*(1-fg[3]),fg[1]*fg[3]+bg[1]*(1-fg[3]),fg[2]*fg[3]+bg[2]*(1-fg[3])];
      const L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
      if(ratio<3){out.push(['contraste faible',sel(e)+' « '+e.textContent.trim().slice(0,30)+' » '+ratio.toFixed(2)+':1 ('+c.color+' sur rgb('+bg.slice(0,3).map(Math.round).join(',')+'))']);nc++;}
     }
     /* 3. boutons qui se chevauchent */
     /* rectangle réellement visible : rogné par les parents qui masquent ou font défiler leur contenu */
     const shown=e=>{let r=e.getBoundingClientRect(),L=r.left,T=r.top,R=r.right,B=r.bottom;
      for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(/(auto|scroll|hidden|clip)/.test(c.overflowX+c.overflowY)){const k=q.getBoundingClientRect();L=Math.max(L,k.left);T=Math.max(T,k.top);R=Math.min(R,k.right);B=Math.min(B,k.bottom);}}
      return R-L>1&&B-T>1?{left:L,top:T,right:R,bottom:B,width:R-L,height:B-T}:null;};
     const bs=[...document.querySelectorAll('#view button, #view .btn, #view a.jump')].filter(vis).map(e=>[e,shown(e)]).filter(x=>x[1]);
     let no=0;
     for(let i=0;i<bs.length&&no<2;i++)for(let j=i+1;j<bs.length&&no<2;j++){const [e1,a]=bs[i],[e2,c]=bs[j];if(e1.contains(e2)||e2.contains(e1))continue;
      const ix=Math.min(a.right,c.right)-Math.max(a.left,c.left),iy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);
      if(ix>0&&iy>0&&ix*iy>.3*Math.min(a.width*a.height,c.width*c.height)){out.push(['boutons qui se chevauchent',sel(e1)+' « '+e1.textContent.trim().slice(0,20)+' » / '+sel(e2)+' « '+e2.textContent.trim().slice(0,20)+' »']);no++;}}
     return out;
    },id);
    for(const [k,m] of R){const key=k+'|'+m.replace(/\d+(\.\d+)?/g,'#').replace(/« [^»]*»/g,'«…»');
     if(!found.has(key))found.set(key,{k,m,where:[]});const f=found.get(key);if(f.where.length<6)f.where.push(vn+'/'+th+'/'+id);else f.more=(f.more||0)+1;}
   }
  }
  if(errs.length)found.set('js|'+errs[0],{k:'erreur JS',m:errs[0],where:[vn]});
  await cx.close();process.stderr.write(vn+' ');
 }
 await b.close();
 const L=[...found.values()];
 console.log('\n'+pagesSeen+' pages contrôlées · '+L.length+' problèmes distincts');
 for(const f of L)console.log('- ['+f.k+'] '+f.m.slice(0,240)+'\n    '+f.where.join(', ')+(f.more?' (+'+f.more+')':''));
 console.log(L.length?'ECHEC':'OK');process.exit(L.length?1:0);
})();
