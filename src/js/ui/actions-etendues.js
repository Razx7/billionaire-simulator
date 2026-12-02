Object.assign(actions,{
 gotoSlot:i=>gotoSlot(i),
 newGame:startNew,
 continue:()=>{if(!session)throw Error('Aucune partie disponible sur cet emplacement.');navigate(0);},
 reset:()=>navigate(tabs.findIndex(t=>t[0]==='home')),
 recover:()=>{
  const raw=readSlot(KEY+':recovery'), backup=readSlot(KEY+':backup');
  if(!raw&&!backup)throw Error('Aucune copie disponible.');
  let payload=raw||backup;
  if(payload.startsWith('BS2Z:')){try{payload=JSON.stringify(decodeSave(payload));}catch{}}
  const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Billionaire_Simulator_Recuperation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 },
 manualSave:()=>{manualBackup=true;notice(save()?'Copie manuelle enregistrée.':'Sauvegarde locale indisponible.','good');},
 full:()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>notice('Plein écran indisponible.','info'));else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Plein écran indisponible.','info'));else notice('Plein écran indisponible.','info');},
 train:i=>{if(s.training||s.diplomas[i])throw Error('Une formation est déjà en cours, ou ce diplôme est acquis.');requireCash(diplomas[i][1]);s.training={i,end:s.t+diplomas[i][2]};},
 skill:i=>{const level=s.skills[i];if(level>=5)throw Error('Compétence maximale.');requireCash(careerSkills[i][1]*(level+1)**2);s.skills[i]++;},
 firm:(i,count)=>{
  const country=countryInput('firmCountry'), available=companies.map((_,j)=>j).filter(j=>j%companyCatalog.length===i&&!s.businesses[j]);
  if(available.length<count||s.cash<round(companyCost(i,country)*count))throw Error('Emplacements ou liquidités insuffisants.');
  if(companyCatalog[i][3]!==undefined&&!s.tech[companyCatalog[i][3]])throw Error('Recherche requise.');
  available.slice(0,count).forEach(j=>buyBusiness(j,country));activeCompany=available[0];listingMode='owned';listingPage=0;
  notice((count===1?'Entreprise créée':'Entreprises créées')+' · '+companyCatalog[i][0],'good');
 },
 selectOffice:i=>{activeCompany=i;listingMode='owned';},
 configure:i=>{
  const b=getBusiness(i),o=b.office;
  const next={name:clean(val('officeName'),45),price:numericInput('officePrice',.65,1.55),country:countryInput('officeCountry'),
   exportTo:Math.floor(numericInput('officeExport',-1,countries.length-1)),supplier:Math.floor(numericInput('supplier',-1,companies.length-1))};
  if(next.supplier>=0&&(!s.businesses[next.supplier]||stage(next.supplier)>=stage(i)))throw Error('Ce fournisseur ne produit aucun intrant compatible.');
  if(next.country!==o.country)requireCash(companies[i].price*.12);
  if(next.exportTo!==o.exportTo&&next.exportTo>=0)requireCash(companies[i].price*.055);
  Object.assign(o,next);notice('Stratégie mise à jour.','good');
 },
 decision:(i,j)=>{
  const b=getBusiness(i),o=b.office,[label,key,share,limit]=companyDecision[j];
  if(o[key]>=limit)throw Error('Capacité maximale.');
  const cost=decisionCost(i,j);
  allowExpansion(cost);requireCash(cost);o[key]++;notice(label+' · niveau '+o[key],'good');
 },
 lean:i=>{
  const o=getBusiness(i).office;
  if(o.efficient)throw Error('Optimisation déjà active.');
  requireCash(officeFee(i,.19));o.efficient=true;
 },
 greenInvest:i=>{
  const o=getBusiness(i).office;
  if(o.green)throw Error('Transition écologique déjà réalisée.');
  requireCash(officeFee(i,.24));o.green=true;s.v4.esg=computeESG();
  notice('Transition verte validée · ESG amélioré.','good');
 },
 lobbyCountry:c=>{
  ensureV4();
  if(!s.holding)throw Error('Une société mère est requise pour mener des campagnes de lobbying.');
  const cost=round(45000*place(c).demand);
  requireCash(cost);
  s.v4.lobby[c]=s.t+600;
  journal('Campagne de lobbying',-cost,place(c).name);
  notice('Allègement fiscal négocié en '+place(c).name+' pendant 600 s.','good');
 },
 toggleWidget:i=>{
  ensureV4();
  const keys=['chart','empire','market','logistics'];
  const k=keys[i];if(k){s.v4.widgets[k]=!s.v4.widgets[k];save();render(true);}
 },
 sellBusiness:i=>closeOffice(i),
 officeTransfer:(i,j)=>signedTransfer(i,j),
 officeLoan:i=>{
  const o=getBusiness(i).office, cap=companies[i].price*.48;
  if(o.loan>0||o.capital+cap>LIMIT||s.credit<555)throw Error('Entreprise déjà endettée ou score insuffisant.');
  o.loan=round(cap);o.capital=round(o.capital+o.loan);journal('Prêt professionnel',o.loan,businessName(s.businesses[i],i));
 },
 officeRepay:i=>{
  const o=getBusiness(i).office;if(!o.loan)return;
  const reserve=Math.min(o.loan,o.capital);
  requireCash(o.loan-reserve);o.capital=round(o.capital-reserve);o.loan=0;
 },
 holding:()=>{
  if(s.holding)throw Error('Société mère déjà créée.');
  requireCash(28000);s.holding=true;log('Création de la société mère','Les comptes, le lobbying et les budgets sont consolidés dans le groupe.','good');
 },
 merge:i=>{
  const a=getBusiness(i),j=Math.floor(numericInput('mergeTarget',0,companies.length-1)),b=getBusiness(j);
  if(!s.holding||i===j||i%companyCatalog.length!==j%companyCatalog.length)throw Error('Choisis deux filiales du même secteur d’activité.');
  if(a.office.capital+b.office.capital>LIMIT||a.office.loan+b.office.loan>LIMIT)throw Error('Montants hors plafond.');
  const level=Math.min(20,a.level+Math.max(1,Math.floor(b.level*.65)));
  if(a.staff.length+b.staff.length>Math.min(25,level+2))throw Error('Les postes disponibles après fusion ne couvrent pas les deux équipes.');
  if(!confirmOp('Fusionner ces deux sociétés et réunir leurs équipes ?'))return;
  requireCash(companies[i].price*.06);a.level=level;a.staff.push(...b.staff);
  a.office.capital=round(a.office.capital+b.office.capital);a.office.loan=round(a.office.loan+b.office.loan);
  a.office.production=Math.min(8,Math.max(a.office.production,b.office.production));
  a.office.cost=Math.min(LIMIT,a.office.cost+b.office.cost);s.businesses[j]=null;
  log('Fusion finalisée',businessName(a,i)+' absorbe '+businessName(b,j)+'.','good');
 },
 ipo:()=>{
  if(!s.holding||s.publicShare||worth()<2e6)throw Error('Introduction réservée aux groupes valorisés au moins 2 M €.');
  const share=round(Math.min(1e10,worth()*.065));
  if(s.cash+share*.95>LIMIT)throw Error('Plafond du compte courant.');
  if(!confirmOp('Ouvrir le capital et verser un dividende quotidien aux actionnaires ?'))return;
  s.publicShare=share;transferIn(round(share*.95));log('Introduction en Bourse',s.profile.group+' ouvre son capital à des actionnaires externes.','good');
 },
 buyback:()=>{if(!s.publicShare)return;requireCash(round(s.publicShare*1.06));s.publicShare=0;},
 rivalDeal:(i,j)=>{
  const r=s.rivals[i];if(!r||r.failed||i<0)throw Error('Concurrent indisponible.');
  if(!s.holding)throw Error('Une société mère est requise.');
  if(j===1){
   if(s.partner===i)throw Error('Partenariat déjà actif.');
   const price=Math.max(1000,round(rivalValue(r)*.008));
   requireCash(price);s.partner=i;r.cash=Math.min(LIMIT,r.cash+price);log('Accord commercial',rivalName(i)+' soutient l’export du groupe.','good');
  }else{
   const candidate=companyCatalog.findIndex((c,k)=>c[2]===i%8&&freeCompany(k)!==undefined&&c[1]<rivalValue(r)*.95&&c[3]===undefined);
   if(candidate<0)throw Error('Aucune filiale compatible disponible pour ce rachat.');
   const cost=round(Math.max(companyCatalog[candidate][1]*1.15,rivalValue(r)*1.23));
   if(!confirmOp('Acquérir une filiale auprès de '+rivalName(i)+' pour '+compact(cost)+' ?'))return;
   requireCash(cost);
   const target=freeCompany(candidate);
   s.businesses[target]={level:1,rep:11,stress:0,staff:[],automation:false,office:{...newOffice(s.profile.country),cost}};
   const sold=Math.min(r.biz,rivalValue(r)*.2);r.biz-=sold;r.cash=Math.min(LIMIT,r.cash+cost);r.owned=Math.max(0,r.owned-1);
   log('Rachat finalisé',businessName(s.businesses[target],target)+' entre dans le groupe.','good');
  }
 },
 hire:(i,j)=>{const b=getBusiness(i),key=b.staff.length;originalHire(i,j);b.staff[key]=makeEmployee(j,i,key);},
 hireGroup:(i,j)=>{
  const b=getBusiness(i);const r=roles[j];const count=Math.min(3,maxTeam(b)-b.staff.length);
  if(count<=0||b.level<r[3]||s.cash<Math.ceil(companies[i].price*r[1]*count*100)/100)throw Error('Capacité, niveau ou liquidités insuffisants.');
  for(let k=0;k<count;k++)actions.hire(i,j);
 },
 employee:(i,j)=>{
  const b=getBusiness(i),e=b.staff[j];if(!e)throw Error('Salarié indisponible.');
  const operation=val('employeeOp'), base=companies[i].price;
  if(operation==='train'&&e.skill<5){requireCash(base*.085*e.skill);e.skill++;e.happy=Math.min(100,e.happy+7);}
  else if(operation==='raise'&&e.raise<5){e.raise++;e.happy=Math.min(100,e.happy+10);}
  else if(operation==='promote'&&e.role<6&&b.level>=roles[e.role+1].level){
   requireCash(base*.07);e.role++;e.division=presets[e.role];e.happy=Math.min(100,e.happy+8);
  }else throw Error('Niveau, poste ou plafond atteint.');
 },
 officeHR:i=>{const b=getBusiness(i);if(!hasRole(b,4))throw Error('Un manager est nécessaire.');b.office.autoHR=!b.office.autoHR;},
 limit:i=>order(i,'limitBuy'),stop:i=>order(i,'stop'),take:i=>order(i,'take'),
 cancelOrder:k=>{
  const o=s.orders[k];if(!o)return;
  if(s.cash+o.reserve>LIMIT)throw Error('Plafond de liquidités. Libère de la place avant d’annuler.');
  transferIn(o.reserve);s.orders.splice(k,1);
 },
 candle:()=>{s.candle=!s.candle;},
 watch:i=>{const k=s.watch.indexOf(i);if(k>=0)s.watch.splice(k,1);else s.watch.push(i);},
 control:setOwnership,
 farm:()=>{
  if(s.farms>=12)throw Error('Capacité de ferme maximale.');
  requireCash(68000*1.65**s.farms);s.farms++;
 },
 issueCoin:()=>{
  if(s.coinName)throw Error('Un projet existe déjà.');
  const name=clean(val('coinName'),26);
  if(name.length<3)throw Error('Le projet doit avoir un nom.');
  requireCash(49000);s.coinName=name;s.hold[customAsset].qty=9000;s.hold[customAsset].basis=49000;
  log('Lancement de '+name,'Le réseau émet sa première réserve. Les cours dépendent des cycles et des ordres.','good');
 },
 property:createEstate,
 sellEstate:i=>{const p=getEstate(i);if(p.ready>s.t)throw Error('Le chantier doit être terminé.');originalSale(i);},
 insure:i=>{const p=getEstate(i);p.insured=!p.insured;},
 manageProperty:i=>{const p=getEstate(i);if(!p.manager)requireCash(properties[i][1]*.011);p.manager=!p.manager;},
 refinance:i=>{
  const d=s.debt[i];if(!d||s.credit<610||d.missed>0)throw Error('Refinancement indisponible.');
  const variable=val('rateMode')==='variable', newRate=s.macroData.rate+(variable?.0019:.0024);
  if(newRate>=d.rate&&variable===!!d.variable)throw Error('Aucune baisse de taux disponible.');
  requireCash(round(d.balance*.013));d.rate=newRate;d.variable=variable;
 },
 term:()=>{
  if(s.fixedSaving)throw Error('Un placement est déjà ouvert.');
  const amount=round(numericInput('termAmount',50,1e9));
  requireCash(amount);s.fixedSaving={amount,end:s.t+600,yield:Math.min(.021,.009+s.macroData.rate)};
 },
 tech:i=>{
  const [,cost,requires,,duration]=techs[i];
  if(s.tech[i]||!requires.every(k=>s.tech[k])||s.lab.some(r=>r.i===i))throw Error('Recherche indisponible.');
  const capacity=1+Math.min(3,s.businesses.filter(b=>b&&b.office.division==='Recherche').length);
  if(s.lab.length>=capacity)throw Error('Toutes les équipes de recherche sont occupées.');
  requireCash(cost);
  s.lab.push({i,end:s.t+Math.max(20,Math.round((duration||50)/(1+(capacity-1)*.15)))});
 },
 department:i=>{
  const o=getBusiness(i).office, name=val('division');
  if(!presets.includes(name))throw Error('Département inconnu.');
  o.division=name;
 },
 luxury:i=>{
  if(s.lux[i])return;
  if(i>=9&&luxuries[i].price>10000000&&worth()<luxuries[i].price*1.2)throw Error('Fortune insuffisante pour accéder à cette collection.');
  requireCash(luxuries[i].price);s.lux[i]=true;s.luxSince[i]=s.t;
 },
 sellLuxury:i=>{if(s.lux[i]){const value=luxValue(i);s.lux[i]=false;transferIn(round(value));}},
 periodic:i=>{
  const g=periodObjectives[i],period=Math.floor(s.t/g.window);
  if(periodProgress(i)<g.target||s.periodClaims[g.key]===period)throw Error('Objectif indisponible.');
  s.periodClaims[g.key]=period;give(g.reward);
 },
 prestige:()=>{
  if(s.profile.mode==='sandbox'||s.prestige>=PRESTIGE_MAX)throw Error('Prestige indisponible.');
  if(worth()<prestigeNeed())throw Error('Une fortune de '+compact(prestigeNeed())+' est requise.');
  if(!confirmOp('Recommencer avec un rang de prestige supplémentaire ? Les actifs et contrats actuels seront abandonnés.'))return;
  const old=s, wealth=worth();
  s=fresh();s.profile={...old.profile};s.prestige=old.prestige+1;s.lifetimeJobs=old.lifetimeJobs;
  s.legacyWorth=Math.max(old.legacyWorth,wealth);s.cash=500*s.prestige;s.prestigeTech=old.prestigeTech;
  s.motion=old.motion;s.compactUI=old.compactUI;s.notifications=old.notifications;s.sound=old.sound;s.theme=old.theme;lastSavedTick=0;
  refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;log('Nouvelle dynastie','Rang '+s.prestige+' · bonus de rémunération, de chiffre d’affaires et budget de départ.','good');
  if(typeof moment==='function')moment({kind:'fortune',level:6+s.prestige,title:'Nouvelle dynastie',value:'Rang '+s.prestige,text:'Ta fortune de '+compact(wealth)+' fonde une nouvelle dynastie. Tout repart de zéro, en plus fort.'});
 },
 legacyTech:()=>{if(!s.prestige||s.prestigeTech)throw Error('Technologie de dynastie indisponible.');requireCash(2500);s.prestigeTech=true;},
 period:i=>{periodLength=[15,30,90,240][i]||30;plot();},
 filterPrev:()=>{listingPage=Math.max(0,listingPage-1);render(true);},
 filterNext:()=>{listingPage++;render(true);},
 navigateAsset:i=>{marketIndex=i;navigate(tabIndex(assets[i].crypto?'crypto':'stock'));},
 tutorial:()=>{
  const destinations=[1,2,3,5,8];
  if(s.tutorial<destinations.length){navigate(destinations[s.tutorial]);s.tutorial++;}
 }
});
const globalItems=()=>{
 const keys=[
  ...tabs.map(([id,name])=>[name,'Menu','go',tabIndex(id)]),
  ...companyCatalog.map(([name,,sector],i)=>[name,sectors[sector],'catalogItem',i,tabIndex('business')]),
  ...estateCatalog.map(([name],i)=>[name,'Immobilier','catalogItem',i,tabIndex('estate')]),
  ...assets.map((d,i)=>[projectAvailable(i)?assetName(i):'',d.ticker,'navigateAsset',i]),
  ...techs.map(([name],i)=>[name,'Technologie','catalogItem',i,tabIndex('research')]),
  ...jobs.map(([name],i)=>[name,'Carrière & Freelance','catalogItem',i,tabIndex('work')]),
  ...luxuries.map(([name],i)=>[name,'Luxe','catalogItem',i,tabIndex('luxury')])
 ];return keys;
};
Object.assign(actions,{
 workCategory:i=>{workCategory=['all','local','freelance','commerce'][i]||'all';listingPage=0;catalogFilter='';render();},
 catalogItem:(i,page)=>{
  const definitions={[tabIndex('work')]:jobs,[tabIndex('business')]:companyCatalog,[tabIndex('estate')]:estateCatalog,[tabIndex('research')]:techs,[tabIndex('luxury')]:luxuries};
  navigate(page);catalogFilter=definitions[page][i][0];listingPage=0;render();
 },
 groupBudget:()=>{
  if(!s.holding)throw Error('Une société mère est nécessaire.');
  const members=s.businesses.filter(Boolean), amount=round(numericInput('groupBudget',.01,LIMIT));
  if(!members.length||amount>s.cash||amount/members.length<.01)throw Error('Liquidités ou filiales insuffisantes.');
  const per=Math.floor(amount/members.length*100)/100;
  const sumAmount=round(per*members.length);
  if(members.some(b=>b.office.capital+per>LIMIT))throw Error('Plafond de trésorerie atteint.');
  s.cash=round(s.cash-sumAmount);members.forEach(b=>{b.office.capital=round(b.office.capital+per);});
  journal('Budget des filiales',-sumAmount,'Compte central');
 },
 groupManagement:()=>{
  if(!s.holding)throw Error('Une société mère est nécessaire.');
  let count=0;for(const b of s.businesses){
   if(!b||!hasRole(b,6))continue;
   b.automation=true;count++;
  }
  if(!count)throw Error('Aucun directeur général dans les filiales.');
  notice(count+' filiale(s) gérée(s) par la direction.','good');
 }
});

