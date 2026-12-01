/* ---------- Marchés publics & subventions ---------- */
const TENDER_BUCKET=900, TENDER_COUNT=3, TENDER_MAX=3, GRANT_COOLDOWN=1800;
const tenderTitles=['Approvisionnement des collectivités','Délégation de service public','Fourniture d’équipements publics','Plateforme numérique d’État','Partenariat de financement public','Réseau énergétique territorial','Programme de transport régional','Marché hospitalier'];
function tenderOffer(k){
 const e=s.v4.x2.tenders, h=n=>hash32(x2Salt()+53,e.bucket,k*11+n);
 const pool=e.pool;
 return {k,sector:pool.length&&h(6)<.75?pool[Math.floor(h(1)*pool.length)]:Math.floor(h(1)*8),minLevel:2+Math.floor(h(2)*5),dur:Math.round(900+h(3)*1500),rewardPct:.10+.12*h(4),penPct:.06+.06*h(5)};
}
const tenderEligible=t=>s.businesses.map((b,i)=>b?i:-1).filter(i=>i>=0&&companies[i].sector===t.sector&&s.businesses[i].level>=t.minLevel&&!s.v4.x2.tenders.contracts.some(c=>c.i===i));
function grantStatus(i){
 const w=worth(), owned=s.businesses.filter(Boolean).length, techDone=s.tech.filter(Boolean).length, staff=employeeCount();
 const wait=Math.max(0,s.v4.x2.tenders.grants[i]+GRANT_COOLDOWN-s.t);
 if(i===0)return {name:'Subvention verte',need:'Score ESG de 70 et deux sociétés',have:Math.round(s.v4.esg)+' / 70 ESG · '+owned+' société(s)',ok:s.v4.esg>=70&&owned>=2,amount:round(Math.max(1500,w*.003)),wait};
 if(i===1)return {name:'Aide à l’innovation',need:'Cinq technologies terminées',have:techDone+' / 5',ok:techDone>=5,amount:round(Math.min(w*.01,Math.max(1500,sum(techs,(t,k)=>s.tech[k]?t[1]:0)*.02))),wait};
 return {name:'Aide à l’emploi',need:'Huit employés',have:staff+' / 8',ok:staff>=8,amount:round(staff*Math.max(200,w*.0002)),wait};
}
function tendersDaily(){
 const e=s.v4.x2.tenders, left=[];
 for(const c of e.contracts){
  const b=s.businesses[c.i], name=companies[c.i].name;
  let fail='';
  if(!b)fail='la société n’existe plus';
  else{
   if(businessFinance(b,c.i).net<0)c.bad++;
   if(c.bad>=3)fail='trois jours de pertes';
  }
  if(fail){
   if(!spend(c.penalty))s.taxDue=Math.min(LIMIT,s.taxDue+c.penalty);
   e.failed++;journal('Pénalité de marché public',-c.penalty,name);
   rivalLog('Marché public échoué',name+' : '+fail+', pénalité '+compact(c.penalty)+'.','bad');
  }else if(c.end<=s.t){
   transferIn(c.reward);s.stats.earned=Math.min(LIMIT,s.stats.earned+c.reward);
   e.done++;e.earned=Math.min(1e18,e.earned+c.reward);journal('Marché public',c.reward,name);
   extNotice('Marché public réussi · '+name+' : '+compact(c.reward)+'.','good');log('Marché public réussi',name+' · '+compact(c.reward)+'.','good');
  }else left.push(c);
 }
 e.contracts=left;
}

