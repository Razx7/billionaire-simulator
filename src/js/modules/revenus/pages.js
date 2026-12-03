/* ---------- Interface ---------- */
const x6Days=d=>d<=0?'aujourd’hui':d===1?'1 jour':d+' jours';
const x6Risk=r=>r<.005?['Faible','good']:r<.009?['Moyen','']:['Élevé','bad'];
const x6Bar=(v,max,cls='')=>'<div class="x6bar '+cls+'" role="progressbar" aria-valuenow="'+Math.round(v)+'" aria-valuemax="'+Math.round(max)+'"><i style="width:'+Math.round(clip(v/max,0,1)*100)+'%"></i></div>';
function x6Estimates(){
 const x=x6(), pool=x6Pool(), cost=x6LifeCost(), heat=x6Heat();
 const rec=sum(x.invoices,i=>i.state==='wait'?i.amount:0), dis=sum(x.invoices,i=>i.state==='dispute'?i.amount:0);
 const tax=x6Tax(x.month.other);
 return {pool,cost,heat,rec,dis,tax,cover:cost>0?Math.floor(s.cash/Math.max(1,cost)):999,monthLeft:Math.max(0,30-(x6D()-x.month.start))};
}
function x6Banner(){
 const x=x6(), e=x6Estimates();
 return '<div class="x6strip" role="region" aria-label="Situation financière"><div><small>Trésorerie</small><strong>'+compact(s.cash)+'</strong></div>'
  +(x.arrears>0?'<div><small>Solde net</small><strong class="'+(s.cash-x.arrears<0?'bad':'')+'">'+compact(s.cash-x.arrears)+'</strong></div>':'')
  +'<div><small>Frais de vie / jour</small><strong class="bad">'+compact(e.cost)+'</strong></div>'
  +'<div><small>Autonomie</small><strong class="'+(e.cover<10?'bad':e.cover<30?'':'good')+'">'+(e.cover>=999?'∞':x6Days(e.cover))+'</strong></div>'
  +'<div><small>Impôt d’activité estimé</small><strong>'+compact(e.tax)+'</strong></div>'
  +'<div><small>Concurrence</small><strong>'+x6HeatLabel(e.heat)+'</strong></div>'
  +(x.arrears>0?'<div><small>Dette de vie</small><strong class="bad">'+compact(x.arrears)+'</strong></div>':'')+'<button data-action="go" data-i="'+tabIndex('income')+'" data-j="0">Centre des revenus</button></div>';
}
function incomePage(){
 const x=x6(), e=x6Estimates(), st=x6Status();
 const month=x.month, tot=month.gross-month.tax;
 const srcs=Object.entries(month.src).sort((a,b)=>b[1]-a[1]);
 const last=x.hist[0];
 const alerts=[];
 if(x.arrears>0)alerts.push(['bad','Dette de vie : '+compact(x.arrears)+'. Les intérêts courent à 0,1 % par jour et ta réputation baisse.']);
 if(e.cover<10)alerts.push(['bad','Trésorerie faible : '+x6Days(e.cover)+' de frais de vie couverts.']);
 if(x.energy<30)alerts.push(['bad','Énergie basse ('+Math.round(x.energy)+') : ta production et la qualité de tes livraisons chutent. Passe en régime « Repos ».']);
 const late=x.active.filter(c=>x6D()>c.due);
 if(late.length)alerts.push(['bad',late.length+' contrat'+(late.length>1?'s':'')+' en retard : pénalités de 2 % par jour.']);
 if(e.dis>0)alerts.push(['','Litiges en cours : '+compact(e.dis)+' à récupérer, probablement à 70 %.']);
 if(st.can)alerts.push(['good','Tu peux demander ta promotion au statut « '+X6_LV[x.lvl+1]+' ».']);
 if(e.heat>=1.9)alerts.push(['bad','Concurrence très forte : les offres disparaissent vite. Accepte-les sans attendre.']);
 if(!alerts.length)alerts.push(['good','Aucune alerte : tes finances sont saines.']);
 const bars=x.hist.slice().reverse().concat([{gross:month.gross,tax:month.tax,live:month.live,other:month.other,otherTax:month.otherTax,cur:1}]);
 const mx=Math.max(1,...bars.map(b=>Math.max(b.gross+b.other,b.live+b.tax+b.otherTax)));
 const chart='<div class="x6chart" role="img" aria-label="Revenus et charges des derniers mois">'+bars.map(b=>'<div class="x6col'+(b.cur?' cur':'')+'" title="Revenus '+compact(b.gross+b.other)+' · charges '+compact(b.live+b.tax+b.otherTax)+'"><div class="x6pair"><i class="inc" style="height:'+Math.round((b.gross+b.other)/mx*100)+'%"></i><i class="out" style="height:'+Math.round((b.live+b.tax+b.otherTax)/mx*100)+'%"></i></div><small>'+(b.cur?'En cours':'')+'</small></div>').join('')+'</div>';
 return heading('Centre des revenus','Ce que tu gagnes, ce qu’il te coûte de vivre, et ce que tu dois. Tout ce qui entre et sort est ici : carrière, activités annexes, frais de vie, impôts et créances.')
  +'<div class="tiles">'+tile('Statut',X6_LV[x.lvl])+tile('Revenus nets du mois',compact(tot),tot>0?'good':'')+tile('Frais de vie du mois',compact(month.live),'bad')+tile('Prélèvements du mois',compact(month.tax),'bad')
  +tile('À encaisser',compact(e.rec),'')+tile('Énergie',Math.round(x.energy)+' / 100',x.energy<30?'bad':'good')+tile('Réputation',Math.round(x.rep)+' / 100')+'</div>'
  +'<div class="x6grid section"><section class="card"><h2>Vigilance</h2><ul class="x6alerts">'+alerts.map(a=>'<li class="'+a[0]+'">'+esc(a[1])+'</li>').join('')+'</ul>'
  +'<div class="actions">'+jump('Voir les offres','work',true)+jump('Formation et statut','work')+'</div></section>'
  +'<section class="card"><h2>Échéances</h2>'+metrics([['Clôture du mois dans',x6Days(e.monthLeft)],['Frais de vie / jour',compact(e.cost)],['Impôt d’activité estimé',compact(e.tax)],['Factures à recevoir',x.invoices.filter(i=>i.state==='wait').length+' · '+compact(e.rec)],['Prochaine facture',x.invoices.length?x6Days(Math.min(...x.invoices.map(i=>i.due))-x6D()):'—'],['Contrats en cours',x.active.length+' / '+X6_SLOTS[x.lvl]],['Dette de vie',compact(x.arrears)]])+'</section></div>'
  +'<section class="card section"><h2>Revenus et charges, mois par mois</h2>'+chart+'<p class="muted"><span class="x6key inc"></span> revenus <span class="x6key out"></span> charges (vie + prélèvements) · mois en cours à droite'+(last?' · mois précédent : revenus '+compact(last.gross+last.other)+', charges '+compact(last.live+last.tax+last.otherTax):'')+'</p></section>'
  +'<section class="card section"><h2>Revenus du mois par source</h2>'+(srcs.length?'<div class="table"><table><thead><tr><th>Source</th><th>Net encaissé</th></tr></thead><tbody>'+srcs.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+compact(v)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Rien d’encaissé ce mois-ci. Accepte un contrat ou lance une activité annexe.</p>')
  +'<p class="muted">Les revenus des médias, de l’IA, des productions et des brevets sont imposés chaque mois (8 % jusqu’à 20 k, 15 % jusqu’à 200 k, 22 % au-delà). Les contrats clients sont prélevés à l’encaissement selon ton statut ('+Math.round(X6_TAX[x.lvl]*100)+' %).</p></section>'
  +'<section class="card section"><h2>Journal</h2>'+(x.log.length?x.log.slice(0,8).map(([t,title,body,tone])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+'</small><h3 class="'+(tone==='bad'?'bad':tone==='good'?'good':'')+'">'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join(''):'<p class="muted">Rien à signaler.</p>')+'</section>';
}
function x6OfferCard(o){
 const x=x6(), locked=o.g>x.lvl, full=x.active.length>=X6_SLOTS[x.lvl], pool=Math.max(.3,X6_CAP(x.lvl)*(.6+.4*x.energy/100)), days=Math.ceil(o.effort/pool), [rl,rc]=x6Risk(o.risk);
 const tight=days+1>o.due;
 return '<article class="card x6offer'+(locked?' locked':'')+(o.prem?' prem':'')+'"><div class="row"><span class="pill">'+X6_G[o.g][0]+'</span>'+(o.prem?'<span class="pill good">Premium</span>':'')+(locked?'<span class="pill">Statut « '+X6_LV[o.g]+' »</span>':'')+'</div>'
  +'<h3>'+esc(o.title)+'</h3><p class="muted">'+esc(o.client)+'</p>'
  +'<div class="x6price"><strong>'+compact(o.value)+'</strong><small>avant prélèvements'+(o.adv?' · avance '+compact(round(o.value*o.adv/100)):'')+'</small></div>'
  +metrics([['Effort',o.effort+' points · environ '+x6Days(days)],['Échéance',x6Days(o.due)+(tight?' (serré)':'')],['Paiement',o.terms?'à '+o.terms+' jours':'à la livraison'],['Risque d’annulation',rl],['Risque d’impayé',o.def<=0?'nul':o.def<.04?'faible':o.def<.07?'moyen':'élevé'],['Disparaît dans',x6Days(o.exp-x6D())]])
  +'<div class="actions">'+button('Accepter','x6Accept',o.id,0,locked||full,'primary')+button('Ignorer','x6Skip',o.id)+'</div></article>';
}
function careerPage(){
 const x=x6(), st=x6Status(), e=x6Estimates(), day=x6D();
 const tabs6=['Offres ('+x.board.length+')','En cours ('+x.active.length+')','Factures ('+x.invoices.length+')','Formation & statut'];
 const prog=st.next===null?1:(x.exp-X6_EXP[x.lvl])/Math.max(1,st.next-X6_EXP[x.lvl]);
 const burn=x.burnUntil>day;
 const header='<section class="card x6hero"><div class="x6hero-main"><span class="pill">STATUT</span><h2>'+X6_LV[x.lvl]+'</h2><p class="muted">'+x.exp+' point'+(x.exp>1?'s':'')+' d’expérience · '+x.stats.done+' contrat'+(x.stats.done>1?'s':'')+' livré'+(x.stats.done>1?'s':'')+'</p>'
  +(st.next!==null?x6Bar(clip(prog,0,1),1)+'<p class="muted">Prochain statut « '+X6_LV[x.lvl+1]+' » : '+Math.min(x.exp,st.next)+' / '+st.next+' points'+(X6_DIP[x.lvl+1]>=0?' · diplôme « '+esc(diplomas[X6_DIP[x.lvl+1]][0])+' » '+(s.diplomas[X6_DIP[x.lvl+1]]?'✓':'à obtenir'):'')+'</p><div class="actions">'+button('Demander la promotion','x6Promote',0,0,!st.can,st.can?'primary':'')+'</div>':'<p class="good">Statut maximal atteint.</p>')+'</div>'
  +'<div class="x6hero-side"><div class="x6meter"><small>Énergie</small>'+x6Bar(x.energy,100,x.energy<30?'bad':'good')+'<strong>'+Math.round(x.energy)+' / 100'+(burn?' · épuisé':'')+'</strong></div>'
  +'<div class="form-row">'+select('Régime de travail','x6Regimen',X6_REG.map((r,i)=>[i,r[0]+(r[1]?' · ×'+r[1]:' · récupération')+' ('+(r[2]>0?'+':'')+r[2]+' énergie / j)']),x.regimen)+select('Train de vie','x6Life',X6_LIFE.map((l,i)=>[i,l[0]+' · ×'+l[1]+' ('+(l[2]>0?'+':'')+l[2]+' énergie / j)']),x.life)+'</div>'
  +'<p class="muted">Capacité du jour : '+e.pool.toFixed(1).replace('.',',')+' points d’effort · frais de vie '+compact(e.cost)+' / jour · prélèvements '+Math.round(X6_TAX[x.lvl]*100)+' %</p>'
  +'<div class="actions">'+button(x.auto?'Acceptation automatique : activée':'Acceptation automatique','x6Auto',0,0,!x.auto&&!(hasManager()||x.exp>=x6AutoNeed()),x.auto?'primary':'')+'</div></div></section>';
 const seg='<div class="x6seg" role="tablist">'+tabs6.map((t,i)=>'<button role="tab" aria-selected="'+(careerTab===i)+'" class="'+(careerTab===i?'on':'')+'" data-action="x6Tab" data-i="'+i+'" data-j="0">'+t+'</button>').join('')+'</div>';
 let body='';
 if(careerTab===0){
  const rows=[...x.board].sort((a,b)=>offerSort===0?b.value/b.effort-a.value/a.effort:offerSort===1?b.value-a.value:offerSort===2?a.exp-b.exp:a.due-b.due);
  body='<div class="filterbar">'+select('Trier par','x6Sort',[[0,'Rentabilité (gain par point)'],[1,'Montant'],[2,'Disparaît bientôt'],[3,'Échéance']],offerSort)+'<small>Concurrence : '+x6HeatLabel(e.heat)+' · marché de l’emploi ×'+x6Mult().toFixed(2).replace('.',',')+' · nouvelles offres chaque jour</small></div>'
   +(rows.length?'<div class="grid">'+rows.map(x6OfferCard).join('')+'</div>':'<p class="muted">Aucune offre pour le moment. Le marché se renouvelle chaque jour.</p>');
 }else if(careerTab===1){
  body=x.active.length?'<div class="grid">'+x.active.map(c=>{
   const left=c.due-day, pool=Math.max(.3,e.pool);
   return '<article class="card x6offer"><div class="row"><span class="pill">'+X6_G[c.g][0]+'</span>'+(left<0?'<span class="pill bad">En retard</span>':left<=2?'<span class="pill bad">Urgent</span>':'')+'</div><h3>'+esc(c.title)+'</h3><p class="muted">'+esc(c.client)+'</p>'
    +x6Bar(c.prog,c.effort,left<0?'bad':'good')+'<p class="muted">'+c.prog.toFixed(1).replace('.',',')+' / '+c.effort+' points</p>'
    +metrics([['Valeur',compact(c.value)],['Échéance',left<0?'dépassée de '+x6Days(-left):x6Days(left)],['Paiement',c.terms?'à '+c.terms+' j après livraison':'à la livraison'],['Avance reçue',compact(c.advPaid)]])
    +'<div class="actions">'+button('Abandonner · −'+compact(round(c.advPaid+c.value*.1)),'x6Abandon',c.id)+'</div></article>';}).join('')+'</div>'
   :'<div class="card"><p class="muted">Aucun contrat en cours. Accepte une offre : le travail avance chaque jour selon ta capacité, ton énergie et ton régime.</p>'+button('Voir les offres','x6Tab',0,0,false,'primary')+'</div>';
 }else if(careerTab===2){
  body=x.invoices.length?'<div class="table"><table><thead><tr><th>Client</th><th>Contrat</th><th>Montant</th><th>État</th><th>Échéance</th></tr></thead><tbody>'+x.invoices.map(i=>'<tr><td>'+esc(i.client)+'</td><td>'+esc(i.title)+'</td><td>'+compact(i.amount)+'</td><td>'+(i.state==='dispute'?'<span class="pill bad">Litige</span>':'<span class="pill">En attente</span>')+'</td><td>'+(i.due-day<=0?'aujourd’hui':'dans '+x6Days(i.due-day))+'</td></tr>').join('')+'</tbody></table></div><p class="muted">Un client peut contester une facture à l’échéance : litige de 30 jours, puis accord à 70 % ou perte totale.</p>'
   :'<div class="card"><p class="muted">Aucune facture en attente. Les contrats de statut supérieur sont payés à 15 à 90 jours : prévois ta trésorerie.</p></div>';
 }else{
  const degrees=diplomas.map(([name,cost,seconds],i)=>'<article class="card"><h3>'+name+'</h3><p class="muted">Formation · '+compact(cost)+' · '+seconds+' s</p>'+button(s.diplomas[i]?'Diplôme acquis':s.training?.i===i?'En cours · '+(s.training.end-s.t)+' s':'S’inscrire','train',i,0,!!s.training||s.diplomas[i]||s.cash<cost)+'</article>');
  const ladder='<div class="table"><table><thead><tr><th>Statut</th><th>Expérience</th><th>Diplôme</th><th>Capacité / jour</th><th>Contrats</th><th>Frais de vie / jour</th><th>Prélèvements</th></tr></thead><tbody>'+X6_LV.map((n,i)=>'<tr'+(i===x.lvl?' class="you"':'')+'><td><strong>'+n+'</strong></td><td>'+X6_EXP[i]+'</td><td>'+(X6_DIP[i]>=0?esc(diplomas[X6_DIP[i]][0]):'—')+'</td><td>'+X6_CAP(i).toFixed(1).replace('.',',')+'</td><td>'+X6_SLOTS[i]+'</td><td>'+compact(X6_COST[i])+'</td><td>'+Math.round(X6_TAX[i]*100)+' %</td></tr>').join('')+'</tbody></table></div>';
  body='<h2 class="section">Échelle des statuts</h2>'+ladder+'<h2 class="section">Formations & diplômes</h2><p class="muted">Les diplômes sont nécessaires pour monter en statut.</p>'+cards(degrees)
   +'<h2 class="section">Compétences de carrière</h2>'+cards(careerSkills.map(([name,base,desc],i)=>'<article class="card"><h3>'+name+' · '+s.skills[i]+'/5</h3><p class="muted">'+desc.replace('Missions','Les contrats').replace('Rémunération','La valeur des contrats')+'</p>'+button('Améliorer · '+compact(base*(s.skills[i]+1)**2),'skill',i,0,s.skills[i]>=5)+'</article>'));
 }
 return heading('Carrière','Décroche des contrats clients, livre-les avant l’échéance et progresse de statut. Le travail avance chaque jour selon ton énergie ; les gros contrats paient tard, et la vie coûte cher.')
  +x6Banner()+header+seg+body;
}

onChange(function(target){
 const id=target.id, num=Number(target.value);
 if(id==='x6Regimen'){if(!canWrite())return true;x6().regimen=clip(num|0,0,3);save();render(true);return true;}
 if(id==='x6Life'){if(!canWrite())return true;x6().life=clip(num|0,0,3);save();render(true);return true;}
 if(id==='x6Sort'){offerSort=clip(num|0,0,3);render(true);return true;}
 return false;
});
const _journalX6=journal;
journal=function(kind,amount,details){
 if(!x6Legacy&&amount>0&&typeof s!=='undefined'&&s&&s.v4&&s.v4.x6){
  const x=s.v4.x6, src=X6_SOURCES[kind];
  if(src&&src!=='Carrière')x.month.src[src]=round((x.month.src[src]||0)+amount);
  if(X6_TAXED.has(kind))x.month.other=round(x.month.other+amount);
 }
 return _journalX6(kind,amount,details);
};
{const t=tabs.find(q=>q[0]==='work');if(t)t[1]='Carrière';}
tabs.push(['income','Centre des revenus','◉']);
pages.income=incomePage;pages.work=careerPage;
HUBS[1][3][0]=['work','Carrière'];HUBS[1][3].unshift(['income','Centre des revenus']);
for(const id of ['sidehustle','flip','tenders','media','trade','studio']){const orig=pages[id];if(orig)pages[id]=()=>x6Banner()+orig();}


