/* Tutoriel guidé : parcours complet de A à Z par de vrais clics (bulle + éléments éclairés), avance automatique quand l'action est faite,
   « Montre-moi » depuis une autre page, « Passer », relance depuis Paramètres, jamais affiché en test automatisé sans ?tuto=1,
   ancienne partie → terminé, assainissement + aller-retour de sauvegarde, rien d'écrit dans le DOM quand rien ne change, téléphone. */
const { chromium } = require('playwright');
(async()=>{
 const url=(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch(),errs=[],R={},info={};
 const open=async(q,vp)=>{const p=await b.newPage({viewport:vp||{width:1280,height:820}});p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url+q);await p.waitForSelector('html[data-ready]');
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.cash=0;session=true;s.profile.mode='normal';ensureV4();for(let k=0;k<DAY;k++)step();offlineRunning=false;s.paused=true;navigate(tabIndex('dashboard'));render(true);});
  await p.waitForTimeout(200);return p;};
 const bub=async p=>{for(let k=0;k<6&&await p.evaluate(()=>!!byId('moment'));k++){await p.evaluate(()=>{const m=byId('moment');if(m)m.click();});await p.waitForTimeout(450);}
  await p.evaluate(()=>tutSync());return bubRaw(p);};
 const bubRaw=p=>p.evaluate(()=>{const t=document.querySelector('#tut');return t&&!t.hidden?{h:t.querySelector('h3').textContent,spot:!t.querySelector('.tut-spot').hidden}:null;});
 const st=p=>p.evaluate(()=>s.v4.tut.st);
 const btn=async(p,label)=>{await bub(p);return p.click('#tut .tut-bub button:text-is("'+label+'")');};
 // 0. sans ?tuto=1 : jamais affiché en test automatisé
 let p=await open('');R.hiddenAuto=(await bub(p))===null&&await p.evaluate(()=>s.v4.tut.m===0);await p.close();
 // 1. parcours complet
 p=await open('?tuto=1');
 const w=await bub(p);R.welcome=!!w&&/tutoriel/.test(w.h)&&!w.spot;
 await btn(p,'Suivre le tutoriel');await p.waitForTimeout(100);
 let x=await bub(p);R.step1=x&&x.h==='Ton argent liquide'&&x.spot;
 R.spotOnBalance=await p.evaluate(()=>{const a=document.querySelector('#tut .tut-spot').getBoundingClientRect(),b=byId('balance').getBoundingClientRect();return Math.abs(a.left+6-b.left)<2&&Math.abs(a.width-12-b.width)<2;});
 R.clickThrough=await p.evaluate(()=>{const r=byId('pause').getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!el&&!!el.closest('#pause');});
 await btn(p,'Suivant');await btn(p,'Suivant');await p.waitForTimeout(80);
 // « Précédent » puis retour
 await btn(p,'Précédent');R.prev=(await st(p))===1;await btn(p,'Suivant');
 await btn(p,'Suivant');await p.waitForTimeout(80);
 x=await bub(p);R.hubStep=x.h==='Ouvre « Revenus »'&&x.spot;
 // l'élément éclairé est bien le bouton du menu : on clique dessus
 await p.click('[data-hub="income"]');await p.waitForTimeout(150);
 x=await bub(p);R.workStep=x.h==='Ouvre l’onglet « Travail »'&&x.spot;
 await p.click('.subnav [data-i="'+(await p.evaluate(()=>tabIndex('work')))+'"]');await p.waitForTimeout(150);
 x=await bub(p);R.autoAdvance=x.h==='Accepte un contrat';
 await p.click('#view [data-action="x6Accept"]:not([disabled])');await p.waitForTimeout(150);
 x=await bub(p);R.accept=x.h==='Le contrat avance tout seul';
 await btn(p,'Suivant');await p.waitForTimeout(80);
 x=await bub(p);R.autoStep=x.h==='Acceptation automatique'&&!(await p.$('#tut button:text-is("Suivant")'));
 // on laisse passer des jours de jeu jusqu'à la livraison, puis on active l'acceptation automatique
 await p.evaluate(()=>{offlineRunning=true;for(let k=0;k<DAY*15&&x6().exp<1;k++)step();offlineRunning=false;render(true);});
 await p.click('#view [data-action="x6Auto"]');await p.waitForTimeout(150);
 x=await bub(p);R.firmsHub=x.h==='Ouvre « Entreprises »';
 await p.evaluate(()=>{s.cash=0;x6().arrears=50;render(true);});
 // « Montre-moi » : on est sur Revenus, la cible est le menu (visible) → on clique le menu
 await p.click('[data-hub="firms"]');await p.waitForTimeout(150);
 x=await bub(p);R.catalogStep=x.h==='Ouvre le Catalogue'||x.h==='Crée ta première société';
 if(x.h==='Ouvre le Catalogue'){await p.click('.subnav [data-i="'+(await p.evaluate(()=>tabIndex('business')))+'"]');await p.waitForTimeout(150);}
 await p.waitForTimeout(150);x=await bub(p);R.firmStep=x.h==='Crée ta première société'&&x.spot;
 // coup de pouce : prix de la société la moins chère + dette de vie + 5 jours de frais de vie, une seule fois
 const g=await p.evaluate(()=>{const v=s.v4.tut,cost=companyCost(v.c,selectedCountry),f=tutFees(),b=document.querySelector('#view [data-action="firm"][data-i="'+v.c+'"][data-j="1"]');
  const sp=document.querySelector('#tut .tut-spot').getBoundingClientRect(),br=b&&b.getBoundingClientRect();
  return {g:v.g,a:v.a,cash:s.cash,need:cost+f.arrears+f.life,enabled:!!b&&!b.disabled,onIt:!!br&&Math.abs(sp.left+6-br.left)<2,txt:document.querySelector('#tut p').textContent,again:tutGift()};});
 R.gift=g.g===1&&g.a>0&&g.cash>=g.need-1&&g.cash<g.need+2&&g.enabled&&g.onIt&&/t’a versé/.test(g.txt)&&g.again===false;
 // bouton « Créer » grisé quand l'argent manque
 R.disabledNoCash=await p.evaluate(()=>{const c=s.cash;s.cash=0;render(true);const any=[...document.querySelectorAll('#view [data-action="firm"]')].every(b=>b.disabled);s.cash=c;render(true);return any;});
 await p.click('#view [data-action="firm"][data-i="'+(await p.evaluate(()=>s.v4.tut.c))+'"][data-j="1"]');await p.waitForTimeout(150);
 R.bought=await p.evaluate(()=>s.businesses.some(Boolean)&&s.cash>=0);
 x=await bub(p);R.ownedStep=x.h==='Ouvre « Mes sociétés »';
 await p.click('.subnav [data-i="'+(await p.evaluate(()=>tabIndex('owned')))+'"]');await p.waitForTimeout(150);
 x=await bub(p);R.reinvestStep=x.h==='Réinvestir en un clic'&&x.spot;
 await btn(p,'Suivant');await p.waitForTimeout(80);
 // retour au Pilotage par « Montre-moi » impossible ici (le menu est visible) : clic sur le menu
 await p.click('[data-hub="pilot"]');await p.waitForTimeout(150);
 x=await bub(p);R.decision=x.h==='Que faire ensuite ?';
 for(let k=0;k<4;k++){await btn(p,"Suivant");await p.waitForTimeout(60);}
 x=await bub(p);R.last=x.h==='À toi de jouer !'&&!x.spot;
 await btn(p,'Terminer');await p.waitForTimeout(80);R.finished=(await bub(p))===null&&await p.evaluate(()=>s.v4.tut.m===2);
 // 2. relance depuis Paramètres, « Montre-moi » depuis une autre page, puis « Quitter le tutoriel »
 await p.evaluate(()=>{navigate(tabIndex('settings'));render(true);});
 await p.click('#view [data-action="tutRestart"]');await p.waitForTimeout(100);
 R.restart=await p.evaluate(()=>s.v4.tut.m===1&&s.v4.tut.st===0&&tab==='dashboard');
 await p.evaluate(()=>{s.v4.tut.st=2;navigate(tabIndex('settings'));render(true);});await p.waitForTimeout(100);
 x=await bub(p);const hasShow=!!(await p.$('#tut button:text-is("Montre-moi")'));
 await btn(p,'Montre-moi');await p.waitForTimeout(150);x=await bub(p);
 R.showMe=hasShow&&await p.evaluate(()=>tab==='dashboard')&&x.spot;
 // aucune écriture dans le DOM quand rien ne change
 await p.waitForTimeout(1200);
 R.quiet=await p.evaluate(async()=>{const el=byId('tut');let n=0;window.__mut=[];const o=new MutationObserver(m=>{n+=m.length;m.forEach(x=>__mut.push(x.type+':'+(x.attributeName||'')+':'+(x.target.className||x.target.nodeName)));});o.observe(el,{subtree:true,childList:true,attributes:true,characterData:true});
  await new Promise(r=>setTimeout(r,1300));o.disconnect();return n===0;});
 info.mut=await p.evaluate(()=>[...new Set(__mut)].slice(0,8).join(' ; ')+' / '+__mut.length);
 await btn(p,'Quitter le tutoriel');await p.waitForTimeout(80);R.quit=(await bub(p))===null&&await p.evaluate(()=>s.v4.tut.m===2);
 // 3. sauvegarde : assainissement + aller-retour ; ancienne partie → terminé
 R.save=await p.evaluate(()=>{s.v4.tut={m:7,st:-3,x:1,g:5,a:-4,c:9999};ensureV4();const a=s.v4.tut.m===2&&s.v4.tut.st===0&&!('x' in s.v4.tut)&&s.v4.tut.g===1&&s.v4.tut.a===0&&s.v4.tut.c===companyCatalog.length-1;
  const back=validate(migrate(JSON.parse(JSON.stringify(s))));delete s.v4.tut;s.t=DAY*5;ensureV4();return a&&!!back&&s.v4.tut.m===2;});
 await p.close();
 // 4. téléphone : bulle en bas, projecteur sur la cible
 p=await open('?tuto=1',{width:390,height:780});
 await btn(p,'Suivre le tutoriel');await p.waitForTimeout(120);
 R.mobile=await p.evaluate(()=>{const b=document.querySelector('#tut .tut-bub').getBoundingClientRect();return b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&innerHeight-b.bottom<30;});
 if(process.argv[3])await p.screenshot({path:process.argv[3]});
 await p.close();
 // 5. parcours « joueur » : à chaque étape, clic souris au centre du projecteur (la cible doit être visible et non cachée par la bulle),
 //    sinon « Suivant » ; menu ≡ sur téléphone ; défilement automatique jusqu'à la cible. Ordinateur 1280×800 et téléphone 390×844.
 for(const [nm,vp,mob] of [['desk',{width:1280,height:800},false],['phone',{width:390,height:844},true],['small',{width:360,height:640},true]]){
  const ctx=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+url+'?tuto=1');await p.waitForSelector('html[data-ready]');
  await p.evaluate(()=>{offlineRunning=true;s=fresh();s.cash=0;session=true;s.profile.mode='normal';ensureV4();for(let k=0;k<DAY;k++)step();offlineRunning=false;s.paused=true;navigate(tabIndex('dashboard'));render(true);});
  await p.waitForTimeout(200);await btn(p,'Suivre le tutoriel');
  const bad=[];let guard=0;
  while(guard++<60){
   await p.waitForTimeout(700);x=await bub(p);if(!x)break;
   const S=await p.evaluate(()=>{const v=s.v4.tut,st=TUT_STEPS[v.st],sp=document.querySelector('#tut .tut-spot');
    if(sp.hidden)return {st:v.st,done:!!st.done,last:!!st.last};
    const r=sp.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,el=document.elementFromPoint(cx,cy);
    return {st:v.st,done:!!st.done,last:!!st.last,cx,cy,inView:r.top>=-8&&r.bottom<=innerHeight+8&&r.left>=-4&&r.right<=innerWidth+4,onBub:!!(el&&el.closest('#tut')),menu:typeof tutViaMenu!=="undefined"&&tutViaMenu};});
   if(S.last){await btn(p,'Terminer');continue;}
   if(S.cx!==undefined&&(!S.inView||S.onBub))bad.push(S.st+(S.onBub?':bulle':':horsEcran'));
   if(S.st===7)await p.evaluate(()=>{offlineRunning=true;for(let k=0;k<DAY*15&&x6().exp<1;k++)step();offlineRunning=false;render(true);});
   if(S.done&&S.cx!==undefined&&!S.onBub){await p.mouse.click(S.cx,S.cy);
    if(S.menu){await p.waitForTimeout(400);continue;}
    await p.waitForTimeout(400);if((await st(p))===S.st)bad.push(S.st+':bloqué');else continue;}
   if((await st(p))===S.st)await btn(p,S.done?'Passer l’étape':'Suivant');
  }
  R['play_'+nm]=bad.length===0&&await p.evaluate(()=>s.v4.tut.m===2&&s.businesses.some(Boolean)&&!!x6().auto);
  if(bad.length)info['play_'+nm]=bad.join(' ');
  await ctx.close();
 }
 console.log(JSON.stringify(R));console.log(JSON.stringify(info));console.log('errors',errs);
 const ok=Object.values(R).every(v=>v===true)&&!errs.length;
 await b.close();console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
