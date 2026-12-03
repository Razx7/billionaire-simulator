/* Duels de croissance, de bout en bout entre deux joueurs (deux navigateurs séparés) : le vrai code du serveur (server/worker.js) tourne
   dans le test avec un faux KV et répond aux requêtes des deux pages (aucun accès réseau).
   Vérifie : défi reçu, acceptation, mises bloquées comptées dans la fortune, mesure en jours de jeu, règlement identique des deux côtés
   (gagnant +2 mises, perdant −1), refus (mise rendue), annulation, expiration, forfait, égalité, assainissement + aller-retour de sauvegarde,
   x6Legacy neutre, trophée « Duelliste », carte du tableau de bord, page sans erreur. */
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
   navigate(tabIndex('friends'));render(true);document.getElementById('mpName').value=n;document.getElementById('mpRoom').value='BS-DUEL1';actions.mpJoin();},[name,cash]);
  await p.waitForFunction(()=>mp.last>0);return p;
 };
 const A=await mk('Alice',5e8),B=await mk('Bob',2e8);
 const sync=async(p,post=true)=>{await p.evaluate(async post=>{await mpSync(post);duelTick();},post);};
 await sync(A);await sync(B);await sync(A);
 // 1. Alice défie Bob : 5 % de sa fortune, 5 jours de jeu
 const a1=await A.evaluate(()=>{navigate(tabIndex('duels'));render(true);
  document.getElementById('duDays').value='5';document.getElementById('duStake').value='5';
  const w0=worth(),c0=s.cash,k=duView.findIndex(p=>p.name==='Bob');actions.duPropose(k);const x=s.v4.du.list[0];
  return {stake:x.stake,ok:x.mine&&x.st===0&&x.escrow&&c0-s.cash===x.stake&&Math.abs(worth()-w0)<1e-3&&x.stake===Math.floor(w0*.05),w0};});
 R.propose=a1.ok;
 await sync(A);await sync(B,false);
 const b1=await B.evaluate(()=>{const x=s.v4.du.list[0];navigate(tabIndex('dashboard'));render(true);
  return {inc:!!x&&!x.mine&&x.st===0&&x.days===5,notice:__seen.some(t=>/Alice te défie/.test(t)),card:/Alice.*te défie/.test((document.querySelector('.du-card')||{}).textContent||'')};});
 R.received=b1.inc&&b1.notice&&b1.card&&b1.inc;
 // 2. Bob accepte
 const b2=await B.evaluate(()=>{navigate(tabIndex('duels'));render(true);const w0=worth(),c0=s.cash;actions.duAccept(0);const x=s.v4.du.list[0];
  return x.st===1&&x.escrow&&c0-s.cash===x.stake&&Math.abs(worth()-w0)<1e-3&&x.s0===s.t&&x.w0>0;});
 R.accept=b2;
 await sync(B);await sync(A,false);
 R.started=await A.evaluate(()=>{const x=s.v4.du.list[0];return x.st===1&&x.s0===s.t&&x.w0>0&&__seen.some(t=>/Bob accepte/.test(t));});
 // 3. pendant le duel : progression partagée
 await B.evaluate(()=>{s.t+=2*DAY;s.cash+=1e8;});await sync(B);await sync(A,false);
 R.progress=await A.evaluate(()=>{const x=s.v4.du.list[0];render(true);return x.odd===2&&x.ocg>1.2&&document.querySelectorAll('.du-run .du-side').length===2;});
 // 4. fin : Alice +10 %, Bob (déjà +50 %) → Bob gagne
 await A.evaluate(()=>{s.cash+=worth()*.1;for(let k=0;k<5;k++){s.t+=DAY;duelDay();}});
 await B.evaluate(()=>{for(let k=0;k<3;k++){s.t+=DAY;duelDay();}});
 R.measured=await A.evaluate(()=>s.v4.du.list[0].g>1.09&&s.v4.du.list[0].g<1.11)&&await B.evaluate(()=>s.v4.du.list[0].g>1.4);
 const cA=await A.evaluate(()=>s.cash),cB=await B.evaluate(()=>s.cash);
 await sync(A);await sync(B);await sync(A);
 const ra=await A.evaluate(c=>{const x=s.v4.du.list[0];return {res:x.res,paid:x.paid,d:s.cash-c,lost:s.v4.du.lost,esc:duelWorth()};},cA);
 const rb=await B.evaluate(c=>{const x=s.v4.du.list[0];return {res:x.res,d:s.cash-c,won:s.v4.du.won,net:s.v4.du.net,stake:x.stake,msg:__seen.some(t=>/Tu remportes le duel contre Alice/.test(t))};},cB);
 R.settle=ra.res===-1&&ra.d===0&&ra.lost===1&&ra.esc===0&&rb.res===1&&rb.d===2*rb.stake&&rb.won===1&&rb.net===rb.stake&&rb.msg&&rb.stake===a1.stake;
 await B.evaluate(()=>{navigate(tabIndex('duels'));render(true);});R.history=await B.evaluate(()=>/Gagné/.test(document.getElementById('view').textContent));
 // 5. refus : mise rendue
 await A.evaluate(()=>{navigate(tabIndex('duels'));render(true);actions.duPropose(duView.findIndex(p=>p.name==='Bob'));});
 const c5=await A.evaluate(()=>s.cash);
 await sync(A);await sync(B,false);await B.evaluate(()=>{render(true);actions.duDecline(0);});await sync(B);await sync(A,false);
 R.decline=await A.evaluate(c=>{const x=s.v4.du.list[s.v4.du.list.length-1];return x.st===2&&x.paid&&s.cash-c===x.stake&&duelWorth()===0;},c5);
 // 6. annulation par l'auteur avant acceptation, vue par l'adversaire
 await A.evaluate(()=>{render(true);actions.duPropose(duView.findIndex(p=>p.name==='Bob'));});await sync(A);await sync(B,false);
 await A.evaluate(()=>{navigate(tabIndex('duels'));render(true);actions.duCancel(0);});await sync(A);await sync(B,false);
 R.cancel=await A.evaluate(()=>duelWorth()===0)&&await B.evaluate(()=>{const x=s.v4.du.list[s.v4.du.list.length-1];return x.st===2&&!x.escrow;});
 // 7. règles locales : expiration, forfait, égalité (sur des duels fabriqués)
 R.rules=await A.evaluate(()=>{
  const base={op:'zz9',by:'zz9',opName:'Z',mine:true,stake:1000,days:5,tc:Date.now(),ta:0,st:0,s0:-1,w0:0,w1:0,g:0,fin:0,og:0,odd:0,ocg:0,res:0,escrow:true,paid:false};
  const L=s.v4.du.list,c=s.cash;
  L.push({...base,id:'e1',tc:Date.now()-25*3600e3});                                                    /* expiré → rendu */
  L.push({...base,id:'f1',st:1,ta:Date.now()-4*864e5,s0:0,w0:1,g:1.2,fin:Date.now()-3.5*864e5});      /* fini à temps, adversaire non → gagné */
  L.push({...base,id:'f2',st:1,ta:Date.now()-4*864e5,s0:0,w0:1,og:1.1});                               /* pas fini, adversaire oui → perdu */
  L.push({...base,id:'t1',st:1,ta:Date.now(),s0:0,w0:1,g:1.25,fin:Date.now(),og:1.25});                /* égalité → rendu */
  L.push({...base,id:'n1',st:1,ta:Date.now()-4*864e5,s0:0,w0:1});                                      /* personne → rendu */
  duelTick();const r=id=>L.find(x=>x.id===id).res;
  return r('e1')===2&&r('f1')===1&&r('f2')===-1&&r('t1')===2&&r('n1')===2&&s.cash-c===1000+2000+0+1000+1000&&duelWorth()===0;
 });
 // 8. trophée, assainissement, sauvegarde, x6Legacy
 R.trophy=await B.evaluate(async()=>{s.v4.du.won=3;s.v4.trp.init=true;delete s.v4.trp.got.du1;trophyCheck();const m=document.getElementById('moment');if(m){m.click();await new Promise(r=>setTimeout(r,400));}return s.v4.trp.got.du1!==undefined;});
 R.save=await B.evaluate(()=>{const cp=validate(migrate(JSON.parse(JSON.stringify(s))));return cp.v4.du.list.length===s.v4.du.list.length&&cp.v4.du.won===3;});
 R.clean=await B.evaluate(()=>{s.v4.du={list:[{id:'bad id',op:'x'},{id:'ok1',op:'o',stake:-5,days:7,st:9,res:5,escrow:'oui',opName:'<i>Léa'},'x',null],won:-2,net:'z'};ensureDu();
  const L=s.v4.du.list;return L.length===1&&L[0].stake===0&&L[0].days===5&&L[0].st===3&&L[0].res===2&&L[0].escrow===false&&L[0].opName==='iLéa'&&s.v4.du.won===0&&s.v4.du.net===0;});
 R.cleanArr=await B.evaluate(()=>{s.v4.du=[1];ensureDu();return Array.isArray(s.v4.du.list)&&s.v4.du.list.length===0;});
 R.legacy=await B.evaluate(()=>{s.v4.du.list.push({id:'l1',op:'o',stake:500,escrow:true,paid:false,st:1,days:5,s0:0,w0:1});ensureDu();x6Legacy=true;
  const ok=duelWorth()===0&&mpStats().duel.length===0&&duelCard()==='';let thrown=false;try{actions.duPropose(0);}catch(e){thrown=true;}x6Legacy=false;return ok&&thrown;});
 // 9. serveur : champ duel assaini
 const st=JSON.parse(store['room:BS-DUEL1']);const anyDuel=Object.values(st).find(p=>p.duel&&p.duel.length);
 R.server=!!anyDuel&&anyDuel.duel.every(d=>typeof d.id==='string'&&d.st>=0&&d.st<=2&&d.days>=1);
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
