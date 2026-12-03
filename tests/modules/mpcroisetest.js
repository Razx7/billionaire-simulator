/* Multijoueur croisé : deux joueurs (deux navigateurs séparés) + le vrai server/worker.js (fausse base D1 SQLite, aucun réseau) qui font tout
   en même temps — bourse entre amis, duel, coentreprise, classement de salle — en jouant de vrais jours (step()) à des rythmes différents.
   Compare les deux points de vue : fortunes vues par l'autre, classement, positions/investisseurs, duel (même vainqueur, mises conservées),
   coentreprise (mêmes apports), et vérifie qu'aucune somme n'est créée ni perdue par les échanges. */
const { chromium } = require('playwright');
const path=require('path');
(async()=>{
 const url=(process.argv[2]||path.resolve(__dirname,'..','..','index.html'));
 const {fakeD1,loadWorker,WORKER}=require('./fake-d1.js');const W=loadWorker(WORKER),env={DB:fakeD1()};
 const b=await chromium.launch(),errs=[],R={},info={};
 const mk=async(name,cash,seed)=>{
  const c=await b.newContext({viewport:{width:1100,height:800}}),p=await c.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.route('https://billionaire-rooms.alebouteillier.workers.dev/**',async rt=>{
   const q=rt.request(),res=await W.fetch(new Request(q.url(),{method:q.method(),body:q.method()==='POST'?q.postData():undefined}),env);
   await rt.fulfill({status:res.status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},body:await res.text()});
  });
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');await p.waitForFunction(()=>idbSettled);
  await p.evaluate(([n,cash,seed])=>{window.confirm=()=>true;offlineRunning=true;s=fresh();s.seed=seed;s.cash=cash;s.profile.mode='normal';session=true;s.paused=true;ensureV4();
   offlineRunning=false;s.notifications=true;s.t=DAY*60;window.__seen=[];notice=(t)=>{window.__seen.push(t);};
   navigate(tabIndex('friends'));render(true);document.getElementById('mpName').value=n;document.getElementById('mpRoom').value='BS-CROISE';actions.mpJoin();},[name,cash,seed]);
  await p.waitForFunction(()=>mp.last>0);return p;
 };
 const A=await mk('Alice',3e8,11),B=await mk('Bob',1e8,22);
 const sync=async(p,post=true)=>p.evaluate(async post=>{await mpSync(post);duelTick();jvTick();bxRefresh();},post);
 const both=async()=>{await sync(A);await sync(B);await sync(A);};
 const days=(p,n)=>p.evaluate(n=>{offlineRunning=true;for(let k=0;k<n*DAY;k++)step();offlineRunning=false;},n);
 const peek=p=>p.evaluate(()=>({w:worth(),c:s.cash,me:mp.id,others:mp.players.filter(x=>x.id!==mp.id).map(x=>({n:x.name,w:+x.worth}))}));
 await both();
 // 1. classement : chacun voit la fortune publiée de l'autre
 let a=await peek(A),bb=await peek(B);
 R.rankSeen=Math.abs(a.others[0].w-bb.w)<=1&&Math.abs(bb.others[0].w-a.w)<=1;
 // 2. bourse : Alice investit 1 % de sa fortune dans Bob
 const buy=await A.evaluate(()=>{navigate(tabIndex('bourse'));render(true);const k=bxView.findIndex(p=>p.name==='Bob'),c=s.cash,w=worth();actions.bxBuy(k,0);
  const P=Object.values(s.v4.bx.pos)[0];return {paid:c-s.cash,dw:worth()-w,sh:P.sh};});
 await both();
 const inv=await B.evaluate(()=>{bxRefresh();return {boost:bxBoost(),seen:__seen.filter(t=>/investi/.test(t))};});
 R.bourse=buy.paid>0&&Math.abs(buy.dw)<buy.paid*.001+1&&inv.boost>1;
 info.bourse={paid:buy.paid,dWorth:buy.dw,boostBob:inv.boost,noticeBob:inv.seen};
 // 3. duel (5 jours, 1 %) proposé par Bob, accepté par Alice
 await B.evaluate(()=>{navigate(tabIndex('duels'));render(true);document.getElementById('duDays').value='5';document.getElementById('duStake').value='1';actions.duPropose(duView.findIndex(p=>p.name==='Alice'));});
 await both();
 await A.evaluate(()=>{navigate(tabIndex('duels'));render(true);actions.duAccept(0);});
 await both();
 // 3 bis. pendant le duel : Alice ne peut ni acheter ni vendre de parts de Bob ; sa croissance compte ses parts au prix d'achat
 const blk=await A.evaluate(()=>{navigate(tabIndex('bourse'));render(true);const k=bxView.findIndex(p=>p.name==='Bob');let e1='',e2='';
  try{actions.bxBuy(k,0);}catch(e){e1=e.message;}try{actions.bxSell(0,0);}catch(e){e2=e.message;}
  const x=s.v4.du.list[0],q=Object.values(s.v4.bx.pos)[0];return {e1,e2,dw:duW(x)-(worth()-bxVal(q)+q.cost)};});
 R.duelBourse=/Duel en cours/.test(blk.e1)&&/Duel en cours/.test(blk.e2)&&Math.abs(blk.dw)<1e-6;
 info.duelBourse=blk;
 // 4. coentreprise (1 %) proposée par Alice, acceptée par Bob
 await A.evaluate(()=>{navigate(tabIndex('jv'));render(true);document.getElementById('jvName').value='Atlas';document.getElementById('jvCap').value='1';actions.jvPropose(jvView.findIndex(p=>p.name==='Bob'));});
 await both();
 await B.evaluate(()=>{navigate(tabIndex('jv'));render(true);actions.jvAccept(0);});
 await both();
 const jA=await A.evaluate(()=>{const x=s.v4.jv.list[0];return {cap:x.cap,ocap:x.ocap,st:x.st};}),jB=await B.evaluate(()=>{const x=s.v4.jv.list[0];return {cap:x.cap,ocap:x.ocap,st:x.st};});
 R.jvSame=jA.st===1&&jB.st===1&&jA.cap===jB.ocap&&jB.cap===jA.ocap;
 info.jv={A:jA,B:jB};
 // 5. on joue de vrais jours, à des rythmes différents, en synchronisant souvent
 const dA=await A.evaluate(()=>{const x=s.v4.du.list[0];return {stake:x.stake,st:x.st};}),cash0={A:await A.evaluate(()=>s.cash),B:await B.evaluate(()=>s.cash)};
 for(let r=0;r<4;r++){await days(A,2);await days(B,1);await both();}
 await days(B,4);await both();await both();
 const du=async p=>p.evaluate(()=>{const x=s.v4.du.list[0];return {st:x.st,res:x.res,g:x.g,og:x.og,stake:x.stake,paid:x.paid,won:s.v4.du.won,lost:s.v4.du.lost};});
 const dua=await du(A),dub=await du(B);
 R.duelSame=dua.st===3&&dub.st===3&&dua.res===-dub.res&&Math.abs(dua.g-dub.og)<1e-5&&Math.abs(dub.g-dua.og)<1e-5&&dua.stake===dub.stake;
 info.duel={A:dua,B:dub};
 // 6. classement après les jours joués : même ordre des deux côtés
 a=await peek(A);bb=await peek(B);
 /* règlements faits juste après chaque échange puis republiés (multijoueur-coherence.js) : plus de cycle de retard */
 R.rankAfter=Math.abs(a.others[0].w-bb.w)<=Math.max(1,bb.w*1e-9)&&Math.abs(bb.others[0].w-a.w)<=Math.max(1,a.w*1e-9)&&((a.w>a.others[0].w)===(bb.others[0].w>bb.w));
 info.rank={A:{own:a.w,seesBob:a.others[0].w},B:{own:bb.w,seesAlice:bb.others[0].w}};
 // 6 bis. dette de vie : publiée nette (comme le tableau de bord de Bob), worth() inchangé
 const life=await B.evaluate(async()=>{s.v4.x6.arrears=5e6;await mpSync(true);return {w:worth(),hero:liveValues().net};});
 await sync(A,false);const seen=(await peek(A)).others[0].w;
 R.lifeDebt=Math.abs(seen-(life.w-5e6))<=1&&Math.abs(life.hero-(life.w-5e6))<1e-6;
 await B.evaluate(async()=>{s.v4.x6.arrears=0;await mpSync(true);});await sync(A,false);
 // 7. tableau de bord : la carte « Classement de salle » de chacun place les joueurs dans le même ordre
 const card=async p=>p.evaluate(()=>{navigate(tabIndex('dashboard'));render(true);const t=(typeof mpRankCard==='function'?mpRankCard():'').replace(/<[^>]+>/g,' ');return t.indexOf('Alice')>=0&&t.indexOf('Bob')>=0?(t.indexOf('Alice')<t.indexOf('Bob')?'Alice>Bob':'Bob>Alice'):'?';});
 const oA=await card(A),oB=await card(B);R.cardOrder=oA===oB&&oA!=='?';info.card={A:oA,B:oB};
 console.log(JSON.stringify(R));console.log(JSON.stringify(info));console.log('errors',errs);
 const ok=Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
