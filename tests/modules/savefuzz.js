/* Sauvegardes abîmées : une partie riche (sociétés, biens, luxe, téléphone, centrales, synergies…) est sauvegardée, puis abîmée
   au hasard (graine fixe) — champ supprimé, null, texte, négatif, énorme, tableau ou objet à la place, booléen — 1 à 3 fois par essai.
   Chemin de chargement réel : validate(decodeSave(texte)) puis ensureV4(). Pour chaque essai :
   - refus propre (« Sauvegarde invalide… ») : accepté pour le noyau, mais **anomalie** si seul s.v4 (modules) a été abîmé
     (un module ne doit jamais faire perdre la partie) ;
   - sinon : ensureV4() ne lève rien, worth() et s.cash finis, toutes les pages se dessinent, 2 jours de jeu passent,
     et la partie assainie se sauvegarde puis se recharge (validate(decodeSave(encodeSave(s)))) sans refus.
   Usage : node tests/modules/savefuzz.js [essais=600] [graine=1] */
const { chromium } = require('playwright');
const A=process.argv.slice(2).filter(a=>!/\.html$/.test(a));
const path=require('path');
const N=+A[0]||600,SEED=+A[1]||1;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..','..','index.html'));await p.waitForSelector('html[data-ready]');
 const R=await p.evaluate(({N,SEED})=>{
  /* partie riche */
  offlineRunning=true;s=fresh();s.seed=4242;s.profile.mode='normal';s.cash=5e10;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*30;
  const tryA=(n,...a)=>{try{actions[n](...a);}catch(e){}};
  navigate(tabIndex('business'));render(true);for(let i=0;i<12;i++)tryA('firm',i*7%companies.length);navigate(tabIndex('estate'));render(true);for(let i=0;i<6;i++)tryA('property',i,0);for(let i=0;i<6;i++)if(s.estates[i]){s.estates[i].lease=true;}for(let i=0;i<5;i++)tryA('luxury',i);
  for(let k=0;k<3;k++)tryA('nrgBuy',k);tryA('phsBuy',2);tryA('phsBuy',3);
  for(let i=0;i<DAY*4;i++)step();ensureV4();
  const base=JSON.parse(JSON.stringify(s));
  /* chemins de l'arbre */
  const paths=[];const walk=(o,pre,d)=>{if(d>7||o===null||typeof o!=='object')return;for(const k of Object.keys(o).slice(0,60)){const pth=pre.concat(k);paths.push(pth);walk(o[k],pth,d+1);}};walk(base,[],0);
  let a=SEED>>>0;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const BAD=[undefined,null,'x','',-1,-1e9,1e308,0,1.5,[],{},true,[1,'a',null],{a:1}];
  const v4paths=paths.filter(q=>q[0]==='v4'),core=paths.filter(q=>q[0]!=='v4');
  const out={trials:0,rejectCore:0,rejectV4:[],fails:{}};
  const byPath={};const fail=(k,msg,where)=>{if(!where.includes(' ; ')){const pk=where.replace(/=.*/,'');if(!byPath[pk])byPath[pk]=where+' → '+k+' : '+String(msg).split('\n')[0].slice(0,90);}const key=k+' | '+String(msg).split('\n')[0].slice(0,140);(out.fails[key]=out.fails[key]||{n:0,where:[]}).n++;if(out.fails[key].where.length<4)out.fails[key].where.push(where);};
  const tabsAll=tabs.map(t=>t[0]);
  for(let t=0;t<N;t++){
   const d=JSON.parse(JSON.stringify(base)),hits=[];const onlyV4=r()<.7;
   const m=r()<.75?1:1+Math.floor(r()*3);
   for(let j=0;j<m;j++){const pool=onlyV4?v4paths:(r()<.5?core:paths);const q=pool[Math.floor(r()*pool.length)];
    let o=d;for(let i=0;i<q.length-1;i++){o=o&&o[q[i]];}if(!o||typeof o!=='object')continue;
    const v=BAD[Math.floor(r()*BAD.length)];if(v===undefined)delete o[q[q.length-1]];else o[q[q.length-1]]=JSON.parse(JSON.stringify(v));
    hits.push(q.join('.').replace(/\.\d+(?=\.|$)/g,'.#')+'='+JSON.stringify(v));}
   const where=hits.join(' ; ');out.trials++;
   let st;
   try{st=validate(decodeSave(JSON.stringify(d)));}catch(e){
    if(!/Sauvegarde/.test(e.message)){fail('exception au chargement (validate)',e.stack||e.message,where);continue;}
    if(hits.every(h=>h.startsWith('v4.')))out.rejectV4.length<30&&out.rejectV4.push(where);else out.rejectCore++;continue;}
   const old=s;s=st;
   try{ensureV4();}catch(e){fail('exception dans ensureV4 (la partie ne se charge plus)',e.stack||e.message,where);s=old;continue;}
   try{const w=worth();if(!Number.isFinite(w)||!Number.isFinite(s.cash))fail('fortune non finie','worth='+w+' cash='+s.cash,where);}catch(e){fail('exception dans worth()',e.stack||e.message,where);}
   for(const id of tabsAll){try{const h=pages[id]();if(typeof h==='string'&&/\bNaN\b|\bundefined\b|\[object /.test(h.replace(/<[^>]*>/g,' ')))fail('texte absurde sur la page '+id,(h.replace(/<[^>]*>/g,' ').match(/.{0,30}(\bNaN\b|\bundefined\b|\[object ).{0,30}/)||[''])[0],where);}catch(e){fail('exception sur la page '+id,e.stack||e.message,where);}}
   try{offlineRunning=true;for(let i=0;i<DAY*2;i++)step();offlineRunning=false;}catch(e){offlineRunning=false;fail('exception pendant le jeu (step)',e.stack||e.message,where);}
   try{validate(decodeSave(encodeSave(JSON.parse(JSON.stringify(s)))));}catch(e){fail('partie assainie refusée au rechargement',e.message,where);}
   s=old;
  }
  out.byPath=byPath;return out;
 },{N,SEED});
 await b.close();
 const F=Object.entries(R.fails);
 console.log(R.trials+' essais · refus du noyau : '+R.rejectCore+' · refus pour un module seul : '+R.rejectV4.length+' · anomalies distinctes : '+F.length);
 for(const w of R.rejectV4.slice(0,12))console.log('- [partie refusée pour un module abîmé] '+w);
 for(const [k,v] of F)console.log('- ['+v.n+'×] '+k.slice(0,300)+'\n    ex. '+v.where.slice(0,2).join(' || ').slice(0,300));
 const BP=Object.values(R.byPath).sort();console.log('Champs fautifs (essais à une seule altération) : '+BP.length);for(const x of BP)console.log('  · '+x.slice(0,260));
 if(errs.length)console.log('erreurs JS :',errs.slice(0,5));
 const ok=!F.length&&!R.rejectV4.length&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
