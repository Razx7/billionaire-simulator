/* Coentreprises, de bout en bout entre deux joueurs (deux navigateurs séparés) : le vrai code du serveur (server/worker.js) tourne dans le
   test avec un faux KV (aucun accès réseau). Vérifie : proposition reçue, acceptation (même apport), apports bloqués comptés dans la fortune,
   revenu quotidien des deux côtés (synergie, associé absent ÷ 2), renforcement vu par l'associé, départ (90 % pour qui part, 100 % pour l'autre),
   refus, annulation, expiration, assainissement + aller-retour de sauvegarde, x6Legacy neutre, trophée, carte du tableau de bord. */
const { chromium } = require('playwright');
const fs=require('fs'),path=require('path');
(async()=>{
 const url=(process.argv[2]||path.resolve(__dirname,'..','..','index.html'));
 const src=fs.readFileSync(path.resolve(__dirname,'..','..','server','worker.js'),'utf8').replace('export default','module.exports=');
 const mod={};new Function('module',src)(mod);const W=mod.exports,store={},env={ROOMS:{get:async k=>store[k]||null,put:async(k,v)=>{store[k]=v;}}};
 const b=await chromium.launch(),errs=[],R={};
 const mk=async(name,cash)=>{
  const c=await b.newContext({viewport:{width:1100,height:800}}),p=await c.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.route('https://billionaire-rooms.alebouteillier.workers.dev/**',async rt=>{
   const q=rt.request(),res=await W.fetch(new Request(q.url(),{method:q.method(),body:q.method()==='POST'?q.postData():undefined}),env);
   await rt.fulfill({status:res.status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},body:await res.text()});
  });
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');await p.waitForFunction(()=>idbSettled);
  await p.evaluate(([n,cash])=>{offlineRunning=true;s=fresh();s.seed=cash%991;s.cash=cash;session=true;s.paused=true;ensureV4();offlineRunning=false;s.notifications=true;s.t=DAY*50;
   window.__seen=[];const _n=notice;notice=(t,k)=>{window.__seen.push(t);};
   navigate(tabIndex('friends'));render(true);document.getElementById('mpName').value=n;document.getElementById('mpRoom').value='BS-JV1';actions.mpJoin();},[name,cash]);
  await p.waitForFunction(()=>mp.last>0);return p;
 };

 const A=await mk('Alice',5e8),B=await mk('Bob',2e8);
 for(const p of [A,B])await p.evaluate(()=>{window.confirm=()=>true;});
 const sync=async(p,post=true)=>{await p.evaluate(async post=>{await mpSync(post);jvTick();},post);};
 await sync(A);await sync(B);await sync(A);
 // 1. Alice propose « Atlas & Co », Énergie, 5 %
 const a1=await A.evaluate(()=>{navigate(tabIndex('jv'));render(true);
  document.getElementById('jvName').value='Atlas & Co';document.getElementById('jvSector').value='5';document.getElementById('jvCap').value='5';
  const w0=worth(),c0=s.cash;actions.jvPropose(jvView.findIndex(p=>p.name==='Bob'));const x=s.v4.jv.list[0];
  return {cap:x.cap,ok:x.mine&&x.st===0&&x.locked&&x.name==='Atlas Co'&&x.sector===5&&c0-s.cash===x.cap&&Math.abs(worth()-w0)<1e-3&&x.cap===Math.floor(w0*.05)};});
 R.propose=a1.ok;
 await sync(A);await sync(B,false);
 R.received=await B.evaluate(()=>{const x=s.v4.jv.list[0];navigate(tabIndex('dashboard'));render(true);
  return !!x&&!x.mine&&x.st===0&&x.name==='Atlas Co'&&x.sector===5&&__seen.some(t=>/te propose une coentreprise/.test(t))&&/Atlas/.test((document.querySelector('.du-card')||{}).textContent||'');});
 // 2. Bob accepte : même apport
 R.accept=await B.evaluate(cap=>{navigate(tabIndex('jv'));render(true);const w0=worth(),c0=s.cash;actions.jvAccept(0);const x=s.v4.jv.list[0];
  return x.st===1&&x.locked&&x.cap===cap&&c0-s.cash===cap&&Math.abs(worth()-w0)<1e-3;},a1.cap);
 await sync(B);await sync(A,false);
 R.started=await A.evaluate(cap=>{const x=s.v4.jv.list[0];return x.st===1&&x.ocap===cap&&__seen.some(t=>/rejoint ta coentreprise/.test(t));},a1.cap);
 // 3. revenu : apports égaux, associé actif → apport × 0,3 %
 const inc=await A.evaluate(()=>{const x=s.v4.jv.list[0],c=s.cash;jvDay();return {d:s.cash-c,exp:Math.round(x.cap*JV_RATE)};});
 const incB=await B.evaluate(()=>{const c=s.cash;jvDay();return s.cash-c;});
 R.income=inc.d===inc.exp&&inc.d>0&&incB===inc.exp;
 // 4. Bob renforce de 5 % : la synergie baisse des deux côtés
 await B.evaluate(()=>{render(true);actions.jvAdd(0,1);});await sync(B);await sync(A,false);
 R.add=await A.evaluate(()=>{const x=s.v4.jv.list[0];return x.ocap>x.cap&&jvSyn(x)<1&&jvSyn(x)>0;})&&await B.evaluate(()=>jvSyn(s.v4.jv.list[0])<1);
 R.synIncome=await A.evaluate(()=>{const x=s.v4.jv.list[0];return jvDaily(x)===Math.round(x.cap*JV_RATE*(.5+.5*jvSyn(x)));});
 // 5. associé absent depuis 24 h : revenu ÷ 2
 R.absent=await A.evaluate(()=>{const x=s.v4.jv.list[0],p=mp.players.find(q=>q.id===x.op),t=p.ts,full=jvDaily(x);p.ts=Date.now()-25*3600e3;const half=jvDaily(x);p.ts=t;return Math.abs(half-full/2)<=1;});
 // 6. Alice quitte : 90 % pour elle, 100 % pour Bob
 const cA=await A.evaluate(()=>s.cash),cB=await B.evaluate(()=>s.cash),capB=await B.evaluate(()=>s.v4.jv.list[0].cap);
 await A.evaluate(()=>{render(true);actions.jvLeave(0);});await sync(A);await sync(B,false);
 R.leave=await A.evaluate(([c,cap])=>s.cash-c===Math.floor(cap*.9)&&jvWorth()===0&&s.v4.jv.list[0].st===3,[cA,a1.cap])
  &&await B.evaluate(([c,cap])=>s.cash-c===cap&&jvWorth()===0&&s.v4.jv.list[0].st===3&&__seen.some(t=>/a quitté la coentreprise/.test(t)),[cB,capB]);
 // 7. refus et annulation
 await A.evaluate(()=>{render(true);actions.jvPropose(jvView.findIndex(p=>p.name==='Bob'));});const c7=await A.evaluate(()=>s.cash);
 await sync(A);await sync(B,false);await B.evaluate(()=>{render(true);actions.jvDecline(0);});await sync(B);await sync(A,false);
 R.decline=await A.evaluate(c=>{const x=s.v4.jv.list[s.v4.jv.list.length-1];return x.st===2&&!x.locked&&s.cash-c===x.cap;},c7);
 await A.evaluate(()=>{render(true);actions.jvPropose(jvView.findIndex(p=>p.name==='Bob'));});await sync(A);await sync(B,false);
 await A.evaluate(()=>{navigate(tabIndex('jv'));render(true);actions.jvCancel(0);});await sync(A);await sync(B,false);
 R.cancel=await A.evaluate(()=>jvWorth()===0)&&await B.evaluate(()=>{const x=s.v4.jv.list[s.v4.jv.list.length-1];return x.st===2&&!x.locked;});
 // 8. expiration (règle locale)
 R.expire=await A.evaluate(()=>{const c=s.cash;s.v4.jv.list.push({id:'e1',op:'zz',opName:'Z',mine:true,name:'E',sector:0,cap:5000,ocap:0,st:0,tc:Date.now()-25*3600e3,ta:0,ots:0,earned:0,locked:true});
  jvTick();const x=s.v4.jv.list.find(y=>y.id==='e1');return x.st===2&&!x.locked&&s.cash-c===5000;});
 // 9. trophée, assainissement, sauvegarde, x6Legacy
 R.trophy=await B.evaluate(async()=>{s.v4.jv.list.push({id:'t1',op:'zz',opName:'Z',mine:true,name:'T',sector:0,cap:100,ocap:100,st:1,tc:1,ta:1,ots:0,earned:150,locked:true});
  s.v4.trp.init=true;delete s.v4.trp.got.jv1;trophyCheck();const m=document.getElementById('moment');if(m){m.click();await new Promise(r=>setTimeout(r,400));}return s.v4.trp.got.jv1!==undefined;});
 R.save=await B.evaluate(()=>{const cp=validate(migrate(JSON.parse(JSON.stringify(s))));return cp.v4.jv.list.length===s.v4.jv.list.length&&cp.v4.jv.earned===s.v4.jv.earned;});
 R.clean=await B.evaluate(()=>{s.v4.jv={list:[{id:'bad id',op:'x'},{id:'ok1',op:'o',name:'<b>Atlas',sector:42,cap:-3,st:7,locked:'oui'},'x',null],earned:-1};ensureJv();
  const L=s.v4.jv.list;return L.length===1&&L[0].name==='bAtlas'&&L[0].sector===5&&L[0].cap===0&&L[0].st===3&&L[0].locked===false&&s.v4.jv.earned===0;});
 R.cleanArr=await B.evaluate(()=>{s.v4.jv='x';ensureJv();return Array.isArray(s.v4.jv.list)&&!s.v4.jv.list.length;});
 R.legacy=await B.evaluate(()=>{s.v4.jv.list.push({id:'l1',op:'o',name:'L',cap:500,ocap:500,st:1,locked:true,ta:1,tc:1});ensureJv();x6Legacy=true;const c=s.cash;jvDay();
  const ok=jvWorth()===0&&s.cash===c&&mpStats().jv.length===0&&jvCard()==='';let thrown=false;try{actions.jvPropose(0);}catch(e){thrown=true;}x6Legacy=false;return ok&&thrown;});
 // 10. serveur
 const st=JSON.parse(store['room:BS-JV1']);R.server=Object.values(st).some(p=>Array.isArray(p.jv)&&p.jv.length&&p.jv.every(j=>typeof j.name==='string'&&j.st>=0&&j.st<=2));
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
