/* ---------- Actions ---------- */
Object.assign(actions,{
 renoBuy:(k,bucket)=>{
  extRefresh();
  const e=s.v4.ext.reno;
  if(bucket!==e.bucket)throw Error('Les annonces viennent d’être renouvelées. Vérifie les nouvelles offres.');
  if(!Number.isInteger(k)||k<0||k>=RENO_LISTINGS)throw Error('Annonce introuvable.');
  if(e.taken.includes(k))throw Error('Cette annonce n’est plus disponible.');
  const sn=renoSniped(k);if(sn)throw Error(sn.by+' vient d’acheter ce bien.');
  if(e.projects.length>=RENO_SLOTS)throw Error('Tous tes chantiers sont occupés ('+RENO_SLOTS+' maximum). Revends un bien terminé.');
  const l=renoListing(k);
  requireCash(l.total);
  e.taken.push(k);
  e.projects.push({type:l.type,paid:l.ask+l.fee,works:l.works,start:s.t,end:s.t+l.dur,cond:l.cond,luck:Math.round(l.luck*1e4)/1e4,carry:0});
  log('Chantier lancé',properties[l.type][0]+' acheté '+compact(l.ask)+' · travaux '+compact(l.works)+' · '+secondsLabel(l.dur)+'.','info');
 },
 renoSell:i=>{
  ensureExt();
  const e=s.v4.ext.reno,p=e.projects[i];
  if(!p)throw Error('Chantier introuvable.');
  if(p.end>s.t)throw Error('Les travaux ne sont pas terminés.');
  const net=renoNet(p), profit=round(net-(p.paid+p.works+p.carry));
  transferIn(net);
  if(profit>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+profit);
  e.sold++;e.profit=round(e.profit+profit);e.projects.splice(i,1);
  journal('Revente immobilière',net,properties[p.type][0]);
  log(profit>=0?'Revente réussie':'Revente à perte',properties[p.type][0]+' · '+(profit>=0?'+':'')+compact(profit)+(p.luck<.9?' (vices cachés)':'')+'.',profit>=0?'good':'bad');
 },
 patentFile:i=>{
  extRefresh();
  if(!Number.isInteger(i)||i<0||i>=techs.length||!s.tech[i])throw Error('Termine d’abord cette recherche.');
  const it=patentItem(i),st=patentStatus(it);
  if(st==='review'||st==='granted')throw Error('Ce brevet est déjà déposé.');
  const fee=round(techs[i][1]*PATENT_FEE*(it?PATENT_RENEW:1));
  requireCash(fee);
  const next={tech:i,ready:s.t+(it?0:PATENT_REVIEW),expires:s.t+(it?0:PATENT_REVIEW)+PATENT_TERM,licences:[]};
  if(it)Object.assign(it,next);else s.v4.ext.patents.items.push(next);
  log(it?'Brevet renouvelé':'Brevet déposé',techs[i][0]+(it?' · protégé '+secondsLabel(PATENT_TERM)+'.':' · examen en cours ('+secondsLabel(PATENT_REVIEW)+').'),'info');
 },
 patentLicense:(i,j)=>{
  extRefresh();
  const it=patentItem(i);
  if(patentStatus(it)!=='granted')throw Error('Le brevet n’est pas encore délivré.');
  if(!licenceTiers[j])throw Error('Licencié inconnu.');
  if(it.licences.some(l=>l.tier===j&&licenceActive(l)))throw Error('Cette licence est déjà active.');
  if(it.expires-s.t<LICENCE_MIN_LEFT)throw Error('Le brevet expire trop tôt : renouvelle-le d’abord.');
  let rival=-1;
  if(j===2){rival=patentLeader();if(rival<0)throw Error('Aucun concurrent disponible.');}
  const bonus=royaltyDay(i,j)*10;
  give(bonus);journal('Signature de licence',bonus,techs[i][0]+' · '+licenceTiers[j][0]);
  it.licences=it.licences.filter(l=>l.tier!==j);
  it.licences.push({tier:j,rival,end:Math.min(it.expires,s.t+LICENCE_TERM)});
  log('Licence signée',techs[i][0]+' · '+licenceTiers[j][0]+(rival>=0?' ('+rivalName(rival)+')':'')+' · prime '+compact(bonus)+'.','good');
 },
 angelInvest:(k,bucket)=>{
  extRefresh();
  const e=s.v4.ext.angel;
  if(bucket!==e.bucket)throw Error('Les dossiers viennent d’être renouvelés. Vérifie les nouveaux projets.');
  if(!Number.isInteger(k)||k<0||k>=ANGEL_PITCHES)throw Error('Dossier introuvable.');
  if(e.taken.includes(k))throw Error('Tu as déjà tranché sur ce dossier.');
  if(e.stakes.length>=ANGEL_MAX)throw Error('Tu suis déjà '+ANGEL_MAX+' participations. Attends une sortie.');
  const p=angelPitch(k);
  requireCash(p.ask);
  e.taken.push(k);
  e.stakes.push({name:p.name,sector:p.sector,amount:p.ask,equity:p.equity,start:s.t,end:s.t+p.span,mult:p.mult,kind:p.kind});
  log('Participation acquise',p.name+' · '+compact(p.ask)+' pour '+p.equity+' % du capital.','info');
 }
});

