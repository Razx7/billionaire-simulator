const { chromium } = require('playwright');
(async()=>{
 const f=process.argv[2]; const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,120))});
 await p.goto('file://'+f); await p.waitForSelector('html[data-ready]'); await p.waitForFunction(()=>idbSettled);
 await p.evaluate(()=>{
  s=fresh(); s.seed=9; s.cash=6e7; s.profile={...s.profile,name:'Camille'}; session=true; s.paused=true; applyTheme('slate'); ensureV4();
  for(let i=0;i<16;i++){try{buyBusiness(i)}catch(e){}} for(let i=0;i<16;i++)if(s.businesses[i])s.businesses[i].level=4;
  for(let i=0;i<8;i++){try{actions.hire(i,1);actions.hire(i,2)}catch(e){}} for(let i=0;i<8;i++)s.tech[i]=true;
  s.paused=false; for(let i=0;i<3000;i++)step(true); s.paused=true; s.cash=6e7; x2Refresh(); save();
 });
 // ouvrir une position avec de vrais champs de formulaire
 await p.evaluate(()=>navigate(tabIndex('margin')));
 await p.selectOption('#marginAsset',{index:2}); await p.selectOption('#marginSide','long'); await p.selectOption('#marginLev','3'); await p.fill('#marginAmount','200000');
 await p.click('button[data-action="marginOpen"]'); await p.waitForTimeout(250);
 console.log('après clic marge:',await p.evaluate(()=>({positions:s.v4.x2.margin.positions.length,toast:document.getElementById('toast-stack').textContent.slice(0,80)})));
 await p.evaluate(()=>{ document.getElementById('toast-stack').innerHTML=''; }); await p.screenshot({path:'ui/x-margin.png'});
 // enchère avec un vrai champ
 await p.evaluate(()=>navigate(tabIndex('auction'))); await p.fill('#bid1','100'); await p.click('button[data-action="auctionBid"]:not([disabled]) >> nth=1'); await p.waitForTimeout(250);
 console.log('après clic enchère:',await p.evaluate(()=>({taken:s.v4.x2.art.taken,items:s.v4.x2.art.items.length})));
 await p.evaluate(()=>{ document.getElementById('toast-stack').innerHTML='';x2Refresh();const e=s.v4.x2.art;actions.mediaLaunch(0);actions.mediaLaunch(2);s.v4.x2.media.channels.forEach(c=>c.audience=90);});
 // marchés publics : signer via l'interface si un appel est accessible
 const tender=await p.evaluate(()=>{ for(let tb=0;tb<60;tb++){ s.t=Math.max(s.t,0); const T=s.v4.x2.tenders; const target=(Math.floor(s.t/900)+1)*900+3; s.t=target; x2Refresh(); for(let k=0;k<3;k++){ if(tenderEligible(tenderOffer(k)).length) return {k,bucket:T.bucket}; } } return null; });
 await p.evaluate(()=>navigate(tabIndex('tenders'))); await p.waitForTimeout(200);
 if(tender){ await p.click('button[data-action="tenderSign"][data-i="'+tender.k+'"]'); await p.waitForTimeout(200); }
 console.log('marché signé:',tender&&await p.evaluate(()=>s.v4.x2.tenders.contracts.length));
 // rivalité : forcer une guerre et une offre
 await p.evaluate(()=>{ const rv=s.v4.x2.rivalry; const sec=companies[0].sector; rv.events=[{id:501,kind:'war',rival:3,biz:0,sector:sec,born:s.t,until:s.t+800,amount:9000,emp:0},{id:502,kind:'offer',rival:4,biz:1,sector:companies[1].sector,born:s.t,until:s.t+280,amount:Math.round(businessValue(s.businesses[1],1)*1.2),emp:0},{id:503,kind:'poach',rival:6,biz:2,sector:companies[2].sector,born:s.t,until:s.t+200,amount:4000,emp:0}]; });
 // cohérence rendu incrémental / rendu complet sur les 5 pages
 const mism=await p.evaluate(()=>{ const norm=h=>h.replace(/ (width|height|style)="[^"]*"/g,''); const bad=[]; for(const id of ['rivalry','tenders','margin','auction','media']){ navigate(tabIndex(id)); for(let i=0;i<40;i++)step(true); render(true); const d=document.createElement('div'); d.innerHTML=hubNav()+pages[id](); if(norm(d.innerHTML)!==norm(document.getElementById('view').innerHTML))bad.push(id);} return bad; });
 console.log('rendu incrémental ≠ complet:',mism.length?mism:'aucune différence');
 for(const id of ['rivalry','tenders','margin','auction','media']){
  await p.evaluate(id=>{navigate(tabIndex(id));window.scrollTo(0,0);document.getElementById('toast-stack').innerHTML='';},id); await p.waitForTimeout(350); await p.screenshot({path:'ui/x-'+id+'.png'});
 }
 console.log('errors:',errs.length?errs.join('\n'):'none'); await b.close();
})();
