/* ---------- Traitement quotidien ---------- */
function extrasDay(){
 extRefresh();
 const e=s.v4.ext;
 for(const p of e.reno.projects){
  const c=round(renoRef(p.type)*.0006);
  p.carry=round(p.carry+c);
  if(!spend(c))s.taxDue=Math.min(LIMIT,s.taxDue+c);
 }
 for(const it of e.patents.items){
  if(patentStatus(it)==='expired'&&it.licences.length){
   it.licences=[];log('Brevet expiré',techs[it.tech][0]+' tombe dans le domaine public : les licences prennent fin.','info');
  }
  it.licences=it.licences.filter(l=>{
   if(!licenceActive(l)){log('Licence terminée',techs[it.tech][0]+' · '+licenceTiers[l.tier][0]+'. Tu peux la renégocier.','info');return false;}
   if(l.tier===2){
    const r=s.rivals[l.rival];
    if(!r||r.failed){log('Licence résiliée',techs[it.tech][0]+' : le concurrent licencié a disparu.','info');return false;}
   }
   return true;
  });
  if(patentStatus(it)!=='granted')continue;
  for(const l of it.licences){
   const pay=royaltyDay(it.tech,l.tier);
   give(pay);e.patents.earned=Math.min(1e18,e.patents.earned+pay);
   journal('Royalties',pay,techs[it.tech][0]+' · '+licenceTiers[l.tier][0]);
   if(l.tier===2){const r=s.rivals[l.rival];r.biz=clip(r.biz*1.0012+pay*3,0,LIMIT);} /* le licencié concurrent progresse de ~0,12 % par jour */
  }
 }
 const left=[];
 for(const k of e.angel.stakes){
  if(k.end>s.t){left.push(k);continue;}
  const payout=round(k.amount*k.mult), gain=round(payout-k.amount);
  transferIn(payout);
  if(gain>0){s.stats.earned=Math.min(LIMIT,s.stats.earned+gain);e.angel.wins++;}else e.angel.losses++;
  e.angel.realized=round(e.angel.realized+gain);
  journal('Sortie de participation',payout,k.name);
  const text={fail:['Start-up en faillite',k.name+' dépose le bilan : '+compact(k.amount)+' perdus.','bad'],
   zombie:['Sortie décevante',k.name+' est revendue '+compact(payout)+' (×'+k.mult.toFixed(2)+').','info'],
   acq:['Rachat de participation',k.name+' est rachetée : '+compact(payout)+' (×'+k.mult.toFixed(1)+').','good'],
   ipo:['Introduction en bourse',k.name+' entre en Bourse : '+compact(payout)+' (×'+k.mult.toFixed(1)+').','good'],
   mega:['Licorne',k.name+' devient une licorne : '+compact(payout)+' (×'+k.mult.toFixed(0)+').','good']}[k.kind];
  log(text[0]+' · '+k.name,text[1],text[2]);
  extNotice(text[0]+' · '+text[1],text[2]);
 }
 e.angel.stakes=left;
}

onDay(extrasDay);
