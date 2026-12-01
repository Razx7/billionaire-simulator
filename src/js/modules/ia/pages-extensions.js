/* ---------- Pages v6.5 ---------- */
const aiFr=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
function aiNeedLab(title,sub){return heading(title,sub)+'<div class="card"><p class="muted">Fonde d’abord ton laboratoire d’IA.</p>'+jump('Fonder le laboratoire','ailab',true)+'</div>';}
function aiModelBtns(m){
 const e=aiLab(), can=['eval','shelved','live'].includes(m.status), b=[];
 if(m.status==='eval'||m.status==='shelved'){b.push(button('Publier · '+compact(AI_CLASSES[m.cls][2]),'aiPublish',m.id,0));b.push(button('Open source · '+compact(AI_CLASSES[m.cls][2]/2),'aiPublish',m.id,1));}
 if(m.status==='eval')b.push(button('Garder en recherche','aiShelve',m.id));
 if(m.status==='live'){b.push(button(m.open?'Refermer':'Ouvrir (open source)','aiOpenToggle',m.id));}
 if(m.status==='live'||m.status==='shelved')b.push(button('Retirer','aiRetire',m.id));
 if(m.status==='train')b.push(button('Abandonner','aiTrainStop'));
 if(can){
  b.push(button('Affiner · '+aiN(Math.round(AI_CLASSES[m.cls][1]*.25))+' UC','aiRefine',m.id,0,!!e.run));
  if(m.cls>=1)b.push(button('Distiller · '+aiN(Math.round(AI_CLASSES[m.cls-1][1]*.3))+' UC','aiDistill',m.id,0,!!e.run));
  b.push(button(m.red>=3?'Tests : max':'Tests de sécurité '+(m.red+1)+' · '+compact(AI_CLASSES[m.cls][2]*AI_RED[m.red]),'aiRed',m.id,0,m.red>=3));
 }
 return '<div class="actions">'+b.join('')+'</div>';
}
function aiLineTable(e,F,cmp){
 const B=aiB2B_preview(e,cmp), M=aiMarket(e,F,B.rem);
 return '<div class="table"><table><thead><tr><th>Gamme</th><th>Poids du marché</th><th>Prix</th><th>Niveau du marché</th><th>Ton modèle</th><th>Demande / jour</th><th>Recettes / jour</th></tr></thead><tbody>'
  +M.rows.map(r=>{const L=r.L,m=r.m;return '<tr><td><strong>'+AI_LINES[L][0]+'</strong><br><small class="muted">'+AI_LINES[L][4]+'</small></td><td>×'+aiFr(AI_LINES[L][1],2)+'</td><td>×'+aiFr(AI_LINES[L][2],2)+'</td><td>'+aiFr(F+AI_LINES[L][3],0)+'</td><td>'+(m?esc(m.name)+' · '+Math.round(m.q)+(m.open?' <span class="pill good">open source</span>':m.eff>1?' <small>(×'+aiFr(m.eff)+' moins cher à servir)</small>':''):'<span class="muted">aucun</span>')+'</td><td>'+(m&&!m.open?aiN(r.D*M.ratio)+' UC':'—')+'</td><td>'+(m&&!m.open?compact(r.D*M.ratio*r.price):'—')+'</td></tr>';}).join('')+'</tbody></table></div>'
  +'<p class="muted">'+(M.need>0&&M.ratio<1?'Ton calcul pour les clients ne suffit pas : '+Math.round(M.ratio*100)+' % de la demande est servie.':'Toute la demande est servie avec ton calcul actuel.')+'</p>';
}
function aiB2B_preview(e,cmp){let rem=cmp.infer;for(const c of e.x.contracts){const m=aiLineLive(e,c.line);if(m&&m.q>=c.qmin&&(!c.excl||!m.open))rem-=Math.min(rem,c.uc);}return {rem:Math.max(0,rem)};}
function aiMarketPage(){
 const e=aiLab();
 if(!e.id.founded)return aiNeedLab('Marché & clients','Gammes, prix, contrats professionnels.');
 const x=e.x, c=aiCompute(), F=aiFront(), war=x.war.until>s.t;
 const opts=[.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.5,1.6].map(v=>[v,'×'+aiFr(v)+(v===1?' (prix du marché)':'')]);
 const offers=x.offers.length?'<div class="table"><table><thead><tr><th>Client</th><th>Gamme</th><th>Niveau exigé</th><th>Réserve</th><th>Prix / UC</th><th>Durée</th><th></th></tr></thead><tbody>'
  +x.offers.map(o=>{const m=aiLineLive(e,o.line), ok=m&&m.q>=o.qmin&&(!o.excl||!m.open);return '<tr><td>'+esc(AI_CLIENTS[o.client][0])+'<br><small class="muted">'+(AI_CLIENTS[o.client][1]?'État':'Entreprise')+(o.excl?' · exclusif':'')+' · expire dans '+aiDays(o.exp-s.t)+'</small></td><td>'+AI_LINES[o.line][0]+'</td><td>'+o.qmin+(ok?'':' <small class="bad">(non atteint)</small>')+'</td><td>'+aiN(o.uc)+' UC / jour</td><td>'+exact(aiPrice()*AI_LINES[o.line][2]*o.prem)+' <small class="muted">(×'+aiFr(o.prem,2)+')</small></td><td>'+aiDays(o.dur*DAY)+'</td><td>'+button('Signer','aiOfferAccept',o.id,0,!ok||x.contracts.length>=4)+'</td></tr>';}).join('')+'</tbody></table></div>'
  :'<p class="muted">Aucune offre pour le moment : de nouvelles propositions arrivent chaque mois à partir de la 5e mois de jeu.</p>';
 const ctr=x.contracts.length?'<div class="table"><table><thead><tr><th>Client</th><th>Gamme</th><th>Réserve</th><th>Prix / UC</th><th>Fin dans</th><th>Encaissé</th><th>État</th><th></th></tr></thead><tbody>'
  +x.contracts.map(k=>{const m=aiLineLive(e,k.line), ok=m&&m.q>=k.qmin&&(!k.excl||!m.open);return '<tr><td>'+esc(AI_CLIENTS[k.client][0])+(k.excl?' <span class="pill">exclusif</span>':'')+'</td><td>'+AI_LINES[k.line][0]+'</td><td>'+aiN(k.uc)+' UC / jour</td><td>'+exact(k.price)+'</td><td>'+aiDays(k.until-s.t)+'</td><td>'+compact(k.rev)+'</td><td>'+(k.fail>0?'<span class="bad">en retard '+k.fail+' j / 15</span>':ok?'<span class="good">honoré</span>':'<span class="bad">modèle insuffisant</span>')+'</td><td>'+button('Rompre · '+compact(k.uc*k.price*30),'aiContractEnd',k.id)+'</td></tr>';}).join('')+'</tbody></table></div>'
  :'<p class="muted">Aucun contrat en cours.</p>';
 return heading('Marché & clients','Tu vends tes modèles à plusieurs marchés, au prix que tu choisis, ou tu signes des contrats directs avec des entreprises et des États. Ton calcul de service est réservé aux contrats d’abord.')
  +'<div class="tiles">'+tile('Prix du marché (UC)',exact(aiPrice()))+tile('Ton prix','×'+aiFr(x.pricing.mul))+tile('Guerre des prix',war?'×'+aiFr(x.war.mul,2):'aucune',war?'bad':'')+tile('Réputation',Math.round(e.rep)+' / 100')+tile('Contrats',x.contracts.length+' / 4')+tile('Recettes / jour',compact(e.fin.rev),'good')+'</div>'
  +'<section class="card section"><h2>Tarification</h2><div class="form-row">'+select('Mode de facturation','aiPriceMode',[[0,'À la requête (prix libre, demande réactive)'],[1,'Abonnement (stable, prix −12 %)']],x.pricing.mode)+select('Niveau de prix','aiPriceMul',opts,x.pricing.mul)+'</div>'
  +'<p class="muted">'+(x.pricing.mode===1?'Abonnement : les clients réagissent peu à ton niveau de qualité face au marché, mais la demande baisse proportionnellement à ton prix.':'À la requête : une hausse de prix réduit la demande plus que proportionnellement (élasticité 1,8). Le bon réglage est celui où ta demande égale ton calcul disponible : plus bas, tu laisses du calcul vide ; plus haut, tu perds des clients.')+'</p></section>'
  +'<section class="card section"><h2>Gammes de modèles</h2>'+aiLineTable(e,F,c)+'</section>'
  +'<section class="card section"><h2>Contrats en cours</h2>'+ctr+'<p class="muted">Un contrat réserve du calcul chaque jour au prix signé (qui ne baisse pas avec le marché). Si tu ne livres pas, tu paies une pénalité de 150 % de la part manquante, et le client résilie après 15 jours de retard.</p></section>'
  +'<section class="card section"><h2>Offres des clients</h2>'+offers+'</section>'
  +aiNewsCard();
}
function aiNewsCard(){
 const x=aiLab().x;
 return '<section class="card section"><h2>Mouvements de la concurrence</h2>'+(x.news.length?'<ul class="x6alerts">'+x.news.slice(0,6).map(([t,tx])=>'<li><small>Jour '+(Math.floor(t/DAY)+1)+'</small> '+esc(tx)+'</li>').join('')+'</ul>':'<p class="muted">Pas de mouvement notable. À partir de la deuxième année, les rivaux peuvent casser les prix, copier tes méthodes, débaucher tes vedettes ou te proposer un rachat.</p>')+'</section>';
}
function aiFundCard(){
 const e=aiLab(), f=e.x.fund, V=aiValuation(e), cd=Math.max(0,180*DAY-(s.t-f.lastRound)), age=aiYears()-e.id.since/AI_YEAR, cap=f.ipo?60:45;
 const bo=f.buyout;
 return '<section class="card section"><h2>Levée de fonds</h2>'
  +metrics([['Valorisation du laboratoire',compact(V)],['Parts détenues par les investisseurs',f.stake+' %'],['Tes parts',(100-f.stake)+' %'],['Statut',f.ipo?'coté en bourse · cours ×'+aiFr(f.px,2):'société privée'],['Levées réalisées',f.rounds],['Dividendes versés',f.stake+' % des bénéfices du laboratoire']])
  +'<div class="actions">'+[5,10,15,20].map(p=>button('Céder '+p+' % · '+compact(V*aiMood()*p/100*.92),'aiRaise',p,0,cd>0||f.stake+p>cap||V<3e6)).join('')+button(f.ipo?'Déjà coté':'Introduction en bourse (20 %)','aiIPO',0,0,f.ipo||age<3||V<60e6||f.stake+20>60)+'</div>'
  +'<div class="actions">'+[5,10,20].map(p=>button('Racheter '+p+' % · '+compact(V*p/100*1.05),'aiBuyback',p,0,f.stake<p)).join('')+'</div>'
  +'<p class="muted">Vendre des parts apporte de la trésorerie tout de suite, mais les investisseurs touchent leur part des bénéfices pour toujours (jusqu’au rachat). Plafond '+cap+' %. Prochaine levée possible '+(cd>0?'dans '+aiDays(cd):'maintenant')+'. L’introduction en bourse exige 3 ans d’existence et une valorisation de '+compact(60e6)+' ; ensuite le cours suit tes résultats face au marché.</p>'
  +(bo.amt>0?'<article class="card"><h3>Offre de rachat de '+esc(AI_RIV[bo.from])+'</h3><p>Ils proposent '+compact(bo.amt)+' pour ton laboratoire (tu en touches '+compact(bo.amt*(1-f.stake/100))+'). Tu perds data centers, modèles et équipe, et tu pourras fonder un nouveau laboratoire. Offre valable encore '+aiDays(bo.until-s.t)+'.</p><div class="actions">'+button('Vendre le laboratoire','aiBuyoutOk',0,0,false,'primary')+button('Refuser','aiBuyoutNo')+'</div></article>':'')
  +'</section>';
}
function aiChipCard(){
 const e=aiLab(), c=e.x.chip, cs=aiChipSel;
 if(c.phase===2)return '<section class="card section"><h2>Puces maison</h2>'+metrics([['Génération',AI_CHIPS[c.gen][0]],['Partenaire de fabrication',AI_PARTNERS[c.partner][0]],['Prix',Math.round(AI_PARTNERS[c.partner][1]*100)+' % du marché, sans pénurie ni contrôle des exportations'],['Performance','+12 %'],['Consommation','−15 %'],['Approvisionnement ce trimestre',aiFabDown()?'<span class="bad">perturbé (capacité réduite)</span>':'normal'],['Dépensé en recherche',compact(c.spent)]])+'<p class="muted">Achète tes puces '+AI_CHIPS[c.gen][0]+' depuis « Infrastructure » : elles utilisent désormais ta fabrication. L’avantage de puissance et de consommation s’applique à toutes les puces de cette génération.</p></section>';
 if(c.phase===1)return '<section class="card section"><h2>Puces maison · recherche en cours</h2>'+x6Bar(c.prog*100,100,'good')+metrics([['Avancement',Math.round(c.prog*100)+' %'],['Reste environ',aiDays((1-c.prog)*c.days*DAY)],['Partenaire',AI_PARTNERS[c.partner][0]],['Budget',AI_BUDGET[c.budget][0]],['Coût par jour',compact(c.burn)],['Déjà dépensé',compact(c.spent)]])+(c.stall?'<p class="bad">Projet suspendu : trésorerie insuffisante.</p>':'')+'<div class="actions">'+button('Abandonner le projet','aiChipCancel')+'</div></section>';
 const d=AI_CHIPDEV[cs.gen], pt=AI_PARTNERS[cs.partner], bg=AI_BUDGET[cs.budget];
 const cost=d[0]*bg[2], days=Math.round(d[1]*pt[2]/bg[1]/(1+e.talent.res/60));
 return '<section class="card section"><h2>Puces maison</h2><p class="muted">Conçois ta propre puce avec un partenaire de fabrication : moins chère, sans pénurie ni contrôle des exportations, plus efficace. La recherche est longue et coûteuse, et plus rapide avec beaucoup de chercheurs.</p>'
  +'<div class="form-row">'+select('Génération visée','aiChipGen',[2,3,4].map(g=>[g,AI_CHIPS[g][0]+(aiChipAvail(g)?'':' (pas encore sortie)')]),cs.gen)+select('Partenaire','aiChipPartner',AI_PARTNERS.map((p,i)=>[i,p[0]+' · prix '+Math.round(p[1]*100)+' % · risque de pénurie '+Math.round(p[3]*100)+' %']),cs.partner)+select('Budget de recherche','aiChipBudget',AI_BUDGET.map((b,i)=>[i,b[0]]),cs.budget)+'</div>'
  +metrics([['Coût total',compact(cost)],['Durée estimée',aiDays(days*DAY)],['Chercheurs',e.talent.res+' (4 minimum)'],['Capacité du partenaire','×'+aiFr(pt[4])]])
  +'<div class="actions">'+button('Lancer la conception','aiChipStart',0,0,e.talent.res<4||!aiChipAvail(cs.gen),'primary')+'</div></section>';
}
function aiBtCard(){
 const e=aiLab(), b=e.x.bt, l=b.lead, eff=b.eff>s.t;
 return '<section class="card section"><h2>Percées de recherche</h2>'+metrics([['Efficacité d’entraînement','×'+aiFr(aiTrainEff(e),2)+(eff?' (percée active encore '+aiDays(b.eff-s.t)+')':'')],['Percées obtenues',e.x.stats.breakthroughs]])
  +(l?'<article class="card"><h3>Piste de recherche</h3><p class="muted">'+(l.funded?'Financée : résultat dans environ '+aiDays(Math.max(0,l.eta-s.t))+'.':'Financement possible encore '+aiDays(Math.max(0,l.until-s.t))+', résultat attendu dans '+aiDays(Math.max(0,l.eta-s.t))+' après financement. Si tu laisses passer, un rival peut en profiter.')+'</p><div class="actions">'+button(l.funded?'Financée':'Financer · '+compact(l.cost),'aiLeadFund',0,0,!!l.funded)+'</div></article>':'<p class="muted">Aucune piste en vue. Une opportunité se présente environ tous les deux semestres.</p>')+'</section>';
}
function aiRansomCard(){
 const e=aiLab(), r=e.x.ransom;
 if(!r)return '';
 return '<section class="card section"><h2 class="bad">Cyberattaque en cours</h2><p>Rançon demandée : '+compact(r.amt)+'. Offre valable encore '+aiDays(r.until-s.t)+'. Si tu refuses, le site reste hors service jusqu’à sa réparation.</p><div class="actions">'+button('Payer la rançon','aiRansomPay')+'</div></section>';
}
function aiFundPage(){
 const e=aiLab();
 if(!e.id.founded)return aiNeedLab('Finance & R&D','Investisseurs, puces maison, percées.');
 return heading('Finance & R&D','Lève des fonds, conçois ta propre puce, saisis les percées de recherche. Chaque levier a un prix, et certains peuvent se retourner contre toi.')
  +aiRansomCard()+aiFundCard()+aiChipCard()+aiBtCard();
}
function aiStarsCard(){
 const e=aiLab(), x=e.x;
 const cur=x.stars.length?'<div class="table"><table><thead><tr><th>Chercheur</th><th>Spécialité</th><th>Niveau</th><th>Salaire / an</th><th>Fidélité</th><th></th></tr></thead><tbody>'
  +x.stars.map(st=>'<tr><td><strong>'+esc(st.name)+'</strong>'+(st.offer?'<br><small class="bad">offre de '+esc(AI_RIV[st.offer.rival])+' · reste '+aiDays(st.offer.until-s.t)+'</small>':'')+'</td><td>'+AI_SPEC[st.spec]+'</td><td>'+'★'.repeat(st.skill)+'</td><td>'+compact(aiStarSal(st)*360)+'</td><td>'+Math.round(st.loy)+' / 100</td><td><div class="actions">'+(st.offer?button('Contre-offre · '+compact(aiStarSal(st)*180),'aiStarCounter',st.id):'')+button('Laisser partir','aiStarRelease',st.id)+'</div></td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Aucune vedette recrutée.</p>';
 const cand=x.cand.length?'<div class="table"><table><thead><tr><th>Candidat</th><th>Spécialité</th><th>Niveau</th><th>Salaire / an</th><th>Prime d’embauche</th><th></th></tr></thead><tbody>'
  +x.cand.map(c=>{const st={skill:c.skill,sal:1};return '<tr><td>'+esc(c.name)+'</td><td>'+AI_SPEC[c.spec]+'</td><td>'+'★'.repeat(c.skill)+'</td><td>'+compact(aiStarSal(st)*360)+'</td><td>'+compact(aiStarSal(st)*180)+'</td><td>'+button('Recruter','aiStarHire',c.id,0,x.stars.length>=6)+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="muted">Pas de candidat ce trimestre.</p>';
 return '<section class="card section"><h2>Chercheurs vedettes ('+x.stars.length+' / 6)</h2><p class="muted">Une vedette compte comme plusieurs chercheurs et améliore de 3 % par niveau les modèles de sa spécialité. Les rivaux cherchent à les débaucher : tu as 10 jours pour contrer. Une vedette en sécurité réduit les incidents.</p>'+cur+'<h3>Candidats du trimestre</h3>'+cand+'</section>';
}
function aiLobbyCard(){
 const e=aiLab(), x=e.x, act=x.lobby.until>s.t;
 return '<section class="card section"><h2>Influence et éthique</h2>'+metrics([['Campagne d’influence',act?'niveau '+x.lobby.lvl+' · encore '+aiDays(x.lobby.until-s.t):'aucune'],['Incidents subis (usage détourné)',x.stats.incidents],['Régulations moins probables',act?'−'+(x.lobby.lvl*30)+' %':'—']])
  +'<div class="actions">'+[1,2].map(l=>button('Campagne niveau '+l+' · '+compact(l*(1500000+e.fin.ema*30)),'aiLobby',l,0,act)).join('')+'</div>'
  +'<p class="muted">Faire du lobbying réduit les nouvelles régulations pendant un an, mais une campagne peut être révélée par la presse (risque trimestriel). Les tests de sécurité des modèles, eux, se paient dans « Modèles & données ».</p></section>';
}
function aiXAlerts(add){
 const e=aiLab(), x=e.x, F=aiFront();
 if(x.ransom)add(0,'Cyberattaque : rançon de '+compact(x.ransom.amt)+' à décider dans '+aiDays(x.ransom.until-s.t)+'.');
 for(const st of x.stars)if(st.offer)add(0,st.name+' reçoit une offre de '+AI_RIV[st.offer.rival]+' : contre-offre possible pendant '+aiDays(st.offer.until-s.t)+'.');
 if(x.fund.buyout.amt>0)add(1,AI_RIV[x.fund.buyout.from]+' propose de racheter ton laboratoire : '+compact(x.fund.buyout.amt)+'.');
 const l=x.bt.lead;if(l&&!l.funded)add(1,'Piste de recherche à financer : '+compact(l.cost)+' (encore '+aiDays(l.until-s.t)+').');
 if(x.war.until>s.t)add(1,'Guerre des prix : le marché est à ×'+aiFr(x.war.mul,2)+' pendant encore '+aiDays(x.war.until-s.t)+'.');
 if(x.rivBoost.until>s.t)add(2,'Les rivaux ont gagné '+aiFr(x.rivBoost.add)+' points pendant encore '+aiDays(x.rivBoost.until-s.t)+'.');
 for(const c of x.contracts)if(c.fail>0)add(0,'Contrat '+AI_CLIENTS[c.client][0]+' en retard depuis '+c.fail+' jour'+(c.fail>1?'s':'')+' (résiliation à 15).');
 const ok=x.offers.filter(o=>{const m=aiLineLive(e,o.line);return m&&m.q>=o.qmin&&(!o.excl||!m.open);});
 if(ok.length&&x.contracts.length<4)add(2,ok.length+' offre'+(ok.length>1?'s':'')+' de clients professionnels que tu peux signer (« Marché & clients »).');
 if(x.scandalUntil>s.t)add(1,'Scandale en cours : demande −30 % pendant encore '+aiDays(x.scandalUntil-s.t)+'.');
 if(x.chip.phase===1&&x.chip.stall)add(1,'Le projet de puce maison est suspendu faute de trésorerie.');
 if(x.chip.phase===2&&aiFabDown())add(2,'Ton partenaire de fabrication est perturbé ce trimestre : capacité réduite.');
}
