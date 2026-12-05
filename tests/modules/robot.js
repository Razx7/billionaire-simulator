/* Robot joueur : visite toutes les pages et clique au hasard (graine fixe) sur les boutons, champs et le téléphone, en faisant avancer le temps,
   dans les 5 modes, sur ordinateur et sur téléphone, à 3 niveaux de fortune. Relève :
   - les erreurs JavaScript (pageerror, console.error) ;
   - les exceptions techniques levées par une action ou un rendu (TypeError, ReferenceError, RangeError…, pas les refus en français) ;
   - les messages rouges au texte technique ;
   - les valeurs absurdes : s.cash / worth() non finis, « NaN », « undefined », « Infinity », « [object » dans le texte affiché.
   Ne clique pas sur ce qui change de partie (newGame, gotoSlot, import…) pour rester dans le scénario choisi.
   Usage : node tests/modules/robot.js [actions par partie=120] [graine=1] [fichier de rapport]
   Le tirage du robot utilise son propre générateur (mulberry32) : rien ne touche rng() du jeu. */
const { chromium } = require('playwright');
const A=process.argv.slice(2).filter(a=>!/\.html$/.test(a));
const path=require('path'),fs=require('fs');
const N=+A[0]||120,SEED=+A[1]||1,OUT=A[2]||'';
const url='file://'+path.resolve(__dirname,'..','..','index.html');
(async()=>{
 const b=await chromium.launch();
 const bugs=new Map();let total=0;
 const add=(kind,msg,ctx)=>{const k=kind+'|'+String(msg).slice(0,160);if(!bugs.has(k))bugs.set(k,{kind,msg:String(msg).slice(0,600),n:0,ctx});bugs.get(k).n++;};
 const MODES=['relax','normal','expert','hardcore','sandbox'],LEVELS=[[0,'départ'],[5e6,'milieu'],[5e10,'riche']];
 const VIEWS=[[1280,800,'ordinateur'],[390,844,'téléphone']];
 let run=0;
 for(const [w,h,vn] of VIEWS)for(const mode of MODES)for(const [cash,ln] of LEVELS){
  run++;
  const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500});const p=await cx.newPage();
  let trail=[];const ctx=()=>({mode,niveau:ln,vue:vn,tab:null,trail:trail.slice(-6)});
  p.on('pageerror',e=>add('erreur JS',e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' '),ctx()));
  p.on('console',m=>{if(m.type()==='error'&&!/favicon|net::ERR/.test(m.text()))add('console.error',m.text(),ctx());});
  p.on('dialog',d=>d.accept().catch(()=>{}));
  await p.goto(url);await p.waitForSelector('html[data-ready]');
  await p.evaluate(({mode,cash,seed})=>{
   window.__bugs=[];
   const tech=/is not|undefined|Cannot|NaN|null|Maximum call stack|Unexpected|Invalid|of undefined|toFixed|\[object/;
   const mark=(kind,e)=>window.__bugs.push([kind,(e&&e.stack?String(e.stack).split('\n').slice(0,3).join(' | '):String(e&&e.message||e))]);
   for(const k of Object.keys(actions)){const f=actions[k];if(typeof f!=='function')continue;
    actions[k]=function(){try{return f.apply(this,arguments);}catch(e){if(e&&e.constructor!==Error)mark('exception dans l’action '+k,e);throw e;}};}
   const _n=notice;notice=function(m,t){if(t==='bad'&&tech.test(String(m)))mark('message rouge technique',String(m));return _n.apply(this,arguments);};
   const _r=render;render=function(){try{return _r.apply(this,arguments);}catch(e){mark('exception au rendu',e);throw e;}};
   offlineRunning=true;s=fresh();s.seed=seed;s.profile.mode=mode;s.cash=cash||500;session=true;s.paused=true;ensureV4();offlineRunning=false;
   if(cash>=5e6){s.t=DAY*40;}
   navigate(tabIndex('dashboard'));render(true);
   /* générateur du robot */
   let a=seed>>>0;window.__r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  },{mode,cash,seed:SEED*7919+run});
  for(let it=0;it<N;it++){
   let res;
   try{res=await p.evaluate(()=>{
    const SKIP=new Set(['newGame','gotoSlot','deleteSlot','import','reset','resetGame','wipe']);const r=window.__r,pick=a=>a[Math.floor(r()*a.length)],x=r();
    const vis=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&getComputedStyle(e).visibility!=='hidden';};
    let did='';
    if(x<.18){const t=pick(tabs);navigate(tabIndex(t[0]));did='page '+t[0];}
    else if(x<.70){
     const bs=[...document.querySelectorAll('button[data-action]:not(:disabled)')].filter(e=>vis(e)&&!SKIP.has(e.dataset.action));
     if(bs.length){const e=pick(bs);did='clic '+e.dataset.action+'('+(e.dataset.i||'')+','+(e.dataset.j||'')+') « '+(e.textContent||'').trim().slice(0,30)+' »';e.click();}
    }else if(x<.80){
     const ins=[...document.querySelectorAll('#view input:not([type=hidden]),#view select,#lbcPhone input')].filter(vis);
     if(ins.length){const e=pick(ins);
      if(e.tagName==='SELECT'&&e.options.length){e.selectedIndex=Math.floor(r()*e.options.length);}
      else if(e.type==='checkbox'||e.type==='radio')e.checked=!e.checked;
      else if(e.type==='range')e.value=String(Math.floor(r()*101));
      else e.value=pick(['0','1','-5','12','99999999999','abc','','3.7','1e308',String(Math.floor(r()*1e6))]);
      did='saisie '+(e.id||e.name||e.tagName)+' = '+e.value;
      e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
    }else if(x<.86){byId('lbcFab')&&byId('lbcFab').click();did='téléphone';}
    else{const k=1+Math.floor(r()*r()*DAY*6);for(let i=0;i<k;i++)step();render(true);did='temps +'+k+' s';}
    /* contrôles */
    const out=[];
    if(!Number.isFinite(s.cash))out.push(['valeur absurde','s.cash = '+s.cash]);
    let w=NaN;try{w=worth();}catch(e){out.push(['exception dans worth()',String(e&&e.stack||e).split('\n').slice(0,2).join(' | ')]);}
    if(!Number.isFinite(w))out.push(['valeur absurde','worth() = '+w]);
    const txt=(byId('view')?byId('view').innerText:'')+' '+(byId('lbcPhone')&&!byId('lbcPhone').hidden?byId('lbcPhone').innerText:'')+' '+(document.querySelector('.bar')?document.querySelector('.bar').innerText:'');
    const m=txt.match(/.{0,40}(\bNaN\b|\bundefined\b|\bInfinity\b|\[object [A-Za-z]+\]|\bnull\b).{0,40}/);
    if(m)out.push(['texte absurde affiché','« '+m[0].replace(/\s+/g,' ')+' »']);
    const bg=window.__bugs.splice(0);
    return {did,tab,out:out.concat(bg)};
   });}catch(e){add('robot bloqué',e.message.split('\n')[0],ctx());break;}
   total++;trail.push(res.did);
   for(const [k,m] of res.out)add(k,m,{...ctx(),tab:res.tab});
  }
  await cx.close();
  process.stderr.write('.');
 }
 await b.close();
 const list=[...bugs.values()].sort((a,b)=>b.n-a.n);
 const rep={actions:total,parties:run,bugs:list};
 if(OUT)fs.writeFileSync(OUT,JSON.stringify(rep,null,1));
 console.log('\n'+total+' actions, '+run+' parties, '+list.length+' anomalies distinctes');
 for(const x of list)console.log('- ['+x.kind+'] ×'+x.n+' '+x.msg.slice(0,260)+'\n    '+x.ctx.mode+'/'+x.ctx.niveau+'/'+x.ctx.vue+' page '+x.ctx.tab+' · '+x.ctx.trail.join(' → ').slice(0,300));
 console.log(list.length?'ECHEC':'OK');process.exit(list.length?1:0);
})();
