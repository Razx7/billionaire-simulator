function aiLabPage(){
 const e=aiLab();
 if(!e.id.founded){
  return heading('Laboratoire d’IA','Fonde ton laboratoire, choisis son nom et dessine son logo. Il faudra ensuite construire des data centers, acheter des puces, réunir des données et recruter des chercheurs pour entraîner des modèles qui rapportent. Compte plusieurs années de jeu avant d’atteindre le niveau des meilleurs.')
   +aiIdentityCard()
   +'<section class="card section"><h2>Fonder le laboratoire</h2><p>Coût : '+compact(AI_FOUND)+' · fortune minimale : '+compact(AI_MINWORTH)+' (la tienne : '+compact(worth())+').</p><div class="actions">'+button('Fonder le laboratoire','aiFound',0,0,false,'primary')+'</div></section>'
   +aiLeague();
 }
 const c=aiCompute(), live=aiLive(e), F=aiFront(), cost=aiDailyCost();
 const run=e.models.find(m=>m.id===e.run&&m.status==='train');
 return '<div class="heading ai-head">'+aiLogoSVG(e.id,e.id.name,72)+'<div><h1>'+esc(e.id.name)+'</h1><p class="muted">Laboratoire d’IA · fondé il y a '+aiDays(s.t-e.id.since)+' de jeu</p></div></div>'
  +'<div class="tiles">'+tile('Modèle en ligne',live?esc(live.name):'aucun')+tile('Qualité / marché',live?live.q.toFixed(1).replace('.',',')+' / '+F.toFixed(1).replace('.',','):'— / '+F.toFixed(1).replace('.',','),live&&live.q>=F?'good':live?'bad':'')
  +tile('Recettes / jour',compact(e.fin.rev),'good')+tile('Coûts / jour',compact(cost),'bad')+tile('Calcul (UC / jour)',aiN(c.uc)+(c.uc?' · '+Math.round(e.alloc)+' % entraînement':''))
  +tile('Réputation',Math.round(e.rep)+' / 100')+tile('Puces en service',aiN(c.chips))+tile('Dette fournisseurs',compact(e.fin.arrears),e.fin.arrears>0?'bad':'')+'</div>'
  +(run?'<section class="card section"><h2>Entraînement en cours</h2><p><strong>'+esc(run.name)+'</strong> · '+AI_CLASSES[run.cls][0]+'</p><progress max="100" value="'+Math.round(run.prog*100)+'"></progress><p class="muted">'+Math.round(run.prog*100)+' % · '+(c.train>0?'environ '+aiDays((1-run.prog)*run.C/c.train*DAY)+' restants':'calcul indisponible')+'</p></section>':'')
  +aiGuideCard()+aiAlertsCard()+aiChartsCard()+aiSynergyCard()+aiNewsCard()+aiLeague()+aiIdentityCard()+aiLogHtml();
}
function aiBuildForm(){
 const b=aiBuild, e=aiLab(), cost=aiBuildCost(b), t=AI_TIERS[b.tier], c=countries[b.country];
 return '<section class="card section"><h2>Construire un data center</h2><div class="form-row">'
  +select('Pays','aiDcCountry',positionOptions,b.country)+select('Taille','aiDcTier',AI_TIERS.map((x,i)=>[i,x[0]+' · '+x[1]+' emplacements']),b.tier)
  +select('Refroidissement','aiDcCool',AI_COOL.map((x,i)=>[i,x[0]]),b.cool)+select('Contrat d’énergie','aiDcContract',AI_CONTRACT.map((x,i)=>[i,x[0]]),b.contract)+'</div>'
  +metrics([['Coût de construction',compact(cost)],['Délai',t[3]+' jours'],['Électricité estimée (le kWh)',exact(.11*c.energy*clip(s.macroData.energy||1,.5,3)*AI_CONTRACT[b.contract][1])],['Stabilité du pays',pct1(c.stable)],['Rendement thermique (PUE)',AI_COOL[b.cool][1].toFixed(2).replace('.',',')]])
  +'<p class="muted">Un pays moins stable augmente le risque de panne. Le refroidissement à air limite les puces récentes (elles ralentissent).</p>'
  +'<div class="actions">'+button('Construire','aiBuildDC',0,0,e.dcs.length>=AI_MAXDC||s.cash<cost,'primary')+'</div></section>';
}
function aiInfraPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Infrastructure','Data centers, puces, énergie.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 aiSupplyTick(e);
 const c=aiCompute(), sh=aiShortage(), reg=aiRegActive(2);
 const market='<div class="table"><table><thead><tr><th>Génération</th><th>Puissance (UC / jour)</th><th>Conso (kW)</th><th>Prix unitaire</th><th>Disponibles ce trimestre</th></tr></thead><tbody>'
  +AI_CHIPS.map((g,i)=>'<tr><td><strong>'+g[0]+'</strong></td><td>'+g[1]+'</td><td>'+g[3].toString().replace('.',',')+'</td><td>'+(aiChipAvail(i)?compact(aiChipPrice(i)):'sort dans '+aiDays((g[4]*AI_YEAR)-s.t))+'</td><td>'+(aiChipAvail(i)?Math.max(0,aiChipCap(i)-e.supply.bought[i]):'—')+'</td></tr>').join('')+'</tbody></table></div>'
  +(sh>1?'<p class="bad">Pénurie de puces : prix ×'+sh.toFixed(1).replace('.',',')+' et approvisionnement réduit.</p>':'')+(reg?'<p class="bad">Contrôle des exportations : prix ×1,4 et approvisionnement de moitié jusqu’au jour '+(Math.floor(reg.until/DAY)+1)+'.</p>':'');
 const dcs=e.dcs.map(d=>{
  const ready=aiReady(d), n=aiUsed(d), kw=aiKw(d), down=d.down>s.t;
  return '<article class="card ai-dc"><div class="row"><h3>'+AI_TIERS[d.tier][0]+' · '+esc(place(d.country).name)+'</h3>'+(!ready?'<span class="pill">en construction · '+aiDays(d.built-s.t)+'</span>':down?'<span class="pill bad">en panne · '+aiDays(d.down-s.t)+'</span>':'<span class="pill good">en service</span>')+'</div>'
   +metrics([['Emplacements',n+' / '+aiSlots(d)],['Refroidissement',AI_COOL[d.cool][0]],['Contrat',AI_CONTRACT[d.contract][0]+(d.contract===1?(d.lockUntil>s.t?' · expire dans '+aiDays(d.lockUntil-s.t):' · expiré'):'')],['Puissance électrique',aiN(kw)+' kW'],['Électricité / jour',compact(aiKw(d)*24*aiKwh(d))]])
   +(ready?'<div class="table"><table><thead><tr><th>Génération</th><th>Installées</th><th></th></tr></thead><tbody>'+AI_CHIPS.map((g,i)=>'<tr><td>'+g[0]+(AI_THR[i][d.cool]<1?' <small class="bad">ralentie ×'+AI_THR[i][d.cool]+'</small>':'')+'</td><td>'+d.chips[i]+'</td><td><div class="actions">'
     +button('Acheter','aiBuyChips',d.id,i,!aiChipAvail(i))+button('Vendre','aiSellChips',d.id,i,d.chips[i]<=0)+'</div></td></tr>').join('')+'</tbody></table></div>':'')
   +'<div class="actions">'+button(d.cool>=2?'Refroidissement maximal':'Améliorer le refroidissement','aiCool',d.id,0,d.cool>=2)+(d.contract===1&&d.lockUntil<=s.t?button('Renouveler le contrat','aiRenew'):'')+button('Revendre le site','aiSellDC',d.id,0,n>0)+'</div></article>';
 }).join('');
 return heading('Infrastructure','Construis des data centers, installe des puces et gère ton énergie. Plus tu as de calcul, plus l’entraînement va vite, mais chaque palier coûte nettement plus cher.')
  +'<div class="tiles">'+tile('Calcul total',aiN(c.uc)+' UC / j')+tile('Entraînement',aiN(c.train)+' UC / j')+tile('Services clients',aiN(c.infer)+' UC / j')+tile('Puissance',aiN(c.kw)+' kW')+tile('Utilisation (ingénieurs)',pct1(c.util))+'</div>'
  +aiCloudCard()+'<section class="card section"><h2>Répartition du calcul</h2>'+select('Part dédiée à l’entraînement','aiAlloc',[0,10,20,30,40,50,60,70,80,90,100].map(x=>[x,x+' % entraînement · '+(100-x)+' % clients']),e.alloc)
  +'<p class="muted">Le calcul consacré aux clients génère les revenus du modèle en ligne ; celui de l’entraînement fait avancer les futurs modèles. Les deux se partagent la même puissance.</p></section>'
  +'<section class="card section"><h2>Marché des puces</h2>'+entry('Quantité par achat ou vente','aiQty',e.qtyHint||10,'number','min="1" step="1"')+market+'</section>'
  +(dcs?'<h2 class="section">Tes data centers</h2><div class="grid">'+dcs+'</div>':'')
  +aiBuildForm();
}
function aiModelsPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Modèles & données','Données, entraînement, publication.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 const st=aiDataStats(e,aiSel.line), c=aiCompute(), run=e.models.find(m=>m.id===e.run&&m.status==='train'), nowCd=s.t-e.data.collectAt;
 const names=['Web public','Sous licence','Annotation humaine','Synthétique','Données de ton groupe'];
 const stock='<div class="table"><table><thead><tr><th>Source</th><th>Stock</th><th>Qualité</th><th>Prix / unité</th><th>Risque juridique</th></tr></thead><tbody>'
  +names.map((n,k)=>'<tr><td>'+n+'</td><td>'+aiN(e.data.vol[k])+'</td><td>'+(k<4?AI_DATA[k][2]:Math.round(e.data.qProp))+'</td><td>'+(k<4?compact(round(AI_DATA[k][1]*Math.pow(1.06,aiYears()))):'gratuit')+'</td><td>'+(k===0?'élevé':k===3?'faible · plafond 40 %':'aucun')+'</td></tr>').join('')+'</tbody></table></div>';
 const classes=AI_CLASSES.map((cl,i)=>{
  const need=aiDuNeed(cl[1]), est=aiBaseQ(cl[1],st.V,st.Q,e,aiSel.line);
  return '<tr><td><strong>'+cl[0]+'</strong></td><td>'+aiN(cl[1])+'</td><td>'+aiN(need)+' (tu as '+aiN(st.V)+')</td><td>'+(c.train>0?aiDays(cl[1]/c.train*DAY):'—')+'</td><td>≈ '+Math.round(est*.93)+' à '+Math.round(Math.min(99,est*1.07))+'</td><td>'+aiMarketAt(cl,c,st,e)+'</td><td>'+compact(cl[2])+'</td><td>'+button('Entraîner','aiTrain',i,0,!!e.run||st.V<need*.25||c.train<=0)+'</td></tr>';
 }).join('');
 const models=e.models.filter(m=>m.status!=='retired'||true).slice(0,12).map(m=>{
  const stLabel={train:'en entraînement',eval:'prêt, à publier',live:'en ligne',shelved:'en recherche',retired:'retiré'}[m.status];
  return '<tr><td><span class="ai-row">'+aiLogoSVG(e.id,e.id.name,24)+'<strong>'+esc(m.name)+'</strong></span></td><td>'+AI_CLASSES[m.cls][0]+' · '+AI_LINES[m.line][0]+'</td><td>'+stLabel+(m.open&&m.status==='live'?' · open source':'')+(m.regress?' · régression':'')+(m.red?' · tests '+m.red+'/3':'')+'</td><td>'+(m.status==='train'?Math.round(m.prog*100)+' %':m.status==='eval'?'≈ '+Math.round(m.est):Math.round(m.q))+'</td><td>'+compact(m.revenue)+'</td><td>'+aiModelBtns(m)+'</td></tr>';
 }).join('');
 return heading('Modèles & données','Un modèle dépend de trois choses : la puissance de calcul, la qualité et la quantité des données, et le talent de ton équipe. Les gains diminuent à chaque palier : doubler le calcul n’améliore pas la qualité de moitié.')
  +'<div class="tiles">'+tile('Données',aiN(st.V)+' unités')+tile('Qualité moyenne',Math.round(st.Q))+tile('Part de web public',pct1(st.web),st.web>.35?'bad':'')+tile('Part de synthétique',pct1(st.synth),st.synth>.4?'bad':'')+tile('Modèles entraînés',e.stats.trained)+'</div>'
  +'<section class="card section"><h2>Données</h2>'+stock+'<div class="form-row">'+entry('Quantité (unités)','aiDataQty',e.dqHint||1000,'number','min="1" step="1"')+'</div><div class="actions">'
  +AI_DATA.map((d,k)=>button('Acheter · '+d[0],'aiDataBuy',k)).join('')+button(nowCd<AI_Q?'Collecte dans '+aiDays(AI_Q-nowCd):'Collecter les données de ton groupe','aiCollect',0,0,nowCd<AI_Q)+'</div>'
  +'<p class="muted">Le web public coûte peu mais expose à des procès, surtout quand une régulation sur la transparence est en vigueur. Les données synthétiques au-delà de 40 % du total dégradent la qualité.</p></section>'
  +'<section class="card section"><h2>Entraîner un modèle</h2><div class="form-row">'+select('Gamme du modèle','aiLine',AI_LINES.map((l,i)=>[i,l[0]+' · '+l[4]]),aiSel.line)+'</div><p class="muted">'+aiLineHint()+'</p>'+(run?'<p><strong>'+esc(run.name)+'</strong> : '+Math.round(run.prog*100)+' %</p><progress max="100" value="'+Math.round(run.prog*100)+'"></progress>':'')
  +'<div class="table"><table><thead><tr><th>Classe</th><th>Calcul (UC)</th><th>Données conseillées</th><th>Durée avec ton calcul</th><th>Qualité attendue</th><th>Marché à la fin</th><th>Lancement</th><th></th></tr></thead><tbody>'+classes+'</tbody></table></div>'
  +'<p class="muted">Les chiffres de qualité sont des estimations : le résultat réel varie de ±7 %, et un entraînement peut subir des instabilités ou une régression, surtout avec peu de chercheurs.</p></section>'
  +(models?'<section class="card section"><h2>Tes modèles</h2><div class="table"><table><thead><tr><th>Modèle</th><th>Classe</th><th>État</th><th>Qualité</th><th>Recettes cumulées</th><th></th></tr></thead><tbody>'+models+'</tbody></table></div></section>':'');
}
function aiTalentPage(){
 const e=aiLab();
 if(!e.id.founded)return heading('Talents & conformité','Équipe, sécurité, régulation.')+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';
 const c=aiCompute(), t=e.talent;
 const regs=e.regs.filter(r=>r.until>s.t);
 const regHtml=regs.length?regs.map((r)=>{
  const i=e.regs.indexOf(r), eff=['Les modèles contenant plus de 35 % de web public s’exposent à des procès fréquents.','Électricité +25 % sauf contrat renouvelable.','Puces +40 % et approvisionnement divisé par deux.','Impossible de publier un modèle de qualité supérieure à 70 sans certification.'][r.type];
  return '<article class="card"><h3>'+AI_REG[r.type][0]+'</h3><p class="muted">'+eff+' · reste '+aiDays(r.until-s.t)+'</p>'+(r.type===0||r.type===3?'<div class="actions">'+button(r.complied?'En conformité':'Se mettre en conformité','aiComply',i,0,!!r.complied)+'</div>':'')+'</article>';
 }).join(''):'<p class="muted">Aucune régulation en vigueur. Elles arrivent par vagues à partir de la deuxième année de jeu.</p>';
 return heading('Talents & conformité','Les chercheurs font progresser la qualité des modèles, les ingénieurs font tourner les data centers. Un laboratoire qui paie sous le marché perd ses chercheurs au profit de la concurrence.')
  +'<div class="tiles">'+tile('Chercheurs',t.res+' / 60')+tile('Ingénieurs',t.eng+' / 600')+tile('Ingénieurs nécessaires',Math.ceil(c.chips/60))+tile('Bonus de talent','×'+aiTalentMult(e).toFixed(2).replace('.',','))+tile('Masse salariale / jour',compact(t.res*aiSalary('res')+t.eng*aiSalary('eng')))+'</div>'
  +'<section class="card section"><h2>Équipe</h2>'+metrics([['Salaire d’un chercheur / an',compact(aiSalary('res')*360)],['Salaire d’un ingénieur / an',compact(aiSalary('eng')*360)],['Débauchages subis',e.stats.poached],['Rémunération',AI_PAY[t.pay][0]]])
  +'<div class="actions">'+button('Recruter 1 chercheur','aiHire',0,1,t.res>=60)+button('Recruter 5 chercheurs','aiHire',0,5,t.res+5>60)+button('Recruter 10 ingénieurs','aiHire',1,10,t.eng+10>600)+button('Recruter 50 ingénieurs','aiHire',1,50,t.eng+50>600)
  +button('Licencier 1 chercheur','aiFire',0,1,t.res<=0)+button('Licencier 10 ingénieurs','aiFire',1,10,t.eng<10)+'</div>'
  +'<div class="form-row">'+select('Niveau de rémunération','aiPay',AI_PAY.map((x,i)=>[i,x[0]+' (×'+x[1]+')']),t.pay)+'</div>'
  +'<p class="muted">Recruter coûte 30 % d’un salaire annuel. Sans assez d’ingénieurs, les data centers tournent moins bien et tombent plus souvent en panne.</p></section>'
  +'<section class="card section"><h2>Sécurité</h2>'+metrics([['Niveau',AI_SEC[t.sec]],['Coût / jour',compact(aiSecCost())],['Fuites subies',e.stats.breaches],['Pannes subies',e.stats.outages],['Procès subis',e.stats.lawsuits]])
  +'<div class="actions">'+button('Renforcer','aiSecUp',0,0,t.sec>=3)+button('Réduire','aiSecDown',0,0,t.sec<=0)+'</div><p class="muted">Une sécurité renforcée réduit le risque de fuite de données ; une fuite coûte une amende, de la réputation et 25 % de revenus pendant trois mois.</p></section>'
  +aiStarsCard()+aiLobbyCard()
  +'<h2 class="section">Régulation</h2><div class="grid">'+regHtml+'</div>'
  +'<p class="muted section">Impact environnemental : '+aiN(c.dirty)+' kW alimentés par une électricité non renouvelable ; cela abaisse ton score ESG de '+aiESGPenalty().toFixed(1).replace('.',',')+' points.</p>'
  +aiLogHtml();
}

