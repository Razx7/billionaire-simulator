/* Multijoueur dans l'empire : champs partagés (dyn, theme, trp, thd), lecture tolérante (anciens clients → « — »), tours des amis dans la scène
   (nombre, ordre des hauteurs, cache), carte « Classement de salle » (place, écart), encarts de dépassement (première observation silencieuse,
   une fois par ami / 10 min, coupés si notifications désactivées), trophée « Premier de la salle », colonnes de la page Amis, assainissement
   côté serveur (Worker avec une fausse base D1), aucune erreur de page. Aucun accès réseau : fetch est neutralisé. */
const { chromium } = require('playwright');
const fs=require('fs'),path=require('path');
(async()=>{
 const url=(process.argv[2]||path.resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:850}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.fetch=()=>Promise.reject(new Error('hors ligne (test)'));});
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},wait=ms=>new Promise(r=>setTimeout(r,ms));
  offlineRunning=true;s=fresh();s.seed=91;s.cash=4e8;session=true;s.paused=true;ensureV4();offlineRunning=false;s.notifications=true;
  s.prestige=2;s.t=DAY*30;
  // 1. champs envoyés
  const st=mpStats();R.stats=st.dyn===2&&st.theme===dynThemeIdx()&&st.trp===Object.keys(s.v4.trp.got).length&&typeof st.thd==='number'&&typeof st.worth==='number';
  // 2. lecture tolérante
  R.txtOld=mpDynTxt({name:'Ancien'})==='—'&&mpTrpTxt({name:'Ancien'})==='—';
  R.txtNew=mpDynTxt({dyn:3,theme:1})==='Rang 3 · '+DYN_THEMES[1][0]&&mpDynTxt({dyn:1,theme:-1})==='Rang 1'&&mpTrpTxt({trp:21})==='21 / '+TROPHEES.length
   &&mpDynTxt({dyn:0,theme:-1})==='Aucun rang'&&mpDynTxt({dyn:'x'})==='—'&&mpDynTxt({dyn:99,theme:42})==='Rang 12';
  // 3. salle simulée
  const now=Date.now(),w=worth();
  mp.id='me1';mp.room='BS-TEST1';mp.last=now;
  mp.players=[
   {id:'me1',name:'Moi',worth:w,ts:now},
   {id:'a1',name:'Léa',worth:w*6,dyn:3,theme:1,trp:21,ts:now},
   {id:'b2',name:'Karim',worth:w*2,dyn:2,theme:4,trp:12,ts:now},
   {id:'c3',name:'Inès',worth:w/3,ts:now},
   {id:'d4',name:'Tom',worth:w/50,ts:now}];
  navigate(tabIndex('dashboard'));render(true);
  const sc=(()=>{let h=document.getElementById('emT');if(!h){h=document.createElement('div');h.id='emT';h.className='dz';document.body.appendChild(h);}const x=emScene();if(h.dataset.k!==x){h.innerHTML=x;h.dataset.k=x;}return h.querySelector('.em-scene');})(),fr=sc?[...sc.querySelectorAll('.em-friend')]:[];
  R.towers=fr.length>=1&&fr.length<=4&&/Léa/.test(fr[0].textContent);
  const hs=fr.map(g=>g.getBBox().height);R.towerOrder=hs.every((h,k)=>k===0||h<=hs[k-1]+.5)&&hs[0]>hs[hs.length-1];
  R.chip=/4\s*ami/.test(sc.textContent);
  const k1=emScene();mp.players[2].worth=w*40;const k2=emScene();R.cacheKey=k1!==k2;mp.players[2].worth=w*2;
  mp.room='';R.noRoom=!emScene().includes('em-friend')&&mpRankCard()==='';mp.room='BS-TEST1';
  // 4. carte de classement
  render(true);const c=document.querySelector('.dz .mpr-card');
  R.card=!!c&&/Ta place : n° 3 \/ 5/.test(c.textContent)&&c.querySelectorAll('.mpr-p').length===3&&!!c.querySelector('.mpr-p.you')
   &&/pour dépasser Karim \(n° 2\)/.test(c.textContent)&&/Rang 3/.test(c.textContent);
  mp.players[1].worth=w/2;mp.players[2].worth=w/4;render(true);
  R.cardLead=/Ta place : n° 1 \/ 5/.test(document.querySelector('.mpr-card').textContent)&&/Tu mènes la salle avec/.test(document.querySelector('.mpr-card').textContent);
  // 5. trophée « Premier de la salle »
  R.isTop=mpIsTop();mp.last=now-11*60e3;R.staleNotTop=!mpIsTop();mp.last=now;
  const old=mp.players.map(x=>x.ts);mp.players.forEach(x=>{if(x.id!=='me1'&&x.id!=='a1')x.ts=now-20*60e3;});R.fewFresh=!mpIsTop();mp.players.forEach((x,i)=>x.ts=old[i]);
  s.v4.trp.init=true;delete s.v4.trp.got.mp1;trophyCheck();R.trophy=s.v4.trp.got.mp1!==undefined;
  const m=document.getElementById('moment');if(m){m.click();await wait(400);}
  const df=TROPHEES.filter(x=>x.cat==='defis');R.trpMat=trpMat(TROPHEES.find(x=>x.id==='mp1'))!=='platine'&&df[df.length-1].id==='q3'&&trpMat(df[df.length-1])==='platine';
  // 6. dépassements
  const seen=[];const _n=notice;notice=(t,k)=>{seen.push(t);};
  for(const k in mpAhead)delete mpAhead[k];for(const k in mpLastPing)delete mpLastPing[k];
  mp.players[1].worth=w/2;mpOvertakeCheck();R.firstSilent=seen.length===0;
  mp.players[1].worth=w*3;mpOvertakeCheck();R.passed=seen.length===1&&/Léa te dépasse/.test(seen[0]);
  mp.players[1].worth=w/2;mpOvertakeCheck();R.throttle=seen.length===1;
  mpLastPing.a1=0;mp.players[1].worth=w*3;mpOvertakeCheck();mpLastPing.a1=0;mp.players[1].worth=w/2;mpOvertakeCheck();R.youPass=seen.length===3&&/Tu dépasses Léa/.test(seen[2]);
  s.notifications=false;mpLastPing.a1=0;mp.players[1].worth=w*3;mpOvertakeCheck();R.notifOff=seen.length===3;s.notifications=true;
  x6Legacy=true;mpLastPing.a1=0;mp.players[1].worth=w/2;mpOvertakeCheck();R.legacy=seen.length===3;x6Legacy=false;
  mp.players[2].ts=now-20*60e3;mpAhead.b2=true;mpLastPing.b2=0;mp.players[2].worth=w/9;mpOvertakeCheck();R.staleSilent=seen.length===3;
  notice=_n;
  // 7. page Amis
  navigate(tabIndex('friends'));render(true);const h=document.getElementById('view').innerHTML;
  R.friends=/Dynastie/.test(h)&&/Trophées/.test(h)&&h.includes('21 / '+TROPHEES.length)&&/—/.test(h);
  // 8. aucune donnée ajoutée à la sauvegarde
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp&&!('mp' in cp.v4);
  return R;
 });
 // 9. serveur : assainissement des nouveaux champs (fausse base D1)
 const {fakeD1,loadWorker,WORKER}=require('./fake-d1.js');const W=loadWorker(WORKER),env={DB:fakeD1()};
 const post=async body=>(await W.fetch(new Request('https://x/room/BS-TEST1',{method:'POST',body:JSON.stringify(body)}),env)).json();
 let r=await post({id:'z1',name:'Zoé<b>',worth:5e6,dyn:3.7,theme:9,trp:'x',thd:-2});
 const z=r.players.find(x=>x.id==='z1');
 R.server=z.dyn===3&&z.theme===5&&z.trp===0&&z.thd===0&&z.name==='Zoéb';
 r=await post({id:'y2',name:'Yan',worth:1});const y=r.players.find(x=>x.id==='y2');
 R.serverDefaults=y.dyn===0&&y.theme===-1&&y.trp===0&&y.thd===0&&r.players.length===2;
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
