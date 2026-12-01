/* ---------- Actions ---------- */
const aiQty=()=>clip(Math.floor(Number(byId('aiQty')?.value)||1),1,100000);
const aiFind=id=>{const d=aiLab().dcs.find(x=>x.id===Number(id));if(!d)throw Error('Data center introuvable.');return d;};
let aiBuild={country:0,tier:0,cool:0,contract:0}, aiDraft={name:'',shape:1,sym:0,bg:7,fg:0,ring:0}, aiShowCode=false;
const aiIdent=()=>{const e=aiLab();return e.id.founded?e.id:aiDraft;};
Object.assign(actions,{
 aiFound:()=>{
  const e=aiLab(), n=aiClean(aiDraft.name);
  if(e.id.founded)throw Error('Ton laboratoire existe déjà.');
  if(n.length<2)throw Error('Donne un nom d’au moins 2 caractères à ton IA.');
  if(worth()<AI_MINWORTH)throw Error('Il faut une fortune d’au moins '+compact(AI_MINWORTH)+' pour fonder un laboratoire.');
  requireCash(AI_FOUND);
  Object.assign(e.id,{founded:1,since:s.t,name:n,shape:aiDraft.shape,sym:aiDraft.sym,bg:aiDraft.bg,fg:aiDraft.fg,ring:aiDraft.ring});
  aiLog('Laboratoire fondé',n+' ouvre ses portes. Il manque encore des data centers, des chercheurs et des données.','good');
 },
 aiImport:()=>{
  const el=byId('aiCodeIn'), id=aiParseCode(el?el.value:'');
  if(!id)throw Error('Code d’identité invalide.');
  Object.assign(aiIdent(),id);
 },
 aiCodeToggle:()=>{aiShowCode=!aiShowCode;render(true);},
 aiBuildDC:()=>{
  const e=aiLab(), b=aiBuild;
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.dcs.length>=AI_MAXDC)throw Error('Nombre maximal de data centers atteint ('+AI_MAXDC+').');
  const cost=aiBuildCost(b);
  requireCash(cost);
  const base=.11*countries[b.country].energy*clip(s.macroData.energy||1,.5,3);
  e.dcs.push({id:e.seq++,country:b.country,tier:b.tier,cool:b.cool,contract:b.contract,chips:[0,0,0,0,0],built:s.t+AI_TIERS[b.tier][3]*DAY,cost,lock:base*1.12,lockUntil:s.t+AI_TIERS[b.tier][3]*DAY+3*AI_YEAR,down:0});
  aiLog('Construction lancée',AI_TIERS[b.tier][0]+' à '+place(b.country).name+' : livraison dans '+AI_TIERS[b.tier][3]+' jours.','info');
 },
 aiCool:id=>{
  const d=aiFind(id);
  if(d.cool>=2)throw Error('Refroidissement déjà maximal.');
  const cost=round(AI_TIERS[d.tier][2]*(AI_COOL[d.cool+1][2]-AI_COOL[d.cool][2])*1.2);
  requireCash(cost);d.cool++;aiLog('Refroidissement amélioré',AI_TIERS[d.tier][0]+' passe en '+AI_COOL[d.cool][0].toLowerCase()+' ('+compact(cost)+').','good');
 },
 aiSellDC:id=>{
  const e=aiLab(), d=aiFind(id);
  if(aiUsed(d)>0)throw Error('Retire d’abord les puces.');
  e.dcs.splice(e.dcs.indexOf(d),1);transferIn(round(d.cost*.5));
 },
 aiBuyChips:(id,g)=>{
  const e=aiLab(), d=aiFind(id), n=aiQty();
  if(!aiReady(d))throw Error('Le data center est encore en construction.');
  if(!aiChipAvail(g))throw Error('Cette génération de puces n’est pas encore sortie.');
  aiSupplyTick(e);
  if(aiSlots(d)-aiUsed(d)<n)throw Error('Pas assez d’emplacements libres ('+(aiSlots(d)-aiUsed(d))+').');
  const room=aiChipCap(g)-e.supply.bought[g];
  if(n>room)throw Error('Pénurie : seulement '+Math.max(0,room)+' puces '+AI_CHIPS[g][0]+' disponibles ce trimestre.');
  requireCash(aiChipPrice(g)*n);
  d.chips[g]+=n;e.supply.bought[g]+=n;
 },
 aiSellChips:(id,g)=>{
  const d=aiFind(id), n=Math.min(aiQty(),d.chips[g]);
  if(n<=0)throw Error('Aucune puce de cette génération à vendre.');
  d.chips[g]-=n;transferIn(round(aiChipBase(g)*.45*n));
 },
 aiDataBuy:k=>aiBuyData(k,Number(byId('aiDataQty')?.value)||0),
 aiStarter:()=>{
  const e=aiLab();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  const rep=[], step=(label,fn)=>{try{fn();rep.push('✓ '+label);return true;}catch(err){rep.push('✗ '+label+' ('+err.message+')');return false;}};
  if(e.alloc<30)e.alloc=70;
  if(aiCompute().uc<=0)step('calcul loué',()=>{e.cloud.uc=Math.min(100,aiCloudCap());});
  if(e.talent.res<2)step('chercheurs recrutés',()=>actions.aiHire(0,2-e.talent.res));
  const need=aiDuNeed(AI_CLASSES[0][1]), have=aiDataStats(e).V;
  if(have<need)step('données achetées',()=>aiBuyData(1,Math.ceil(need-have)));
  if(!e.run)step('entraînement lancé',()=>{aiSel.line=0;actions.aiTrain(0);});
  notice('Démarrage assisté : '+rep.join(' · '),rep.some(x=>x[0]==='✗')?'bad':'good');
 },
 aiCollect:()=>{
  const e=aiLab(), biz=s.businesses.map((b,i)=>b?[b,i]:null).filter(Boolean);
  if(s.t-e.data.collectAt<AI_Q)throw Error('Collecte déjà faite ce trimestre.');
  if(!biz.length)throw Error('Il faut au moins une société pour générer des données propres.');
  const vol=Math.round(sum(biz,([b])=>b.level)*40);
  const old=e.data.vol[4];
  e.data.qProp=clip((e.data.qProp*old+(52+Math.min(28,biz.length*2))*vol)/(old+vol),0,100);
  e.data.vol[4]+=vol;e.data.collectAt=s.t;
  aiLog('Données collectées',vol+' unités issues de tes sociétés (qualité '+Math.round(e.data.qProp)+').','good');
 },
 aiHire:(kind,n)=>{
  const e=aiLab(), k=kind===0?'res':'eng', cap=k==='res'?60:600;
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.talent[k]+n>cap)throw Error('Effectif maximal atteint.');
  requireCash(round(aiSalary(k)*360*.3*n));e.talent[k]+=n;
 },
 aiFire:(kind,n)=>{const e=aiLab(),k=kind===0?'res':'eng';e.talent[k]=Math.max(0,e.talent[k]-n);},
 aiSecUp:()=>{const e=aiLab();if(e.talent.sec>=3)throw Error('Sécurité déjà maximale.');e.talent.sec++;},
 aiSecDown:()=>{const e=aiLab();if(e.talent.sec<=0)throw Error('Aucune sécurité à retirer.');e.talent.sec--;},
 aiTrain:c=>{
  const e=aiLab(), cl=AI_CLASSES[c], st=aiDataStats(e), cmp=aiCompute();
  if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
  if(e.run)throw Error('Un entraînement est déjà en cours.');
  if(cmp.train<=0)throw Error('Aucune puissance de calcul dédiée à l’entraînement.');
  if(st.V<aiDuNeed(cl[1])*.25)throw Error('Il manque des données : au moins '+aiDuNeed(cl[1])*.25+' unités pour ce modèle.');
  const n=e.models.filter(m=>m.cls===c).length+1;
  const m={id:e.mseq++,name:aiClean(e.id.name,16)+' '+AI_NAMES[(e.mseq*5+c)%12]+'-'+n,cls:c,status:'train',C:cl[1],prog:0,startT:s.t,endT:0,q:0,est:0,dataV:st.V,dataQ:st.Q,synth:st.synth,web:st.web,launchT:0,revenue:0,regress:0,setbacks:0,nextCp:1};
  e.models.unshift(m);if(e.models.length>40)e.models.length=40;e.run=m.id;
  aiLog('Entraînement lancé',m.name+' : '+AI_CLASSES[c][0]+', environ '+Math.ceil(cl[1]/cmp.train)+' jours.','info');
 },
 aiTrainStop:()=>{const e=aiLab(),m=e.models.find(x=>x.id===e.run);if(m){m.status='retired';e.run=0;aiLog('Entraînement abandonné',m.name+' : le calcul déjà consommé est perdu.','bad');}},
 aiPublish:id=>{
  const e=aiLab(), m=e.models.find(x=>x.id===Number(id));
  if(!m||(m.status!=='eval'&&m.status!=='shelved'))throw Error('Ce modèle ne peut pas être publié.');
  const cert=aiRegActive(3);
  if(cert&&!cert.complied&&m.q>70)throw Error('Certification de sécurité requise pour publier un modèle de qualité supérieure à 70.');
  requireCash(AI_CLASSES[m.cls][2]);
  const old=aiLive(e);if(old)old.status='retired';
  m.status='live';m.launchT=s.t;aiSynRefresh();
  aiLog('Modèle publié',m.name+' est en ligne (qualité réelle '+Math.round(m.q)+').','good');
 },
 aiShelve:id=>{const m=aiLab().models.find(x=>x.id===Number(id));if(m&&m.status==='eval')m.status='shelved';},
 aiRetire:id=>{const m=aiLab().models.find(x=>x.id===Number(id));if(m&&(m.status==='live'||m.status==='shelved'||m.status==='eval'))m.status='retired';aiSynRefresh();},
 aiComply:i=>{
  const e=aiLab(), r=e.regs[i];
  if(!r||r.until<=s.t||r.complied)throw Error('Rien à régulariser.');
  if(r.type===1||r.type===2)throw Error('Cette mesure ne se négocie pas : elle s’applique à tous.');
  const fee=r.type===0?round(250000+e.fin.ema*90*.03):round(1500000+AI_CLASSES[2][2]*.3);
  requireCash(fee);r.complied=1;r.fee=fee;
  aiLog('Mise en conformité','« '+AI_REG[r.type][0]+' » : régularisé pour '+compact(fee)+'.','good');
 },
 aiRenew:()=>{ /* renouvelle les contrats d'énergie à prix fixe expirés */
  const e=aiLab();let n=0;
  for(const d of e.dcs)if(d.contract===1&&d.lockUntil<=s.t){const base=.11*countries[d.country].energy*clip(s.macroData.energy||1,.5,3);d.lock=base*1.12;d.lockUntil=s.t+3*AI_YEAR;n++;}
  if(!n)throw Error('Aucun contrat à renouveler.');
 }
});
