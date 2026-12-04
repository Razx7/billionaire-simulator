/* Téléphone : écran d'accueil, appli Immo (acheteurs des biens rénovés, locataires) et appli Alertes (modules/revente-appli/immo.js, alertes.js).
   Mise en vente automatique d'un chantier fini, arrivée des acquéreurs, accepter / refuser / contre-offre, vente = même comptabilité que l'agence,
   vente à l'agence qui clôt l'annonce, nouvelle vague de visites ; vacance → 3 candidats (note, emménagement) ; demandes des locataires
   (payer, refuser, sans réponse) ; Alertes (décision rapide, dilemme, défi d'ami) ; tirages déterministes ; sauvegarde assainie ;
   x6Legacy inchangé ; vrais clics sur ordinateur et téléphone. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const errs=[];
 const page=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');return p;};
 let p=await page(1280,860);
 const R=await p.evaluate(()=>{const R={};
  const setup=(seed)=>{offlineRunning=true;s=fresh();s.seed=seed||4242;s.profile.mode='normal';s.cash=5e6;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*20;
   extRefresh();actions.renoBuy(0,s.v4.ext.reno.bucket);imoSync();};
  const I=()=>s.v4.imo,P=()=>s.v4.ext.reno.projects;
  // 1. pas de vente tant que les travaux durent, puis mise en vente au prix affiché
  setup();R.notYet=I().sales.length===0&&P().length===1;
  P()[0].end=s.t;imoSync();const a=I().sales[0];
  R.listed=!!a&&a.ask===Math.round(a.f*IMO_ASK)&&a.f===renoSalePrice(P()[0])&&a.cv.length===0;
  // 2. les acquéreurs arrivent avec le temps, noms distincts, offres ≤ prix affiché
  s.t+=Math.round(DAY*.1);imoSync();const early=a.cv.length;
  s.t+=DAY*2;imoSync();
  R.arrive=early<IMO_BUYERS&&a.cv.length===IMO_BUYERS&&a.cv.every(c=>c.off>0&&c.off<=a.ask&&c.m.length===1)&&new Set(a.cv.map(c=>c.nm)).size===IMO_BUYERS;
  R.texts=a.cv.every(c=>imoText(c.m[0],a).length>8&&!/\{/.test(imoText(c.m[0],a)));
  R.badge=imoDue()===a.cv.filter(c=>c.st===0).length&&phBadge()>=imoDue();
  // 3. accepter : même comptabilité que l'agence, au prix négocié
  const c0=a.cv.find(c=>c.st===0),pr=P()[0],cash=s.cash,sold=s.v4.ext.reno.sold;
  actions.imoAccept(a.id,c0.k);
  R.accept=a.st===1&&c0.st===3&&P().length===0&&Math.abs(s.cash-(cash+Math.round(c0.off*(1-RENO_SELL_FEE))))<=1&&s.v4.ext.reno.sold===sold+1&&I().sold===1;
  R.closeOthers=a.cv.filter(c=>c!==c0).every(c=>c.st>=2);
  // 4. contre-offre : refusée si ≤ offre ou > prix affiché ; acceptée si ≤ budget ; sinon hausse ou départ
  setup(99);P()[0].end=s.t;imoSync();s.t+=DAY*2;imoSync();
  const b2=I().sales[0],c1=b2.cv.find(c=>c.st===0);
  let e1='',e2='';
  document.body.insertAdjacentHTML('beforeend','<input id="imoCtr-'+b2.id+'-'+c1.k+'" value="'+c1.off+'">');
  try{actions.imoCounter(b2.id,c1.k);}catch(e){e1=e.message;}
  document.getElementById('imoCtr-'+b2.id+'-'+c1.k).value=String(b2.ask+10);
  try{actions.imoCounter(b2.id,c1.k);}catch(e){e2=e.message;}
  R.counterBounds=/moins/.test(e1)&&/plus que ton prix/.test(e2);
  c1.b=b2.ask;document.getElementById('imoCtr-'+b2.id+'-'+c1.k).value=String(b2.ask);actions.imoCounter(b2.id,c1.k);
  const wait=c1.st===1;s.t=c1.ts;imoSync();
  R.counterDeal=wait&&b2.st===1&&c1.st===3&&I().sold===1;
  setup(7);P()[0].end=s.t;imoSync();s.t+=DAY*2;imoSync();
  const b3=I().sales[0],c2=b3.cv.find(c=>c.st===0);c2.b=Math.round((c2.off+b3.ask)/2);
  document.getElementById('imoCtr-'+b2.id+'-'+c1.k).id='imoCtr-'+b3.id+'-'+c2.k;document.getElementById('imoCtr-'+b3.id+'-'+c2.k).value=String(b3.ask);
  const off0=c2.off;actions.imoCounter(b3.id,c2.k);s.t=c2.ts;imoSync();
  R.haggle=(c2.st===0&&c2.off>off0&&c2.off<=c2.b)||c2.st===2;
  // 5. refus, puis plus personne → nouvelle vague ; vente à l'agence → annonce close
  b3.cv.forEach(c=>{if(c.st===0)actions.imoRefuse(b3.id,c.k);});
  s.t+=DAY*8;imoSync();
  R.wave=b3.st===2&&I().sales.some(x=>x.st===0&&x.key===b3.key&&x.id!==b3.id);
  const b4=I().sales.find(x=>x.st===0);actions.renoSell(0);imoSync();
  R.agency=b4.st===2&&P().length===0;
  // 6. vacance : 3 candidats ; entrée immédiate → occupé, note du candidat ; dossier en béton → emménage plus tard, note appliquée ensuite
  setup();const ctry=s.estates.find(Boolean)?.country||place(0)?.id||s.profile.country;
  const mk=(i,empty)=>{s.estates[i]={level:0,factor:1,lease:true,empty,...newProperty(s.profile.country)};};
  mk(1,80);mk(2,80);mk(3,0);imoSync();
  const t1=I().ten.find(r=>r.e===1),t2=I().ten.find(r=>r.e===2);
  R.vacancy=!!t1&&!!t2&&t1.st===0&&!I().ten.some(r=>r.e===3)&&imoCand(t1,0).sc>=90&&imoCand(t1,1).sc<70;
  const sc1=imoCand(t1,1).sc;actions.imoTenant(t1.id,1);
  R.tenantNow=s.estates[1].empty===0&&s.estates[1].tenant===sc1&&t1.st===1;
  const sc0=imoCand(t2,0).sc;actions.imoTenant(t2.id,0);
  const later=s.estates[2].empty>0&&s.estates[2].empty<=DAY;
  s.estates[2].empty=0;imoSync();
  R.tenantLater=later&&s.estates[2].tenant===sc0&&t2.ap===1;
  let e3='';try{actions.imoTenant(t1.id,0);}catch(e){e3=e.message;}R.tenantOnce=!!e3;
  // fin de vacance sans choix : close
  mk(4,40);imoSync();const t4=I().ten.find(r=>r.e===4);s.estates[4].empty=0;imoSync();R.lapsed=t4.st===2;
  // 7. demandes des locataires : tirées 1 fois par jour (hash32), payer relève la note, refuser la baisse, sans réponse −25
  let got=0;for(let d=0;d<120&&I().req.filter(r=>r.st===0).length<2;d++){s.t+=DAY;imoSync();got=I().req.length;}
  R.requests=got>0&&I().req.every(r=>s.estates[r.e]&&s.estates[r.e].lease);
  const q1=I().req.find(r=>r.st===0);const e=s.estates[q1.e];e.tenant=50;const cost=imoReqCost(q1),c3=s.cash;
  actions.imoReq(q1.id,1);
  R.reqYes=q1.st===1&&e.tenant===50+IMO_REQ[q1.k][5]&&Math.abs(c3-cost-s.cash)<=1;
  I().req.push({id:I().n++,e:q1.e,k:2,t0:s.t,st:0,nm:1});const q2=I().req[I().req.length-1];e.tenant=50;actions.imoReq(q2.id,0);
  R.reqNo=q2.st===2&&e.tenant===50+IMO_REQ[2][6];
  I().req.push({id:I().n++,e:q1.e,k:0,t0:s.t,st:0,nm:1});const q3=I().req[I().req.length-1];e.tenant=60;s.t+=IMO_REQ_LIFE*DAY;imoSync();
  R.reqExpire=q3.st===3&&e.tenant===35;
  // 8. déterminisme : même graine, mêmes acquéreurs et mêmes demandes
  const run=()=>{setup(555);P()[0].end=s.t;imoSync();mk(3,0);mk(5,0);for(let d=0;d<40;d++){s.t+=DAY;imoSync();}
   return JSON.stringify([I().sales.map(x=>x.cv.map(c=>[c.nm,c.ps,c.b,c.off])),I().req.map(r=>[r.e,r.k,r.nm,r.t0])]);};
  R.deterministic=run()===run();
  // 9. sauvegarde : aller-retour et assainissement
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp&&JSON.stringify(cp.v4.imo)===JSON.stringify(s.v4.imo);
  s.v4.imo={n:-3,sales:[{ty:999},{ty:0,f:'x',ask:1e20,cv:[{nm:99,m:[[9,9,9],'z']}]}],ten:[{e:-1},{e:1,sc:500}],req:'zz',rd:'a'};ensureImo();
  const S=s.v4.imo;R.sanitize=S.n===1&&S.sales.length===1&&S.sales[0].ask<=S.sales[0].f*2&&S.sales[0].cv[0].nm<IMO_NAMES.length&&S.sales[0].cv[0].m.length===1
   &&S.ten.length===1&&S.ten[0].sc===100&&Array.isArray(S.req)&&S.rd===-1;
  // 10. Alertes : décision rapide (réponse depuis l'appli), dilemme, défi reçu
  setup();s.v4.qd.cur={k:2,day:Math.floor(s.t/DAY)};
  R.alQd=alItems().some(x=>x.k==='qd')&&alHtml().includes('data-action="qdChoose"');
  s.v4.evt.pending={k:2,day:Math.floor(s.t/DAY)};R.alEvt=alItems().some(x=>x.k==='evt')&&alHtml().includes('data-action="evtChoose"');
  s.v4.du.list.push({id:'t1',op:'zz',opName:'Ami test',mine:false,st:0,tc:Date.now(),stake:1000,days:5});
  R.alDu=alItems().some(x=>x.k==='du')&&alHtml().includes('phGo')&&alDue()===3;
  s.v4.du.list.pop();s.v4.evt.pending=null;
  // 11. page Rénovation-revente : bouton agence + carte de l'appli
  const fp=pages.flip();R.flipPage=fp.includes('Ouvrir Immo')||fp.includes('Voir les offres');
  R.flipAgency=!fp.includes('>Revendre</button>');
  // 12. x6Legacy : rien ne bouge
  setup();P()[0].end=s.t;x6Legacy=true;const before=JSON.stringify(s.v4.imo);s.t+=DAY*5;imoSync();
  R.legacy=JSON.stringify(s.v4.imo)===before&&alItems().length===0&&imoDue()===0&&!pages.flip().includes('Vendre à l’agence');x6Legacy=false;
  return R;});
 await p.close();
 // 12 bis. animations du téléphone : ouverture, appli, conversation, nouvelle bulle seule, bannière, fermeture animée ; tout visible si animations réduites
 for(const rm of ['no-preference','reduce']){
  const cx=await b.newContext({viewport:{width:1280,height:860},reducedMotion:rm});p=await cx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=31;s.profile.mode='normal';s.cash=5e6;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*20;
   extRefresh();actions.renoBuy(0,s.v4.ext.reno.bucket);s.v4.ext.reno.projects[0].end=s.t;imoSync();s.t+=DAY*2;imoSync();navigate(tabIndex('dashboard'));render(true);const m=document.getElementById('moment');if(m)m.remove();});
  const A={};
  await p.click('#lbcFab');A.openAnim=await p.evaluate(()=>document.getElementById('lbcPhone').classList.contains('ph-in'));
  await p.click('#lbcPhone .ph-app >> nth=1');A.appAnim=await p.evaluate(()=>!!document.querySelector('#lbcPhone .lbc-app.ph-a-app'));
  await p.click('#lbcPhone button.lbc-conv.due >> nth=0');A.fwdAnim=await p.evaluate(()=>!!document.querySelector('#lbcPhone .lbc-app.ph-a-fwd'));
  A.newBubble=await p.evaluate(()=>{const a=s.v4.imo.sales[0],c=a.cv.find(x=>x.k===imoView.k);lbcMsg(c,0,14,c.off);lbcPaint();
   const bs=[...document.querySelectorAll('#lbcPhone .lbc-chat .lbc-b')];return bs.length>=2&&bs[bs.length-1].classList.contains('lbc-pop')&&!bs[0].classList.contains('lbc-pop');});
  A.banner=await p.evaluate(async()=>{phNotify('Immo','Test',2);await new Promise(r=>setTimeout(r,400));const n=document.getElementById('phNotif');return !n.hidden&&n.classList.contains('on')&&getComputedStyle(n).opacity==='1';});
  A.visible=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,500));return [...document.querySelectorAll('#lbcPhone .lbc-app,#lbcPhone .lbc-body,#lbcPhone .lbc-b')].every(e=>getComputedStyle(e).opacity==='1');});
  await p.click('#lbcPhone button.lbc-x');
  A.closing=rm==='reduce'||await p.evaluate(()=>{const ph=document.getElementById('lbcPhone');return !ph.hidden&&ph.classList.contains('ph-out');});
  A.closed=await p.waitForSelector('#lbcPhone',{state:'hidden',timeout:3000}).then(()=>true,()=>false);
  A.reopen=await p.click('#lbcFab').then(()=>p.isVisible('#lbcPhone .lbc-app'));
  Object.entries(A).forEach(([k,v])=>R['anim_'+rm+'_'+k]=v);
  await cx.close();
 }
 // 13. vrais clics : accueil → Immo → accepter ; Locataires → choisir ; Alertes → décision ; ordinateur et téléphone
 for(const [w,h,tag] of [[1280,860,'desk'],[390,844,'mob']]){
  p=await page(w,h);
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=31;s.profile.mode='normal';s.cash=5e6;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*20;
   extRefresh();actions.renoBuy(0,s.v4.ext.reno.bucket);s.v4.ext.reno.projects[0].end=s.t;imoSync();s.t+=DAY*2;imoSync();
   s.estates[1]={level:0,factor:1,lease:true,empty:80,...newProperty(s.profile.country)};imoSync();
   s.v4.qd.cur={k:9,day:Math.floor(s.t/DAY)};
   navigate(tabIndex('dashboard'));render(true);const m=document.getElementById('moment');if(m)m.remove();});
  const T={};
  T.fabBadge=await p.evaluate(()=>+document.querySelector('#lbcFab em').textContent>=4);
  await p.click('#lbcFab');T.home=await p.isVisible('#lbcPhone .ph-home');
  T.apps=await p.evaluate(()=>document.querySelectorAll('#lbcPhone .ph-app').length===PHONE_APPS.length&&PHONE_APPS.length>=3);
  await p.click('#lbcPhone .ph-app >> nth=1');T.immo=await p.isVisible('#lbcPhone .app-2');
  await p.click('#lbcPhone button.lbc-conv.due >> nth=0');T.chat=await p.isVisible('#lbcPhone .lbc-chat .lbc-w0');
  const cash=await p.evaluate(()=>s.cash);
  await p.click('#lbcPhone .lbc-act button.primary');T.sold=await p.evaluate(c=>s.cash>c&&s.v4.ext.reno.projects.length===0,cash);
  await p.click('#lbcPhone .lbc-tab >> nth=1');
  await p.click('#lbcPhone .imo-cand button >> nth=1');T.tenant=await p.evaluate(()=>s.estates[1].empty===0&&s.estates[1].tenant>=50);
  await p.click('#lbcPhone .lbc-homebar');T.backHome=await p.isVisible('#lbcPhone .ph-home');
  await p.click('#lbcPhone .ph-app >> nth=2');
  const c2=await p.evaluate(()=>s.cash);
  await p.click('#lbcPhone [data-action="qdChoose"] >> nth=0');T.decision=await p.evaluate(()=>!s.v4.qd.cur);
  T.inside=await p.evaluate(()=>{const r=document.querySelector('#lbcPhone .lbc-frame').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth+1;});
  T.quiet=await p.evaluate(async()=>{let n=0;const ph=document.getElementById('lbcPhone');const mo=new MutationObserver(l=>n+=l.filter(m=>{const el=m.target.nodeType===1?m.target:m.target.parentElement;return !(el&&el.closest('.lbc-clk,.ph-widget'));}).length);   /* l'horloge peut changer de minute */mo.observe(ph,{subtree:true,childList:true,characterData:true});
   lbcPaint();lbcPaint();await new Promise(r=>setTimeout(r,1300));mo.disconnect();return n===0;});
  await p.screenshot({path:require('path').join(process.env.LBC_SHOT||require('os').tmpdir(),'immo-'+tag+'.png')}).catch(()=>{});
  await p.click('#lbcPhone .lbc-hm');await p.click('#lbcPhone button.ph-x');T.close=await p.waitForSelector('#lbcPhone',{state:'hidden',timeout:3000}).then(()=>true,()=>false);
  Object.entries(T).forEach(([k,v])=>R[tag+'_'+k]=v);
  await p.close();
 }
 console.log(JSON.stringify(R),JSON.stringify(errs));
 await b.close();
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
