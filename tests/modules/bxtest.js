/* Bourse des amis : achat (tranches, plafonds 20 % de la fortune / 10 % de l'empire, ami inactif refusé), fortune inchangée à l'achat,
   suivi du prix (mise à jour, historique, encart +20 %), dividendes quotidiens (gelés si inactif), vente (frais 2 %), investisseurs (bonus de CA
   +1 %/investisseur plafonné à +5 %, encart d'arrivée), champ inv envoyé, trophée « Business angel », assainissement + aller-retour de sauvegarde,
   x6Legacy neutre, page sans erreur. Aucun accès réseau : fetch est neutralisé. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:850}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.fetch=()=>Promise.reject(new Error('hors ligne (test)'));});
 await p.goto('file://'+url); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(300);
 const R=await p.evaluate(async()=>{
  const R={},near=(a,b,e=1e-6)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(b));
  offlineRunning=true;s=fresh();s.seed=57;s.cash=1e9;session=true;s.paused=true;ensureV4();offlineRunning=false;s.notifications=true;s.t=DAY*40;
  const seen=[];const _n=notice;notice=(t,k)=>seen.push(t);
  const now=Date.now();mp.id='me1';mp.room='BS-BX1';mp.last=now;
  mp.players=[{id:'me1',name:'Moi',worth:1e9,ts:now},{id:'a1',name:'Léa',worth:2e9,ts:now},{id:'b2',name:'Tom',worth:1e6,ts:now},{id:'c3',name:'Zed',worth:5e8,ts:now-8*864e5}];
  navigate(tabIndex('bourse'));render(true);
  R.page=/Bourse des amis/.test(document.getElementById('view').textContent)&&bxView.map(x=>x.name).join()==='Léa,Zed,Tom';
  // 1. achat 5 % chez Léa
  const w0=worth(),c0=s.cash;actions.bxBuy(0,1);const q=s.v4.bx.pos.a1,amt=c0-s.cash;
  R.buy=!!q&&near(amt,Math.floor(w0*.05),1e-9)&&near(q.sh,amt/(2e9/1e6))&&near(worth(),w0,1e-9);
  // plafond 20 % de la fortune
  actions.bxBuy(0,2);actions.bxBuy(0,2);let capErr='';try{actions.bxBuy(0,2);}catch(e){capErr=e.message;}
  R.capWorth=bxVal(s.v4.bx.pos.a1)<=worth()*.2+1&&/Plafond/.test(capErr);
  // plafond 10 % de l'empire (Tom : 1 M€ → au plus 100 k€)
  actions.bxBuy(2,2);R.capOwn=near(s.v4.bx.pos.b2.sh,1e5,1e-9)&&near(s.v4.bx.pos.b2.cost,1e5,1e-6);
  // inactif : refusé
  let inErr='';try{actions.bxBuy(1,0);}catch(e){inErr=e.message;}R.inactive=/7 jours/.test(inErr)&&!s.v4.bx.pos.c3;
  // 2. prix : Léa passe à 2,5 Md€ (+25 %) → valeur et encart
  const v0=bxVal(s.v4.bx.pos.a1);mp.players[1].worth=2.5e9;mp.players[1].ts=Date.now()+1;bxRefresh();
  R.price=near(bxVal(s.v4.bx.pos.a1),v0*1.25)&&seen.some(t=>/Tes parts de Léa ont pris \+25 %/.test(t))&&s.v4.bx.pos.a1.hist.length>=1;
  // 3. dividendes : 0,05 % de la valeur, Tom inactif → gelé
  mp.players[2].ts=now-8*864e5;const c1=s.cash,expect=Math.round(bxVal(s.v4.bx.pos.a1)*BX_DIV);bxDay();
  R.div=s.cash-c1===expect&&s.v4.bx.pos.b2.div===0&&s.v4.bx.div===expect;mp.players[2].ts=now;
  // 4. champ inv envoyé à la salle
  const st=mpStats();R.inv=Array.isArray(st.inv)&&st.inv.length===2&&st.inv.find(x=>x.id==='a1').pct>0;
  // 5. investisseurs : bonus +1 %/investisseur, plafond +5 %, encart d'arrivée (première observation silencieuse)
  bxInvSeen=null;seen.length=0;bxRefresh();R.noInv=bxBoost()===1&&!seen.length;
  mp.players[1].inv=[{id:'me1',pct:.03}];mp.players[2].inv=[{id:'me1',pct:.01}];bxRefresh();
  R.investors=near(bxBoost(),1.02)&&seen.some(t=>/Léa a investi dans ton empire/.test(t))&&seen.some(t=>/Tom a investi/.test(t));
  const bi=40;s.businesses[bi]={level:3,rep:20,stress:0,staff:[],automation:false,office:{...newOffice(0),cost:1000}};
  const r1=businessFinance(s.businesses[bi],bi).revenue;bxBoostVal=1;const r0=businessFinance(s.businesses[bi],bi).revenue;R.boostCA=near(r1/r0,1.02,1e-9);
  for(let k=0;k<7;k++)mp.players.push({id:'x'+k,name:'X'+k,worth:1e6,ts:now,inv:[{id:'me1',pct:.01}]});bxRefresh();R.boostCap=near(bxBoost(),1.05);
  mp.players.splice(4);bxRefresh();
  // 6. vente : moitié puis tout, frais 2 %
  render(true);const k=bxHeld.indexOf('a1'),qa=s.v4.bx.pos.a1,g=bxVal(qa)/2,c2=s.cash;actions.bxSell(k,0);
  R.sellHalf=s.cash-c2===Math.floor(g*.98)&&!!s.v4.bx.pos.a1;
  render(true);const c3=s.cash,g2=bxVal(s.v4.bx.pos.a1);actions.bxSell(bxHeld.indexOf('a1'),1);R.sellAll=s.cash-c3===Math.floor(g2*.98)&&!s.v4.bx.pos.a1;
  // 7. trophée « Business angel »
  R.noAngel=!bxAngel();mp.players[2].worth=1e7;mp.players[2].ts=Date.now()+5;bxRefresh();R.angel=bxAngel();
  s.v4.trp.init=true;delete s.v4.trp.got.bx1;trophyCheck();R.trophy=s.v4.trp.got.bx1!==undefined;
  const m=document.getElementById('moment');if(m){m.click();await new Promise(r=>setTimeout(r,400));}
  // 8. sauvegarde : aller-retour + assainissement
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=near(cp.v4.bx.pos.b2.sh,1e5,1e-9)&&cp.v4.bx.div===s.v4.bx.div;
  s.v4.bx={pos:{'bad id!':{sh:5},ok:{name:'<b>X',sh:-3},z9:{name:'Zo<é',sh:1e9,px:'x',hist:[[1,2],'x',[3]]},arr:[1]},div:-5};ensureBx();
  const z=s.v4.bx.pos;R.clean=!z['bad id!']&&!z.ok&&z.z9&&z.z9.sh===1e5&&z.z9.px===0&&z.z9.name==='Zoé'&&z.z9.hist.length===1&&s.v4.bx.div===0&&!z.arr;
  s.v4.bx={pos:[1,2]};ensureBx();R.cleanArr=Object.keys(s.v4.bx.pos).length===0;
  // 9. x6Legacy : neutre
  s.v4.bx.pos.z9={name:'Z',sh:10,cost:1,px:100,ts:now,first:1,ref:100,div:0,hist:[]};
  x6Legacy=true;const c4=s.cash;bxDay();R.legacy=bxWorth()===0&&bxBoost()===1&&s.cash===c4&&mpStats().inv.length===0&&!bxAngel();
  try{actions.bxBuy(0,0);R.legacyBuy=false;}catch(e){R.legacyBuy=true;}x6Legacy=false;
  // 10. page sans salle
  mp.room='';navigate(tabIndex('bourse'));render(true);R.noRoom=/Rejoins une salle/.test(document.getElementById('view').textContent);
  notice=_n;return R;
 });
 console.log(JSON.stringify(R),errs);
 const ok=Object.values(R).every(Boolean)&&!errs.length;
 console.log(ok?'OK':'ECHEC'); await b.close(); process.exit(ok?0:1);
})();
