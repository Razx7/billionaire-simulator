/* ---------- Boucle quotidienne ---------- */
function aiDaily(){
 ensureX5();
 const e=s.v4.x5;
 if(!e.id.founded)return;
 const day=Math.floor(s.t/DAY), F=aiFront();
 aiSupplyTick(e);
 /* régulation : un tirage par trimestre à partir de la 2e année */
 const qb=Math.floor(s.t/AI_Q);
 if(e.regB!==qb){
  e.regB=qb;
  if(qb>=4&&aiH(700,qb,1)<Math.min(.4,.08+.05*aiYears())*(e.x.lobby.until>s.t?1-.3*e.x.lobby.lvl:1)){
   const type=Math.floor(aiH(701,qb,2)*4);
   if(!e.regs.some(r=>r.type===type&&r.until>s.t)){
    e.regs.unshift({type,until:s.t+AI_REG[type][1]*DAY,complied:0,fee:0,b:qb});if(e.regs.length>8)e.regs.length=8;
    aiLog('Nouvelle régulation',AI_REG[type][0]+' : en vigueur pendant '+aiDays(AI_REG[type][1]*DAY)+'.','bad');
   }
  }
 }
 /* pannes */
 const heat=aiHeat(), eng=aiEng(e);
 for(const d of e.dcs){
  if(!aiReady(d)||d.down>s.t)continue;
  const c=countries[d.country];
  const p=.0006*(1+(1-c.stable)*4)*(d.cool===0?(heat?8:1.3):d.cool===1?1:.9)*(1.8-.8*eng)*(d.contract===2?1.2:1);
  if(aiH(730+d.id,day,1)<p){
   const days=5+Math.floor(aiH(731+d.id,day,2)*20), repair=round(d.cost*(.01+.02*aiH(732+d.id,day,3)));
   d.down=s.t+days*DAY;e.stats.outages++;e.fin.arrears=round(e.fin.arrears+repair);
   aiLog('Panne de data center',AI_TIERS[d.tier][0]+' · '+place(d.country).name+(heat&&d.cool===0?' (canicule)':'')+' : hors service '+days+' j, réparation '+compact(repair)+'.','bad');
  }
 }
 /* calcul */
 const cmp=aiCompute();
 /* coûts */
 const cost=aiDailyCost();
 const paid=Math.min(s.cash,cost);
 if(paid>0)spend(paid);
 if(cost>paid){e.fin.arrears=round(e.fin.arrears+cost-paid);e.fin.starved++;if(e.fin.starved===1)aiLog('Trésorerie insuffisante','Les coûts du laboratoire ne sont plus couverts : la puissance de calcul est réduite de moitié.','bad');}
 else e.fin.starved=0;
 e.fin.cost=cost;e.fin.lifeCost=round(e.fin.lifeCost+cost);
 /* entraînement */
 const run=e.models.find(m=>m.id===e.run&&m.status==='train');
 if(run&&cmp.train>0){
  run.prog=Math.min(1,run.prog+cmp.train*aiTrainEff(e)/run.C);
  while(run.prog>=run.nextCp*.1&&run.nextCp<=10){
   const k=run.nextCp;run.nextCp++;
   if(k<10&&aiH(750+run.id,k,1)<.12*(1.6-.8*eng)){run.prog=Math.max(0,run.prog-.08);run.setbacks++;e.stats.diverged++;aiLog('Instabilité d’entraînement',run.name+' : divergence détectée, retour au point de contrôle (−8 %).','bad');}
  }
  if(run.prog>=1){
   run.prog=1;run.endT=s.t;e.run=0;e.stats.trained++;
   let q=aiRunQ(run,e);
   if(aiH(761+run.id,2,1)<.12*(1-Math.min(1,e.talent.res/20))){q*=.85;run.regress=1;}
   run.q=Math.min(99,q);run.est=clip(run.q+(aiH(762+run.id,3,1)-.5)*8,0,100);run.status='eval';
   aiLog('Entraînement terminé',run.name+' : qualité estimée '+Math.round(run.est)+(run.regress?' (régression détectée)':'')+'. À toi de décider : publier ou garder en recherche.','good');
  }
 }
 /* revenus : les dettes fournisseurs se remboursent d'abord sur la trésorerie si elle est confortable */
 if(e.fin.arrears>0&&s.cash>e.fin.arrears*1.5){const pay=e.fin.arrears;spend(pay);e.fin.arrears=0;}
 const live=aiLive(e);
 const B=aiB2B(e,cmp);if(B.pen>0)e.fin.arrears=round(e.fin.arrears+B.pen);
 const M=aiMarket(e,F,B.rem);
 let rev=B.rev+M.rev, label=live?live.name:'Revente de calcul';
 for(const r of M.rows)if(r.m)r.m.revenue=round(r.m.revenue+r.D*M.ratio*r.price);
 if(live)e.rep=clip(e.rep+(live.q>F+3?.04:live.q<F-8?-.05:0),0,100);
 /* le calcul qui reste inutilisé (clients non servis, entraînement à l'arrêt) est revendu à 30 % du prix, pour la part que tu possèdes */
 const idle=Math.max(0,B.rem-M.used)+(run&&run.status==='train'?0:cmp.train);
 const resale=idle*(cmp.own/Math.max(1,cmp.uc))*aiPrice()*.3;
 e.fin.resale=resale;rev+=resale;
 if(e.fin.arrears>0){const pay=Math.min(rev,e.fin.arrears);e.fin.arrears=round(e.fin.arrears-pay);rev-=pay;}
 if(rev>0){give(rev);journal('Revenus IA',round(rev),label);}
 if(!live&&rev<=0&&e.fin.arrears>0&&s.cash>e.fin.arrears*2){const pay=Math.min(s.cash,e.fin.arrears);spend(pay);e.fin.arrears=round(e.fin.arrears-pay);}
 e.fin.rev=rev;e.fin.lifeRev=round(e.fin.lifeRev+rev);e.fin.ema=e.fin.ema?e.fin.ema*.95+rev*.05:rev;
 /* risques : débauchage, fuite, procès */
 if(e.talent.res>0){
  const pp=.0025*Math.pow(Math.max(.4,1/AI_PAY[e.talent.pay][1]),2.5)*(e.models.some(m=>m.status==='live'&&m.open)?.5:1);
  if(aiH(770,day,1)<pp){const n=e.talent.res>20?2:1;e.talent.res-=n;e.stats.poached+=n;aiLog('Chercheurs débauchés',n+' chercheur'+(n>1?'s':'')+' rejoint'+(n>1?'nt':'')+' '+AI_RIV[Math.floor(aiH(771,day,2)*5)]+'. Relève ton niveau de rémunération pour limiter les départs.','bad');}
 }
 const bp=.00035*(1.9-.55*e.talent.sec);
 if(e.dcs.length&&aiH(780,day,1)<bp){
  const fine=round(Math.max(100000,rev*20));
  e.stats.breaches++;e.rep=Math.max(0,e.rep-8);e.leakUntil=s.t+90*DAY;e.fin.arrears=round(e.fin.arrears+fine);
  aiLog('Fuite de données',live?'Poids du modèle copiés : revenus −25 % pendant 90 jours, amende '+compact(fine)+'.':'Amende '+compact(fine)+'.','bad');
 }
 for(const lm of e.models.filter(m=>m.status==='live')){
  const reg=aiRegActive(0)&&!aiRegActive(0).complied, lp=(reg?.004:.0006)*lm.web*AI_LINE_LAW[lm.line];
  if(lm.web>0&&aiH(790+(lm.line?lm.id*3:0),day,1)<lp){
   const fine=round(150000+rev*(25+35*aiH(791,day,2)));
   e.stats.lawsuits++;e.rep=Math.max(0,e.rep-3);e.fin.arrears=round(e.fin.arrears+fine);
   aiLog('Procès sur les données',lm.name+' : données web contestées, amende '+compact(fine)+'.','bad');
   break;
  }
 }
 e.fin.dirty=cmp.dirty;
 aiXDaily(e,cmp,F);
 if(day%15===0){e.hist.push([s.t,live?live.q:0,F,e.fin.rev,cost,cmp.uc,cmp.chips].map(x=>Number.isFinite(x)?Math.max(0,x):0));if(e.hist.length>150)e.hist.shift();}
 aiSynRefresh();
}
function extrasDay5(){aiDaily();}

onDay(extrasDay5);
