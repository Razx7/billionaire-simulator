const confirmOp=(message)=>window.confirm(message);
const actions={
 go:i=>navigate(i),selectAsset:i=>{marketIndex=i;chartCursor=null;chartHover=false;render(true);byId('view').scrollIntoView({block:'start',behavior:'smooth'});},
 team:i=>{staffIndex=i;navigate(tabIndex('staff'));},
 upgrade:i=>{const b=s.businesses[i];if(!b||b.level>=20)throw Error('Amélioration indisponible.');const cost=upgradePrice(b,i);allowExpansion(cost);requireCash(cost);b.level++;sfx.play('cash');},
 bizAuto:i=>{const b=s.businesses[i];if(b&&hasRole(b,6))b.automation=!b.automation;},
 hire:(i,j)=>{
  const b=s.businesses[i],r=roles[j];
  if(!b||b.staff.length>=maxTeam(b)||b.level<r[3])throw Error('Vérifie le niveau et les postes disponibles.');
  requireCash(hireCost(i,j));b.staff.push({role:j,xp:0,happy:73,premium:false});
 },
 premium:(i,j)=>{const e=s.businesses[i]?.staff[j];if(e)e.premium=!e.premium;},
 fire:(i,j)=>{
  if(s.businesses[i]?.staff[j]&&confirmOp('Licencier ce salarié ?'))s.businesses[i].staff.splice(j,1);
 },
 buy:i=>marketTrade('buy',i,Number(byId('tradeQty').value)),
 sell:i=>marketTrade('sell',i,Number(byId('tradeQty').value)),
 stake:i=>marketTrade('stake',i,Number(byId('tradeQty').value)),
 unstake:i=>marketTrade('unstake',i,Number(byId('tradeQty').value)),
 rig:()=>{if(s.rig>=28)throw Error('Parc de minage complet.');requireCash(rigCost());s.rig++;},
 franchiseSign:i=>{const b=s.businesses[i];if(!b)throw Error('Société introuvable.');if(b.level<3)throw Error('La franchise demande un niveau 3 minimum.');const n=frCount(i);if(n>=3)throw Error('Maximum 3 contrats par société.');requireCash(franchiseCost(b,n));s.v4.franchise={...(s.v4.franchise||{}),[i]:n+1};log('Contrat de franchise',businessName(b,i)+' ouvre une franchise sous ta marque.','good');},
 franchiseCancel:i=>{const n=frCount(i);if(!n)throw Error('Aucun contrat à résilier.');s.v4.franchise={...(s.v4.franchise||{}),[i]:n-1};},
 saasToggle:i=>{const b=s.businesses[i];if(!b)throw Error('Société introuvable.');if(companies[i].sector!==3)throw Error('Les abonnements sont réservés aux entreprises technologiques.');b.saas=!b.saas;b.subs=b.subs||0;},
 buyEstate:i=>{
  if(s.estates[i])throw Error('Vous possédez déjà ce type de bien.');
  requireCash(estatePrice(i));s.estates[i]={level:0,factor:1,lease:false,empty:0,...newProperty(s.profile.country)};   /* pays, assurance… : sans eux la sauvegarde est refusée au chargement */
 },
 mortgage,
 lease:i=>{const p=s.estates[i];if(p)p.lease=!p.lease;},
 renovate:i=>{const p=s.estates[i];if(!p||p.level>=5)throw Error('Rénovation indisponible.');requireCash(renoCost(p,i));p.level++;},
 sellEstate:i=>{
  const p=s.estates[i];if(!p)return;
  const credit=s.debt.find(d=>d.collateral===i), proceeds=round(estateValue(p,i)*.91-(credit?.balance||0));
  if(proceeds<0&&s.cash<-proceeds)throw Error('Le solde courant doit couvrir le capital restant après la vente.');
  if(confirmOp('Revendre '+properties[i][0]+' ? Effet sur le compte '+compact(proceeds)+'.')){
   if(proceeds<0)requireCash(-proceeds);else transferIn(proceeds);
   s.debt=s.debt.filter(d=>d!==credit);s.estates[i]=null;
  }
 },
 deposit:()=>{
  const n=positive(round(Number(byId('bankAmount').value)));
  if(s.saving+n>LIMIT)throw Error('Plafond du compte épargne atteint.');
  if(n>s.cash)throw Error('Fonds insuffisants sur le compte courant.');
  s.cash=round(s.cash-n);s.saving=round(s.saving+n);
 },
 withdraw:()=>{
  const n=positive(round(Number(byId('bankAmount').value)));
  if(n>s.saving||n+s.cash>LIMIT)throw Error('Vérifie le solde de ton épargne et le plafond du compte courant.');
  s.saving=round(s.saving-n);transferIn(n);
 },
 /* V4.5: Livret Réglementé & DCA Actions */
 livretDeposit:()=>{
  ensureV4();
  const n=positive(round(Number(byId('livretAmount').value)));
  if(s.v4.livretA+n>22950)throw Error('Plafond légal du Livret Réglementé : 22 950 €.');
  if(n>s.cash)throw Error('Fonds insuffisants sur le compte courant.');
  s.cash=round(s.cash-n);s.v4.livretA=round(s.v4.livretA+n);
  notice('Dépôt de '+compact(n)+' sur le Livret Réglementé.','good');
 },
 livretWithdraw:()=>{
  ensureV4();
  const n=positive(round(Number(byId('livretAmount').value)));
  if(n>s.v4.livretA)throw Error('Solde insuffisant sur le Livret.');
  s.v4.livretA=round(s.v4.livretA-n);transferIn(n);
 },
 toggleDCA:()=>{
  ensureV4();
  s.v4.dca.asset=Number(val('dcaAsset'));
  s.v4.dca.amount=positive(round(Number(val('dcaAmount'))),100000);
  s.v4.dca.active=!s.v4.dca.active;
  notice(s.v4.dca.active?'Investissement programmé (DCA) activé.':'Investissement programmé arrêté.','info');
 },
 /* V4.5: Side Hustles (Achat-revente, Digital Assets, Projets Personnels) */
 buyResale:i=>{
  ensureV4();
  if(s.v4.resaleStock.length>=12)throw Error('Stock d’occasion plein (12 lots max). Revends un lot avant d’en chiner un autre.');
  const [name,buyPrice,baseSell]=resaleCatalog[i];
  const discount=round(buyPrice*(.88+rng()*.2));
  requireCash(discount);
  s.v4.resaleStock.push({i,name,buyPrice:discount,baseSell,boughtAt:s.t});
  notice('Lot chiné : '+name+' acheté pour '+compact(discount)+'.','good');
 },
 sellResale:k=>{
  ensureV4();
  const item=s.v4.resaleStock[k];
  if(!item)return;
  const marketMult=macro()[1]*(.92+rng()*.25);
  const sellPrice=round(item.baseSell*marketMult);
  s.v4.resaleStock.splice(k,1);
  transferIn(sellPrice);
  const profit=round(sellPrice-item.buyPrice);
  journal('Achat-revente',profit,item.name);
  notice('Vendu '+compact(sellPrice)+' (Marge : '+(profit>=0?'+':'')+compact(profit)+').','good');
 },
 upgradeDigitalAsset:i=>{
  ensureV4();
  const lvl=s.v4.digitalAssets[i];
  if(lvl>=25)throw Error('Niveau maximum atteint pour ce produit numérique.');
  const cost=round(digitalAssetCatalog[i][1]*1.38**lvl);
  requireCash(cost);
  s.v4.digitalAssets[i]++;
  notice(digitalAssetCatalog[i][0]+' · Niveau '+s.v4.digitalAssets[i],'good');
 },
 upgradePersonalProject:i=>{
  ensureV4();
  const lvl=s.v4.personalProjects[i];
  if(lvl>=25)throw Error('Niveau maximum atteint pour ce projet.');
  const cost=round(personalProjectCatalog[i][1]*1.45**lvl);
  requireCash(cost);
  s.v4.personalProjects[i]++;
  notice(personalProjectCatalog[i][0]+' · Niveau '+s.v4.personalProjects[i],'good');
 },
 buyRentalAsset:i=>{
  ensureV4();
  const asset=rentalAssetCatalog[i];
  if(!asset)throw Error('Actif introuvable.');
  const lvl=s.v4.rentalAssets[i];
  const cost=round(asset[1]*1.32**lvl);
  requireCash(cost);
  s.v4.rentalAssets[i]++;
  journal('Investissement locatif',-cost,asset[0]+' installé');
  notice(asset[0]+' installé : +'+compact(asset[2]*macro()[1])+'/s estimé.','good');
 },
 loan:()=>{
  const n=positive(round(Number(byId('loanAmount').value)),loanLimit());
  if(n<100||s.credit<555||s.debt.length>=12||s.cash+n>LIMIT)throw Error('Ce prêt dépasse les conditions bancaires.');
  addLoan(n,s.credit>=650?.004:.0065,18,-1);transferIn(n);
 },
 repay:i=>{const d=s.debt[i];if(d){requireCash(d.balance);s.debt.splice(i,1);}},
 arrears:()=>{const n=Math.min(s.cash,s.taxDue);requireCash(n);s.taxDue=round(s.taxDue-n);},
 claim:i=>{
  if(!s.marks.includes(i)||s.claimed.includes(i))throw Error('Cette récompense est indisponible.');
  if(s.cash+goals[i][2]>LIMIT)throw Error('Le compte courant est au plafond.');
  s.claimed.push(i);give(goals[i][2]);notice('Récompense reçue · '+compact(goals[i][2]),'good');
 },
 pause:()=>{s.paused=!s.paused;lastTick=Date.now();},
 save:()=>notice(save()?'Partie enregistrée.':'Sauvegarde automatique indisponible.','good'),
 export:()=>{
  const data={...s,stamp:Date.now()};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Billionaire_Simulator_V4_5_Sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 },
 import:()=>byId('import').click(),
};
