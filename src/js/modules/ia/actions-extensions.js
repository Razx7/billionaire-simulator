/* ---------- Actions ---------- */
function aiMkModel(e,name,cls,line,kind,parent,C,eff,st){
 return {id:e.mseq++,name:aiClean(name,40),cls,status:'train',C,prog:0,startT:s.t,endT:0,q:0,est:0,dataV:st.V,dataQ:st.Q,synth:st.synth,web:st.web,launchT:0,revenue:0,regress:0,setbacks:0,nextCp:1,line,open:0,kind,parent,eff,red:0};
}
function aiRunQ(run,e){
 const noise=.93+.14*aiH(760+run.id,1,1);
 if(run.kind==='new'||!run.kind)return aiBaseQ(run.C,run.dataV,run.dataQ,e,run.line)*noise;
 const par=e.models.find(m=>m.id===run.parent), pq=par?par.q:30;
 if(run.kind==='refine'){
  const g=Math.max(1,(100-pq)*.11*aiTalentMult(e,run.line)/1.7)*(.7+.6*aiH(763+run.id,1,1));
  return pq+g-(par&&par.line!==run.line?6:0);
 }
 return pq-4-4*aiH(764+run.id,1,1);
}
Object.assign(actions,{
 aiTrain:c=>{
  const e=aiLab(), cl=AI_CLASSES[c], L=aiSel.line, st=aiDataStats(e,L), cmp=aiCompute();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  if(st.V<aiDuNeed(cl[1])*.25)throw Error('Il manque des données : au moins '+aiDuNeed(cl[1])*.25+' unités pour ce modèle.');
  const n=e.models.filter(m=>m.cls===c&&m.line===L).length+1;
  const m=aiMkModel(e,aiClean(e.id.name,16)+' '+AI_NAMES[(e.mseq*5+c)%12]+'-'+n+(L?' '+AI_LINES[L][0]:''),c,L,'new',0,cl[1],1,st);
  e.models.unshift(m);if(e.models.length>40)e.models.length=40;e.run=m.id;
  aiLog('Entraînement lancé',m.name+' : '+AI_CLASSES[c][0]+' · '+AI_LINES[L][0]+', environ '+Math.ceil(cl[1]/(cmp.train*aiTrainEff(e)))+' jours.','info');
 },
 aiRefine:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id)), cmp=aiCompute(), L=aiSel.line;
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être affiné.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  const C=Math.round(AI_CLASSES[m.cls][1]*.25), st={V:m.dataV,Q:m.dataQ,synth:m.synth,web:m.web};
  const r=aiMkModel(e,m.name.replace(/ [✦→].*$/,'')+(L!==m.line?' → '+AI_LINES[L][0]:' ✦'),m.cls,L,'refine',m.id,C,m.eff,st);
  e.models.unshift(r);if(e.models.length>40)e.models.length=40;e.run=r.id;
  aiLog('Affinage lancé',r.name+' : environ '+Math.ceil(C/(cmp.train*aiTrainEff(e)))+' jours, bien moins qu’un nouvel entraînement.','info');
 },
 aiDistill:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id)), cmp=aiCompute();
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être distillé.');
  if(m.cls<1)throw Error('Un modèle Nano ne peut pas être réduit davantage.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  const cls=m.cls-1, C=Math.round(AI_CLASSES[cls][1]*.3), st={V:m.dataV,Q:m.dataQ,synth:m.synth,web:m.web};
  const r=aiMkModel(e,m.name.replace(/ [✦→].*$/,'').slice(0,34)+' Lite',cls,m.line,'distill',m.id,C,1.8,st);
  e.models.unshift(r);if(e.models.length>40)e.models.length=40;e.run=r.id;
  aiLog('Distillation lancée',r.name+' : une version '+AI_CLASSES[cls][0].toLowerCase()+' moins chère à servir (×1,8), environ '+Math.ceil(C/(cmp.train*aiTrainEff(e)))+' jours.','info');
 },
 aiPublish:(id,open)=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||(m.status!=='eval'&&m.status!=='shelved'))throw Error('Ce modèle ne peut pas être publié.');
  const cert=aiRegActive(3);
  if(cert&&!cert.complied&&m.q>70)throw Error('Certification de sécurité requise pour publier un modèle de qualité supérieure à 70.');
  if(open&&e.x.contracts.some(c=>c.line===m.line&&c.excl&&c.until>s.t))throw Error('Un contrat exclusif est en cours sur cette gamme : un modèle ouvert ne peut pas le servir.');
  requireCash(round(AI_CLASSES[m.cls][2]*(open?.5:1)));
  const old=aiLineLive(e,m.line);if(old)old.status='retired';
  m.status='live';m.launchT=s.t;m.open=open?1:0;aiSynRefresh();
  aiLog(open?'Modèle ouvert au public':'Modèle publié',m.name+' est en ligne'+(open?' en open source (aucun revenu, mais réputation et talents)':'')+' (qualité réelle '+Math.round(m.q)+').','good');
 },
 aiOpenToggle:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||m.status!=='live')throw Error('Seul un modèle en ligne peut changer de licence.');
  if(!m.open&&e.x.contracts.some(c=>c.line===m.line&&c.excl&&c.until>s.t))throw Error('Un contrat exclusif est en cours sur cette gamme.');
  if(m.open){m.open=0;e.rep=clip(e.rep-3,0,100);aiLog('Modèle refermé',m.name+' repasse en licence commerciale : la communauté s’en souvient (−3 de réputation).','info');}
  else{m.open=1;aiLog('Modèle ouvert',m.name+' est désormais en open source.','good');}
 },
 aiRed:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||!['eval','shelved','live'].includes(m.status))throw Error('Ce modèle ne peut pas être testé.');
  if(m.red>=3)throw Error('Tests de sécurité déjà au maximum.');
  requireCash(round(AI_CLASSES[m.cls][2]*AI_RED[m.red]));m.red++;
  aiLog('Tests de sécurité',m.name+' : niveau '+m.red+' sur 3 (incidents −'+Math.round(28*m.red)+' %).','good');
 },
 aiPriceSet:v=>{},
 aiOfferAccept:id=>{
  const e=aiLab(), x=e.x, o=x.offers.find(k=>k.id===Number(id));
  if(!o)throw Error('Offre expirée.');
  if(x.contracts.length>=4)throw Error('Quatre contrats maximum en même temps.');
  const m=aiLineLive(e,o.line);
  if(!m||m.q<o.qmin)throw Error('Il te faut un modèle en ligne de qualité '+o.qmin+' au moins dans la gamme '+AI_LINES[o.line][0]+'.');
  if(o.excl&&m.open)throw Error('Un contrat exclusif exige un modèle non ouvert.');
  x.offers.splice(x.offers.indexOf(o),1);
  x.contracts.push({id:x.cseq++,line:o.line,client:o.client,qmin:o.qmin,uc:o.uc,prem:o.prem,dur:o.dur,excl:o.excl,exp:0,price:aiPrice()*AI_LINES[o.line][2]*o.prem,until:s.t+o.dur*DAY,fail:0,rev:0});
  aiLog('Contrat signé',AI_CLIENTS[o.client][0]+' : '+aiN(o.uc)+' UC / jour de réserve pour '+aiDays(o.dur*DAY)+(o.excl?' (exclusif)':'')+'.','good');
 },
 aiContractEnd:id=>{
  const e=aiLab(), x=e.x, c=x.contracts.find(k=>k.id===Number(id));
  if(!c)throw Error('Contrat introuvable.');
  const pen=round(c.uc*c.price*30);requireCash(pen);
  x.contracts.splice(x.contracts.indexOf(c),1);e.rep=clip(e.rep-2,0,100);
  aiLog('Contrat rompu',AI_CLIENTS[c.client][0]+' : pénalité de rupture '+compact(pen)+'.','bad');
 },
 aiRaise:p=>{
  const e=aiLab(), f=e.x.fund, V=aiValuation(e);
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(s.t-f.lastRound<180*DAY)throw Error('Les investisseurs veulent du recul : une levée tous les 6 mois au plus.');
  if(f.stake+p>(f.ipo?60:45))throw Error('Tu ne peux pas céder plus de '+(f.ipo?60:45)+' % du laboratoire.');
  if(V<3e6)throw Error('Le laboratoire est trop petit pour intéresser des investisseurs.');
  const cash=round(V*aiMood()*p/100*.92);
  transferIn(cash);f.stake+=p;f.rounds++;f.lastRound=s.t;e.x.stats.rounds++;
  aiLog('Levée de fonds',p+' % du laboratoire cédés pour '+compact(cash)+' (valorisation '+compact(round(V*aiMood()))+'). Ils toucheront '+f.stake+' % des bénéfices.','good');
 },
 aiIPO:()=>{
  const e=aiLab(), f=e.x.fund, V=aiValuation(e);
  if(f.ipo)throw Error('Ton laboratoire est déjà coté.');
  if(aiYears()-e.id.since/AI_YEAR<3)throw Error('Il faut au moins 3 ans d’existence pour entrer en bourse.');
  if(V<60e6)throw Error('Valorisation minimale pour une introduction en bourse : '+compact(60e6)+'.');
  if(f.stake+20>60)throw Error('Trop de parts déjà cédées.');
  const cash=round(V*.2*.93);transferIn(cash);f.ipo=1;f.px=1;f.stake+=20;f.rounds++;e.x.stats.rounds++;f.lastRound=s.t;
  aiLog('Introduction en bourse','20 % du capital mis sur le marché : '+compact(cash)+' levés. Le cours du titre varie désormais chaque jour.','good');
 },
 aiBuyback:p=>{
  const e=aiLab(), f=e.x.fund;
  if(f.stake<p)throw Error('Les investisseurs ne détiennent que '+f.stake+' %.');
  const cost=round(aiValuation(e)*p/100*1.05);requireCash(cost);f.stake-=p;
  aiLog('Rachat de parts',p+' % rachetés pour '+compact(cost)+'.','info');
 },
 aiBuyoutOk:()=>{
  const e=aiLab(), f=e.x.fund;
  if(f.buyout.amt<=0)throw Error('Aucune offre en cours.');
  const cash=round(f.buyout.amt*(1-f.stake/100)), id=e.id, nm=id.name;
  transferIn(cash);
  s.v4.x5=defaultX5();Object.assign(aiDraft,{name:nm,shape:id.shape,sym:id.sym,bg:id.bg,fg:id.fg,ring:id.ring});
  ensureX5();notice(nm+' est racheté : '+compact(cash)+' encaissés. Tu peux fonder un nouveau laboratoire quand tu veux.','good');
 },
 aiBuyoutNo:()=>{const f=aiLab().x.fund;f.buyout.amt=0;f.buyout.cool=s.t+180*DAY;},
 aiStarHire:id=>{
  const e=aiLab(), x=e.x, c=x.cand.find(k=>k.id===Number(id));
  if(!c)throw Error('Candidat introuvable.');
  if(x.stars.length>=6)throw Error('Six vedettes au maximum.');
  const st={id:x.sseq++,name:c.name,spec:c.spec,skill:c.skill,sal:1,loy:40+Math.round(20*aiH(1030,x.sseq,1)),since:s.t,offer:null};
  requireCash(round(aiStarSal(st)*360*.5));
  x.cand.splice(x.cand.indexOf(c),1);x.stars.push(st);x.stats.stars++;
  aiLog('Vedette recrutée',st.name+' (spécialité '+AI_SPEC[st.spec].toLowerCase()+', niveau '+st.skill+') rejoint le laboratoire.','good');
 },
 aiStarCounter:id=>{
  const e=aiLab(), st=e.x.stars.find(k=>k.id===Number(id));
  if(!st||!st.offer)throw Error('Aucune offre à contrer.');
  requireCash(round(aiStarSal(st)*360*.5));st.sal=Math.min(3,st.sal*1.2);st.loy=Math.min(100,st.loy+25);st.offer=null;
  aiLog('Contre-offre acceptée',st.name+' reste dans ton laboratoire (salaire relevé).','good');
 },
 aiStarRelease:id=>{const e=aiLab(), i=e.x.stars.findIndex(k=>k.id===Number(id));if(i>=0){const st=e.x.stars[i];e.x.stars.splice(i,1);aiLog('Départ',st.name+' quitte le laboratoire.','info');}},
 aiChipStart:()=>{
  const e=aiLab(), c=e.x.chip, cs=aiChipSel, d=AI_CHIPDEV[cs.gen];
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(c.phase!==0)throw Error(c.phase===1?'Un projet de puce est déjà en cours.':'Tu as déjà conçu ta puce.');
  if(!d||!aiChipAvail(cs.gen))throw Error('Cette génération de puces n’est pas encore sortie.');
  if(e.talent.res<4)throw Error('Il faut au moins 4 chercheurs pour concevoir une puce.');
  const pt=AI_PARTNERS[cs.partner], bg=AI_BUDGET[cs.budget];
  const cost=d[0]*bg[2], days=Math.round(d[1]*pt[2]/bg[1]/(1+e.talent.res/60));
  Object.assign(c,{phase:1,gen:cs.gen,partner:cs.partner,budget:cs.budget,prog:0,spent:0,days,burn:round(cost/days),cp:0,stall:0});
  aiLog('Puce maison lancée','Conception d’une puce '+AI_CHIPS[cs.gen][0]+' avec '+pt[0]+' : environ '+aiDays(days*DAY)+' et '+compact(cost)+'.','info');
 },
 aiChipCancel:()=>{const c=aiLab().x.chip;if(c.phase!==1)throw Error('Aucun projet en cours.');c.phase=0;c.prog=0;aiLog('Projet de puce abandonné','Les '+compact(c.spent)+' déjà dépensés sont perdus.','bad');c.spent=0;},
 aiLeadFund:()=>{
  const e=aiLab(), l=e.x.bt.lead;
  if(!l||l.funded)throw Error('Aucune piste à financer.');
  requireCash(l.cost);l.funded=1;aiLog('Recherche financée','Résultat attendu dans environ '+aiDays(Math.max(0,l.eta-s.t))+'.','info');
 },
 aiRansomPay:()=>{
  const e=aiLab(), r=e.x.ransom;
  if(!r)throw Error('Aucune demande de rançon.');
  const d=e.dcs.find(k=>k.id===r.dc);requireCash(r.amt);if(d)d.down=0;e.x.ransom=null;e.x.stats.ransoms++;
  aiLog('Rançon payée','Remise en service immédiate de ton data center, mais les pirates savent désormais que tu paies.','info');
 },
 aiLobby:lvl=>{
  const e=aiLab(), x=e.x;
  if(x.lobby.until>s.t)throw Error('Une campagne d’influence est déjà en cours.');
  requireCash(round(lvl*(1500000+e.fin.ema*30)));x.lobby={lvl,until:s.t+360*DAY};
  aiLog('Campagne d’influence','Niveau '+lvl+' pendant un an : les nouvelles régulations sont '+(lvl*30)+' % moins probables.','info');
 }
});

