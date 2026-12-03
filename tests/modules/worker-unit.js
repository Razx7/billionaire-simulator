/* Serveur des salles (server/worker.js) sans réseau : faux KV, assainissement des champs, salle pleine, identifiant manquant.
   Lancé avant chaque déploiement (.github/workflows/deploy-worker.yml) ; aucune dépendance. */
const fs=require('fs'),path=require('path');
(async()=>{
 const src=fs.readFileSync(path.resolve(__dirname,'..','..','server','worker.js'),'utf8').replace('export default','module.exports=');
 const mod={};new Function('module',src)(mod);const W=mod.exports;
 const store={},env={ROOMS:{get:async k=>store[k]||null,put:async(k,v)=>{store[k]=v;}}};
 const req=async(body,room='BS-UNIT1',method='POST')=>{const r=await W.fetch(new Request('https://x/room/'+room,method==='POST'?{method,body:JSON.stringify(body)}:{method}),env);return {st:r.status,j:await r.json()};};
 const R={};
 let r=await req({id:'z1',name:'Zoé<b>',worth:5e6,dyn:3.7,theme:9,trp:'x',thd:-2});const z=r.j.players.find(x=>x.id==='z1');
 R.clamp=z.dyn===3&&z.theme===5&&z.trp===0&&z.thd===0&&z.name==='Zoéb'&&z.worth===5e6;
 r=await req({id:'y2',name:'Yan',worth:1});const y=r.j.players.find(x=>x.id==='y2');
 R.defaults=y.dyn===0&&y.theme===-1&&y.trp===0&&y.thd===0&&r.j.players.length===2;
 r=await req({id:'v3',name:'Val',worth:2,inv:[{id:'z1',pct:.03},{id:'',pct:.5},{id:'y2',pct:9},'x',{id:'a<b>',pct:-1}]});const v=r.j.players.find(x=>x.id==='v3');
 R.inv=v.inv.length===3&&v.inv[0].pct===.03&&v.inv[1].id==='y2'&&v.inv[1].pct===.1&&v.inv[2].id==='ab'&&v.inv[2].pct===0;
 r=await req({id:'v3',name:'Val',inv:'nope'});R.invBad=Array.isArray(r.j.players.find(x=>x.id==='v3').inv)&&r.j.players.find(x=>x.id==='v3').inv.length===0;
 r=await req({id:'v3',name:'Val',duel:[{id:'d1',op:'z1',by:'v3',stake:5e6,days:99,tc:1,ta:2,st:7,g:-1,dd:3,cg:1.2},{op:'x'},'x',{id:'d<2>',op:'y',st:1}]});const dv=r.j.players.find(x=>x.id==='v3').duel;
 R.duel=dv.length===2&&dv[0].days===60&&dv[0].st===2&&dv[0].g===0&&dv[0].cg===1.2&&dv[1].id==='d2'&&dv[1].st===1&&dv[1].days===15;
 r=await req({id:'v3',name:'Val',jv:[{id:'j1',op:'z1',by:'v3',name:'Atlas<&>',sector:9,cap:-5,st:1,tc:1,ta:2},{op:'x'}]});const jv=r.j.players.find(x=>x.id==='v3').jv;
 R.jv=jv.length===1&&jv[0].name==='Atlas'&&jv[0].sector===5&&jv[0].cap===0&&jv[0].st===1;
 R.get=(await req(null,'BS-UNIT1','GET')).j.players.length===3;
 R.noId=(await req({name:'x'})).st===400;
 for(let i=0;i<9;i++)await req({id:'p'+i,name:'P'});R.full=(await req({id:'trop',name:'T'})).st===409;
 R.badRoom=(await req(null,'x','GET')).st===404;
 console.log(JSON.stringify(R));const ok=Object.values(R).every(Boolean);console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
