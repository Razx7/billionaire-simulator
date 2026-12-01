/* ---------- Actions ---------- */
Object.assign(actions,{
 rivalCounter:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id);
  if(k<0)throw Error('Cette attaque est déjà terminée.');
  const ev=e.events[k];
  if(ev.kind==='offer')throw Error('Une offre de rachat s’accepte ou se refuse.');
  requireCash(ev.amount);
  if(ev.kind==='poach'){
   const b=s.businesses[ev.biz];
   if(b&&b.staff.length){const em=b.staff[Math.min(ev.emp,b.staff.length-1)];em.raise=Math.min(5,em.raise+1);}
   log('Contre-offre acceptée','Ton employé reste, avec une augmentation.','good');
  }else{
   const r=s.rivals[ev.rival];if(r&&!r.failed)r.biz=Math.max(0,r.biz*.985);
   log('Riposte réussie','La campagne de riposte met fin à la guerre des prix.','good');
  }
  e.events.splice(k,1);e.won++;
 },
 rivalAccept:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id&&v.kind==='offer');
  if(k<0)throw Error('Cette offre n’est plus valable.');
  const ev=e.events[k], b=s.businesses[ev.biz];
  if(!b)throw Error('Cette société n’existe plus.');
  const gain=ev.amount-businessValue(b,ev.biz), net=round(ev.amount-b.office.loan);
  if(net>=0)transferIn(net);else if(!spend(-net))s.taxDue=Math.min(LIMIT,s.taxDue-net);
  if(gain>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+gain);
  const r=s.rivals[ev.rival];if(r&&!r.failed){r.biz=clip(r.biz+ev.amount*.9,0,LIMIT);r.cash=Math.max(0,r.cash-ev.amount*.5);}
  const label=businessName(b,ev.biz);
  s.businesses[ev.biz]=null;e.events.splice(k,1);
  journal('Cession de société',ev.amount,label);
  log('Société cédée',label+' est vendue '+compact(ev.amount)+' à '+rivalName(ev.rival)+'.','good');
 },
 rivalDismiss:id=>{
  ensureX2();
  const e=s.v4.x2.rivalry, k=e.events.findIndex(v=>v.id===id&&v.kind==='offer');
  if(k>=0)e.events.splice(k,1);
 },
 tenderSign:(k,bucket)=>{
  x2Refresh();
  const e=s.v4.x2.tenders;
  if(bucket!==e.bucket)throw Error('Les appels d’offres viennent d’être renouvelés. Vérifie les nouveaux marchés.');
  if(!Number.isInteger(k)||k<0||k>=TENDER_COUNT)throw Error('Marché introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà répondu à ce marché.');
  if(e.contracts.length>=TENDER_MAX)throw Error('Tu exécutes déjà '+TENDER_MAX+' marchés publics.');
  const t=tenderOffer(k), i=Math.floor(Number(val('tenderCo'+k)));
  if(!tenderEligible(t).includes(i))throw Error('Choisis une société éligible.');
  const b=s.businesses[i], v=businessValue(b,i);
  e.contracts.push({i,sector:t.sector,start:s.t,end:s.t+t.dur,reward:round(v*t.rewardPct),penalty:round(v*t.penPct),bad:0});
  e.taken.push(k);
  log('Marché public signé',companies[i].name+' · '+tenderTitles[t.sector]+' · '+secondsLabel(t.dur)+'.','info');
 },
 grantClaim:i=>{
  x2Refresh();
  const g=grantStatus(i);
  if(!g.ok)throw Error('Conditions non remplies : '+g.need+'.');
  if(g.wait>0)throw Error('Prochaine demande possible dans '+secondsLabel(g.wait)+'.');
  transferIn(g.amount);s.stats.earned=Math.min(LIMIT,s.stats.earned+g.amount);
  s.v4.x2.tenders.grants[i]=s.t;
  journal('Subvention',g.amount,g.name);log('Subvention obtenue',g.name+' · '+compact(g.amount)+'.','good');
 },
 marginOpen:()=>{
  x2Refresh();
  const e=s.v4.x2.margin;
  const i=Math.floor(Number(val('marginAsset'))), side=val('marginSide'), amount=round(Number(val('marginAmount'))), lev=Number(val('marginLev'));
  if(!Number.isInteger(i)||i<0||i>=assets.length||assets[i].kind==='bond'||!projectAvailable(i))throw Error('Choisis un actif négociable.');
  if(!['long','short'].includes(side))throw Error('Choisis une direction.');
  if(!Number.isFinite(amount)||amount<100)throw Error('Garantie minimale : 100 €.');
  if(![2,3,5].includes(lev))throw Error('Levier invalide.');
  if(e.positions.length>=MARGIN_MAX)throw Error('Tu as déjà '+MARGIN_MAX+' positions ouvertes.');
  const notional=amount*lev;
  if(notional>Math.max(5000,worth()*.5))throw Error('Exposition trop élevée : '+compact(Math.max(5000,worth()*.5))+' au maximum par position.');
  const exposed=sum(e.positions,q=>q.qty*s.market[q.i].price);
  if(exposed+notional>Math.max(5000,worth()))throw Error('Exposition totale limitée à ton patrimoine : il te reste '+compact(Math.max(0,Math.max(5000,worth())-exposed))+' d’exposition.');
  const fee=round(notional*tradeFee(i)), price=s.market[i].price, qty=Math.round(notional/price*1e4)/1e4;
  if(qty<=0)throw Error('Position trop petite.');
  requireCash(amount+fee);
  e.positions.push({side,i,qty,entry:price,collateral:amount,debt:side==='long'?round(notional-amount):0,fees:0,start:s.t,warned:false});
  s.stats.trades++;
  log(side==='long'?'Position à l’achat':'Vente à découvert',assetName(i)+' · exposition '+compact(notional)+' (levier ×'+lev+').','info');
 },
 marginClose:idx=>{
  ensureX2();
  const e=s.v4.x2.margin, p=e.positions[idx];
  if(!p)throw Error('Position introuvable.');
  const m=marginMetrics(p), payout=Math.max(0,round(m.equity-m.value*tradeFee(p.i))), pnl=round(payout-p.collateral);
  transferIn(payout);if(pnl>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+pnl);
  e.realized=round(e.realized+pnl);e.closed++;e.positions.splice(idx,1);
  journal('Clôture de position',payout,assetName(p.i));
  log(pnl>=0?'Position clôturée':'Position clôturée à perte',assetName(p.i)+' · '+(pnl>=0?'+':'')+compact(pnl)+'.',pnl>=0?'good':'bad');
 },
 auctionBid:(k,bucket)=>{
  x2Refresh();
  const e=s.v4.x2.art;
  if(bucket!==e.bucket)throw Error('La vente vient de se terminer. Vérifie les nouveaux lots.');
  if(!Number.isInteger(k)||k<0||k>=ART_LOTS)throw Error('Lot introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà enchéri sur ce lot.');
  if(e.items.length>=ART_MAX)throw Error('Ta collection compte déjà '+ART_MAX+' œuvres. Vends-en une.');
  const maxBid=round(Number(val('bid'+k)));
  if(!Number.isFinite(maxBid)||maxBid<=0)throw Error('Saisis une enchère maximale.');
  const lot=artLot(k);
  if(maxBid<=lot.lim){
   e.taken.push(k);
   log('Lot perdu',lot.title+' est adjugé à un autre enchérisseur.','info');
   throw Error('Surenchéri : « '+lot.title+' » part à un autre enchérisseur.');
  }
  const price=Math.min(maxBid,round(lot.lim*1.05)), cost=round(price*(1+ART_PREMIUM));
  if(s.cash<cost)throw Error('Fonds insuffisants : prix d’adjudication '+compact(price)+' + frais de vente '+compact(cost-price)+'.');
  requireCash(cost);
  e.taken.push(k);
  e.items.push({name:lot.title,artist:lot.artist,paid:cost,value0:round(lot.v),start:s.t});
  log('Œuvre adjugée',lot.title+' · '+lot.artist+' · '+compact(cost)+' frais compris.','good');
 },
 artSell:i=>{
  ensureX2();
  const e=s.v4.x2.art, it=e.items[i];
  if(!it)throw Error('Œuvre introuvable.');
  if(s.t-it.start<ART_HOLD)throw Error('Période de détention : revends dans '+secondsLabel(ART_HOLD-(s.t-it.start))+'.');
  const net=artNet(it), pnl=round(net-it.paid);
  transferIn(net);if(pnl>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+pnl);
  e.realized=round(e.realized+pnl);e.items.splice(i,1);
  journal('Vente d’œuvre',net,it.name);log(pnl>=0?'Œuvre revendue':'Œuvre revendue à perte',it.name+' · '+(pnl>=0?'+':'')+compact(pnl)+'.',pnl>=0?'good':'bad');
 },
 mediaLaunch:t=>{
  ensureX2();x2Refresh();
  const e=s.v4.x2.media;
  if(!mediaTypes[t])throw Error('Type de média inconnu.');
  if(e.channels.length>=MEDIA_MAX)throw Error('Tu as déjà '+MEDIA_MAX+' médias.');
  const cost=mediaLaunchCost(t);
  requireCash(cost);
  e.channels.push({type:t,level:1,audience:3,invested:cost,start:s.t,content:1,sponsor:-1,sponsorEnd:0,sponsorBad:0});
  log('Média lancé',mediaTypes[t][0]+' · investissement '+compact(cost)+'.','info');
 },
 mediaUpgrade:i=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i];
  if(!c)throw Error('Média introuvable.');
  if(c.level>=5)throw Error('Niveau maximal atteint.');
  const cost=mediaUpgradeCost(c);
  requireCash(cost);c.level++;c.invested=round(c.invested+cost);
  log('Média amélioré',mediaTypes[c.type][0]+' passe au niveau '+c.level+'.','info');
 },
 mediaContent:i=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i];
  if(!c)throw Error('Média introuvable.');
  c.content=(c.content+1)%4;
 },
 mediaSponsor:(i,j)=>{
  ensureX2();
  const c=s.v4.x2.media.channels[i], sp=mediaSponsors[j];
  if(!c||!sp)throw Error('Contrat introuvable.');
  if(c.sponsor>=0&&c.sponsorEnd>s.t)throw Error('Un sponsor est déjà engagé sur ce média.');
  const rep=groupRep();
  if(c.audience<sp[2])throw Error('Audience insuffisante : '+sp[2]+' k abonnés requis.');
  if(rep<sp[3])throw Error('Réputation insuffisante : '+sp[3]+' requise (actuelle '+Math.round(rep)+').');
  c.sponsor=j;c.sponsorEnd=s.t+SPONSOR_TERM;c.sponsorBad=0;
  const bonus=mediaRevenueDay(c,rep)*10;
  give(bonus);journal('Signature de sponsoring',bonus,sp[0]+' · '+mediaTypes[c.type][0]);
  log('Sponsor signé',sp[0]+' · '+mediaTypes[c.type][0]+' · prime '+compact(bonus)+'.','good');
 },
 mediaClose:i=>{
  ensureX2();
  const e=s.v4.x2.media, c=e.channels[i];
  if(!c)throw Error('Média introuvable.');
  if(!confirmOp('Fermer ce média ? Tu récupères 40 % de l’investissement.'))return;
  const back=round(c.invested*.4);
  transferIn(back);journal('Fermeture de média',back,mediaTypes[c.type][0]);
  e.channels.splice(i,1);
  if(e.crisis)e.crisis=null;
 },
 mediaCrisis:()=>{
  ensureX2();
  const e=s.v4.x2.media, cr=e.crisis;
  if(!cr||cr.until<=s.t)throw Error('Aucune crise à gérer.');
  const c=e.channels[cr.channel];
  if(!c){e.crisis=null;return;}
  requireCash(cr.cost);
  c.audience=Math.max(c.audience,cr.before*.92);e.crisis=null;
  log('Crise maîtrisée','Le communiqué limite la perte d’audience à 8 %.','good');
 }
});
