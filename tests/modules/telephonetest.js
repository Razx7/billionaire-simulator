/* Revendo (modules/revente-appli/) : appli de revente sur téléphone avec acheteurs fictifs qui négocient.
   Annonces d'achat limitées par jour, publication à son prix, arrivée des acheteurs au fil du temps (moins si c'est cher), offre,
   acceptation, refus, contre-offre (accord / hausse / départ), départ sans réponse, vente qui ferme les autres conversations,
   plus de boucle achat-revente infinie, anciennes actions refusées, x6Legacy inchangé, tirages déterministes (rechargement),
   sauvegarde assainie, fortune, téléphone par vrais clics (ordinateur et téléphone), écriture du DOM seulement si ça change. */
const { chromium } = require('playwright');
(async()=>{
 const url=process.argv[2]||require('path').resolve(__dirname,'..','..','index.html');
 const b=await chromium.launch();const errs=[];
 const page=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto('file://'+url);await p.waitForSelector('html[data-ready]');return p;};
 let p=await page(1280,860);
 const R=await p.evaluate(()=>{const R={};
  const setup=()=>{offlineRunning=true;s=fresh();s.seed=4242;s.profile.mode='normal';s.cash=5e4;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*10;lbcSync();};
  setup();const L=()=>s.v4.lbc;
  // 1. annonces du jour : 3, puis plus rien avant demain
  R.deals=L().deals.length===LBC_DEALS;
  const c0=s.cash,d0=L().deals[0];actions.lbcBuy(d0.id);
  R.buy=s.cash===c0-d0.p&&s.v4.resaleStock.length===1&&L().deals.length===LBC_DEALS-1;
  L().deals.slice().forEach(d=>actions.lbcBuy(d.id));lbcSync();R.limited=L().deals.length===0&&s.v4.resaleStock.length===LBC_DEALS;
  s.t+=DAY;lbcSync();R.nextDay=L().deals.length===LBC_DEALS;
  // 2. anciennes actions instantanées refusées
  let e1='';try{actions.sellResale(0);}catch(e){e1=e.message;}let e2='';try{actions.buyResale(0);}catch(e){e2=e.message;}
  R.oldBlocked=/Revendo/.test(e1)&&/Revendo/.test(e2)&&s.v4.resaleStock.length===LBC_DEALS;
  // 3. publication au prix de la cote : acheteurs qui arrivent au fil du temps, pas tout de suite
  render(true);const it=s.v4.resaleStock[0],f=lbcFair(it.i);
  lbcDraft['lbcAsk-0']=String(f);actions.lbcList(0);const a=L().ads[0];
  R.list=!!a&&a.ask===f&&a.nb===3&&s.v4.resaleStock.length===LBC_DEALS-1;
  R.notYet=a.cv.length===0;
  const w0=worth();R.worth=Math.abs(lbcWorth()-a.b)<1e-9;
  s.t+=DAY*3;lbcSync();R.arrive=a.cv.length===3&&a.cv.every(c=>c.m.length>=1&&c.off>0&&c.off<=a.ask&&c.b>=Math.round(a.f*.78)-1&&c.b<=Math.round(a.f*1.08)+1);
  R.texts=a.cv.every(c=>c.m.every(m=>{const t=lbcText(m,a);return t.length>3&&!/\{|undefined|NaN/.test(t);}));
  // sans réponse : ils partent (patience dépassée)
  s.t+=DAY*3;lbcSync();R.timeout=a.cv.every(c=>c.st===2);
  // 4. prix très élevé : personne
  lbcDraft['lbcAsk-0']=String(Math.round(lbcFair(s.v4.resaleStock[0].i)*2.5));actions.lbcList(0);const hi=L().ads.at(-1);s.t+=DAY*4;lbcSync();R.tooExpensive=hi.nb===0&&hi.cv.length===0;
  actions.lbcWithdraw(hi.id);R.withdraw=!L().ads.includes(hi)&&s.v4.resaleStock.length>=1;
  // 5. négociation : accepter une offre (d'abord, de nouveaux lots du jour)
  s.t+=DAY;lbcSync();L().deals.slice().forEach(d=>{try{actions.lbcBuy(d.id);}catch(e){}});
  const pub=()=>{const k=s.v4.resaleStock.length-1,ff=lbcFair(s.v4.resaleStock[k].i);lbcDraft['lbcAsk-'+k]=String(ff);actions.lbcList(k);const x=L().ads.at(-1);
   let n=0;while(x.cv.filter(c=>c.st===0).length<1&&n++<600){s.t+=5;lbcSync();}return x;};
  const b1=pub(),o1=b1.cv.find(c=>c.st===0),cash1=s.cash,sold0=L().sold;
  actions.lbcAccept(b1.id,o1.k);
  R.accept=s.cash===cash1+o1.off&&b1.st===1&&o1.st===3&&L().sold===sold0+1&&b1.cv.filter(c=>c!==o1).every(c=>c.st>=2);
  R.gain=Math.abs(L().gain-(o1.off-b1.b))<1e-6;
  // refus
  const b2=pub(),o2=b2.cv.find(c=>c.st===0);actions.lbcRefuse(b2.id,o2.k);R.refuse=o2.st===2&&b2.st===0;
  // contre-offre dans le budget : marché conclu à ce prix, après un délai
  const o3=b2.cv.find(c=>c.st===0);
  if(o3){const v=Math.min(b2.ask,Math.max(o3.off+1,Math.round(o3.b)));lbcDraft['lbcCtr-'+b2.id+'-'+o3.k]=String(v);const cash3=s.cash;actions.lbcCounter(b2.id,o3.k);
   R.counterWait=o3.st===1&&s.cash===cash3;s.t+=DAY;lbcSync();R.counterDeal=v<=o3.b?(o3.st===3&&s.cash===cash3+v):true;}else R.counterWait=R.counterDeal=true;
  // contre-offre trop haute : hausse puis départ (budget jamais dépassé)
  const b3=pub(),o4=b3.cv.find(c=>c.st===0);let n=0,maxOff=0;
  while(o4.st===0&&n++<6){lbcDraft['lbcCtr-'+b3.id+'-'+o4.k]=String(b3.ask);if(b3.ask<=o4.off)break;actions.lbcCounter(b3.id,o4.k);s.t+=DAY;lbcSync();maxOff=Math.max(maxOff,o4.off);}
  R.haggle=(o4.st===2||o4.st===3)&&maxOff<=o4.b;
  let e3='';const o5=b3.cv.find(c=>c.st===0);if(o5){lbcDraft['lbcCtr-'+b3.id+'-'+o5.k]='1';try{actions.lbcCounter(b3.id,o5.k);}catch(e){e3=e.message;}}R.counterLow=!o5||/accepte/.test(e3);
  // 6. plus de boucle infinie : sur 20 jours, le bénéfice reste borné (≤ 3 lots par jour)
  setup();let profit=0;const start=s.cash;
  for(let d=0;d<20;d++){lbcSync();L().deals.slice().forEach(x=>{try{actions.lbcBuy(x.id);}catch(e){}});
   while(s.v4.resaleStock.length){const k=0,ff=lbcFair(s.v4.resaleStock[k].i);lbcDraft['lbcAsk-0']=String(Math.round(ff*1.05));actions.lbcList(0);}
   for(let st=0;st<30;st++){s.t+=1;lbcSync();L().ads.forEach(x=>x.cv.filter(c=>c.st===0&&x.st===0).forEach(c=>{if(x.st===0)try{actions.lbcAccept(x.id,c.k);}catch(e){}}));}}
  profit=s.cash-start;R.bounded=profit>0&&profit<20*LBC_DEALS*resaleCatalog.at(-1)[2];
  // 7. déterminisme : même graine, mêmes acheteurs et mêmes offres (un rechargement ne rejoue rien)
  const mk=()=>{setup();const it=s.v4.resaleStock;L().deals.slice().forEach(x=>actions.lbcBuy(x.id));lbcDraft['lbcAsk-0']=String(lbcFair(it[0].i));actions.lbcList(0);s.t+=DAY*2;lbcSync();
   return JSON.stringify(L().ads[0].cv.map(c=>[c.nm,c.ps,c.b,c.off]));};
  const k1=mk(),k2=mk();R.deterministic=k1===k2&&k1.length>4;
  // 8. sauvegarde : aller-retour et assainissement
  const cp=validate(migrate(JSON.parse(JSON.stringify(s))));R.save=!!cp&&cp.v4.lbc.ads.length===L().ads.length;
  s.v4.lbc={n:'x',deals:[{i:99},{i:1,p:-5}],ads:[{i:0,ask:1e30,cv:[{m:[[0,1,2],'z',[9,9]]}]}],u:-3};ensureLbc();
  R.sanitize=s.v4.lbc.deals.length===1&&s.v4.lbc.deals[0].p>=1&&s.v4.lbc.ads[0].ask<=s.v4.lbc.ads[0].f*3&&s.v4.lbc.ads[0].cv[0].m.length===1&&s.v4.lbc.u===0;
  // 9. x6Legacy : rien ne change (ancienne revente, pas de fortune en plus, pas d'annonces)
  setup();x6Legacy=true;const st0=s.v4.resaleStock.length;actions.buyResale(0);R.legacyOld=s.v4.resaleStock.length===st0+1&&lbcWorth()===0;
  const dl=JSON.stringify(s.v4.lbc);s.t+=DAY*3;lbcSync();R.legacySync=JSON.stringify(s.v4.lbc)===dl;
  R.legacyPage=pages.sidehustle().includes('Mettre en vente et encaisser')||pages.sidehustle().includes('Chiner ce lot');x6Legacy=false;
  R.page=pages.sidehustle().includes('Ouvrir Revendo')&&!pages.sidehustle().includes('Chiner ce lot');
  return R;});
 await p.close();
 // 10. téléphone par vrais clics (ordinateur), puis sur téléphone
 for(const [w,h,tag] of [[1280,860,'desk'],[390,844,'mob']]){
  p=await page(w,h);
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.seed=77;s.profile.mode='normal';s.cash=5e4;session=true;s.paused=true;ensureV4();offlineRunning=false;s.t=DAY*5;lbcSync();navigate(tabIndex('dashboard'));render(true);const m=document.getElementById('moment');if(m)m.remove();});
  const T={};
  T.fab=await p.isVisible('#lbcFab');
  await p.click('#lbcFab');T.open=await p.isVisible('#lbcPhone .lbc-app');T.home=await p.isVisible('#lbcPhone .ph-home');
  await p.click('#lbcPhone .ph-app >> nth=0');
  await p.click('#lbcPhone .lbc-tab >> nth=0');await p.click('#lbcPhone .lbc-card button.primary >> nth=0');
  T.bought=await p.evaluate(()=>s.v4.resaleStock.length===1);
  await p.click('#lbcPhone .lbc-tab >> nth=1');await p.fill('#lbcAsk-0','');await p.type('#lbcAsk-0',String(await p.evaluate(()=>lbcFair(s.v4.resaleStock[0].i))));
  await p.waitForTimeout(1200);T.keepsInput=(await p.inputValue('#lbcAsk-0')).length>0;   /* le rafraîchissement n'efface pas la saisie */
  await p.click('#lbcPhone .lbc-card .lbc-row button');T.listed=await p.evaluate(()=>s.v4.lbc.ads.length===1&&s.v4.resaleStock.length===0);
  await p.evaluate(()=>{s.t+=DAY*3;lbcSync();lbcPaint();});await p.waitForTimeout(1100);
  T.badge=await p.evaluate(()=>{const a=s.v4.lbc.ads[0];return a.cv.length>0;});
  await p.click('#lbcPhone .lbc-tab >> nth=2');await p.click('#lbcPhone button.lbc-conv >> nth=0');
  T.chat=await p.isVisible('#lbcPhone .lbc-chat .lbc-w0');
  const cash=await p.evaluate(()=>s.cash);
  await p.click('#lbcPhone .lbc-act button.primary');T.sold=await p.evaluate(c=>s.cash>c&&s.v4.lbc.ads[0].st===1,cash);
  T.quiet=await p.evaluate(async()=>{let n=0;const ph=document.getElementById('lbcPhone');const mo=new MutationObserver(l=>n+=l.filter(m=>{const el=m.target.nodeType===1?m.target:m.target.parentElement;return !(el&&el.closest('.lbc-clk,.ph-widget'));}).length);   /* l'horloge peut changer de minute */mo.observe(ph,{subtree:true,childList:true,characterData:true});
   lbcPaint();lbcPaint();await new Promise(r=>setTimeout(r,1300));mo.disconnect();return n===0;});
  T.tabsEven=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#lbcPhone .lbc-tab')],n=document.querySelector('#lbcPhone .lbc-tabs').getBoundingClientRect();
   if(bs.length!==3)return false;const w=bs.map(b=>b.getBoundingClientRect().width);
   const centred=bs.every(b=>{const r=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(b.firstChild);const tr=g.getBoundingClientRect();return Math.abs((tr.left+tr.right)/2-(r.left+r.right)/2)<14;});
   return Math.max(...w)-Math.min(...w)<2&&Math.abs(w.reduce((a,b)=>a+b,0)-n.width)<2&&centred;});
  T.realClock=await p.evaluate(()=>{const d=new Date(),c=document.querySelector('#lbcPhone .lbc-clk b');if(!c)return false;
   const hm=c.textContent,want=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
   const sb=document.querySelector('#lbcPhone .lbc-sb').textContent;return /^\d\d:\d\d$/.test(hm)&&(hm===want||d.getSeconds()<2)&&!/Jour/.test(sb)&&sb.includes(String(d.getDate()));});
  T.inside=await p.evaluate(()=>{const r=document.querySelector('#lbcPhone .lbc-frame').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth+1;});
  await p.screenshot({path:require('path').join(process.env.LBC_SHOT||require('os').tmpdir(),'lbc-'+tag+'.png')}).catch(()=>{});
  await p.click('#lbcPhone button.lbc-x');T.close=await p.waitForSelector('#lbcPhone',{state:'hidden',timeout:3000}).then(()=>true,()=>false);
  Object.entries(T).forEach(([k,v])=>R[tag+'_'+k]=v);
  await p.close();
 }
 console.log(JSON.stringify(R),JSON.stringify(errs));
 await b.close();
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
