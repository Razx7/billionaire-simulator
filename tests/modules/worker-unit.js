/* Serveur des salles (server/worker.js, stockage D1) sans réseau, sur une fausse base D1 (SQLite intégré à Node ≥ 22.13).
   Vérifie : mêmes réponses JSON que l'ancien serveur KV (tests/modules/fixtures/worker-kv.js) pour une même suite de requêtes,
   assainissement des champs, envois simultanés sans écrasement, limite de 12 joueurs (aussi en simultané), expiration à 14 jours,
   recopie unique d'une salle de l'ancien KV (KV jamais modifié), erreurs (identifiant manquant, JSON invalide, mauvaise adresse), CORS.
   Lancé avant chaque déploiement (.github/workflows/deploy-worker.yml). */
const path=require('path');
const {fakeD1,fakeKV,loadWorker,WORKER}=require('./fake-d1.js');
(async()=>{
 const R={};
 const mkReq=(W,env)=>async(body,room='BS-UNIT1',method='POST',raw)=>{
  const r=await W.fetch(new Request('https://x/room/'+room,method==='POST'?{method,body:raw!==undefined?raw:JSON.stringify(body)}:{method}),env);
  return {st:r.status,j:await r.json(),h:r.headers};};
 const W=loadWorker(WORKER),env={DB:fakeD1()},req=mkReq(W,env);
 // 1. mêmes réponses que l'ancien serveur KV (horodatages exceptés)
 const Wold=loadWorker(path.resolve(__dirname,'fixtures','worker-kv.js')),envOld={ROOMS:fakeKV()},reqOld=mkReq(Wold,envOld);
 const W2=loadWorker(WORKER),env2={DB:fakeD1()},req2=mkReq(W2,env2);
 const seq=[[{id:'a1',name:'Léa',logo:'1a2b3',worth:2.4e9,aiName:'Orion',aiQ:7.5,aiRev:1e6,year:3.2,dyn:3,theme:1,trp:21,thd:1,inv:[{id:'b2',pct:.03}],
   duel:[{id:'d1',op:'b2',by:'a1',stake:5e6,days:15,tc:1,ta:2,st:1,g:0,dd:3,cg:1.1}],jv:[{id:'j1',op:'b2',by:'a1',name:'Atlas',sector:5,cap:1e6,st:1,tc:1,ta:2}]}],
  [{id:'b2',name:'Karim'}],[{id:'a1',name:'Léa',worth:2.5e9}],[null,'BS-UNIT1','GET'],[{id:'c3',name:'X<y>',worth:'z',dyn:99,inv:'n',duel:[{op:'x'}],jv:7}]];
 const strip=o=>JSON.stringify(o,(k,v)=>k==='ts'?0:v);let same=true;
 for(const [b,room,m] of seq){const a=await req2(b,room,m),o=await reqOld(b,room,m);if(a.st!==o.st||strip(a.j)!==strip(o.j)){same=false;console.log('DIFF',strip(a.j),strip(o.j));}}
 R.sameAsKv=same;
 // 2. assainissement
 let r=await req({id:'z1',name:'Zoé<b>',worth:5e6,dyn:3.7,theme:9,trp:'x',thd:-2});const z=r.j.players.find(x=>x.id==='z1');
 R.clamp=z.dyn===3&&z.theme===5&&z.trp===0&&z.thd===0&&z.name==='Zoéb'&&z.worth===5e6&&typeof z.ts==='number';
 r=await req({id:'y2',name:'Yan',worth:1});const y=r.j.players.find(x=>x.id==='y2');
 R.defaults=y.dyn===0&&y.theme===-1&&y.trp===0&&y.thd===0&&r.j.players.length===2&&r.j.players[0].id==='z1';
 r=await req({id:'v3',name:'Val',worth:2,inv:[{id:'z1',pct:.03},{id:'',pct:.5},{id:'y2',pct:9},'x',{id:'a<b>',pct:-1}]});const v=r.j.players.find(x=>x.id==='v3');
 R.inv=v.inv.length===3&&v.inv[0].pct===.03&&v.inv[1].id==='y2'&&v.inv[1].pct===.1&&v.inv[2].id==='ab'&&v.inv[2].pct===0;
 r=await req({id:'v3',name:'Val',duel:[{id:'d1',op:'z1',by:'v3',stake:5e6,days:99,tc:1,ta:2,st:7,g:-1,dd:3,cg:1.2},{op:'x'},'x',{id:'d<2>',op:'y',st:1}]});const dv=r.j.players.find(x=>x.id==='v3').duel;
 R.duel=dv.length===2&&dv[0].days===60&&dv[0].st===2&&dv[0].g===0&&dv[0].cg===1.2&&dv[1].id==='d2'&&dv[1].st===1&&dv[1].days===15;
 r=await req({id:'v3',name:'Val',jv:[{id:'j1',op:'z1',by:'v3',name:'Atlas<&>',sector:9,cap:-5,st:1,tc:1,ta:2},{op:'x'}]});const jv=r.j.players.find(x=>x.id==='v3').jv;
 R.jv=jv.length===1&&jv[0].name==='Atlas'&&jv[0].sector===5&&jv[0].cap===0&&jv[0].st===1;
 r=await req({id:'v3',name:'Val',inv:'nope'});R.invBad=r.j.players.find(x=>x.id==='v3').inv.length===0&&r.j.players.length===3;
 R.get=(await req(null,'BS-UNIT1','GET')).j.players.length===3;
 // 3. erreurs et CORS
 R.noId=(await req({name:'x'})).st===400&&(await req({name:'x'})).j.error==='Identifiant manquant.';
 R.badJson=(await req(null,'BS-UNIT1','POST','{oops')).st===400;
 R.badRoom=(await req(null,'x','GET')).st===404;
 R.cors=(await req(null,'BS-UNIT1','GET')).h.get('Access-Control-Allow-Origin')==='*'&&(await W.fetch(new Request('https://x/room/BS-UNIT1',{method:'OPTIONS'}),env)).status===200;
 R.caseRoom=(await req(null,'bs-unit1','GET')).j.players.length===3;
 // 4. envois simultanés : personne n'est écrasé
 const sim=await Promise.all(['p1','p2','p3','p4','p5'].map((id,k)=>req({id,name:'S'+k,worth:k+1},'BS-SIM1')));
 const after=(await req(null,'BS-SIM1','GET')).j.players;
 R.concurrent=sim.every(x=>x.st===200)&&after.length===5&&['p1','p2','p3','p4','p5'].every(id=>after.some(p=>p.id===id));
 await Promise.all([req({id:'p1',name:'S0',worth:100},'BS-SIM1'),req({id:'p2',name:'S1',worth:200},'BS-SIM1')]);
 const a2=(await req(null,'BS-SIM1','GET')).j.players;R.concurrentUpdate=a2.find(p=>p.id==='p1').worth===100&&a2.find(p=>p.id==='p2').worth===200&&a2.length===5;
 // 5. limite de 12 joueurs, y compris en simultané ; un joueur déjà présent peut toujours envoyer
 const burst=await Promise.all(Array.from({length:20},(_,k)=>req({id:'q'+k,name:'Q'+k},'BS-FULL1')));
 const inRoom=(await req(null,'BS-FULL1','GET')).j.players;
 R.limit=inRoom.length===12&&burst.filter(x=>x.st===200).length===12&&burst.filter(x=>x.st===409&&x.j.error==='Salle pleine (12 joueurs).').length===8;
 R.memberStillPosts=(await req({id:inRoom[0].id,name:'Encore là',worth:9},'BS-FULL1')).st===200;
 // 6. expiration à 14 jours : le joueur disparaît et libère une place
 env.DB.raw.prepare("UPDATE players SET ts = ?1 WHERE room = 'BS-FULL1' AND id = ?2").run(Date.now()-14*864e5-1000,inRoom[1].id);
 const g=(await req(null,'BS-FULL1','GET')).j.players;
 R.expire=g.length===11&&!g.some(p=>p.id===inRoom[1].id)&&(await req({id:'new1',name:'Nouveau'},'BS-FULL1')).st===200;
 env.DB.raw.prepare("UPDATE players SET ts = ?1 WHERE room = 'BS-FULL1' AND id = ?2").run(Date.now()-13*864e5,inRoom[2].id);
 R.notExpired=(await req(null,'BS-FULL1','GET')).j.players.some(p=>p.id===inRoom[2].id);
 // 7. recopie d'une salle de l'ancien KV (une seule fois, KV intact)
 const kv=fakeKV(),now=Date.now();
 kv.store['room:BS-OLD1']=JSON.stringify({o1:{name:'Ancien',logo:'',worth:7e6,aiName:'',aiQ:0,aiRev:0,year:1,ts:now-3600e3},o2:{name:'Parti',worth:1,ts:now-20*864e5}});
 const kvBefore=JSON.stringify(kv.store);
 const W3=loadWorker(WORKER),env3={DB:fakeD1(),ROOMS:kv},req3=mkReq(W3,env3);
 let k1=(await req3(null,'BS-OLD1','GET')).j.players;
 R.kvImport=k1.length===1&&k1[0].id==='o1'&&k1[0].name==='Ancien'&&k1[0].worth===7e6&&k1[0].ts===now-3600e3&&k1[0].dyn===0;
 await req3({id:'n1',name:'Neuf'},'BS-OLD1');env3.DB.raw.prepare("DELETE FROM players WHERE room='BS-OLD1' AND id='o1'").run();
 const W4=loadWorker(WORKER);k1=(await mkReq(W4,env3)(null,'BS-OLD1','GET')).j.players;   /* nouvelle instance : pas de seconde recopie */
 R.kvOnce=k1.length===1&&k1[0].id==='n1'&&JSON.stringify(kv.store)===kvBefore;
 R.noKvBinding=(await req(null,'BS-NOKV','GET')).j.players.length===0;
 // 8. base indisponible : réponse JSON propre
 const Wb=loadWorker(WORKER),bad={DB:{prepare:()=>{throw Error('x');},batch:async()=>{throw Error('x');}}};
 const rb=await Wb.fetch(new Request('https://x/room/BS-UNIT1'),bad);R.dbDown=rb.status===503&&typeof (await rb.json()).error==='string';
 console.log(JSON.stringify(R));const ok=Object.values(R).every(Boolean);console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
