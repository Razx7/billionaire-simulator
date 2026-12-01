/* === V6.1 : REVENUS — CARRIÈRE, CLIENTS, ÉNERGIE, CHARGES, IMPÔTS ===
   Remplace les missions instantanées : tu progresses par statuts (Étudiant → Dirigeant), tu acceptes des contrats clients à livrer avant une échéance,
   avec avance, délai de paiement, impayés, annulations et concurrence. Ta capacité de travail dépend de ton énergie. Les frais de vie et les impôts
   sont prélevés en continu, y compris sur les revenus des médias, de l'IA, des productions et des brevets. État dans s.v4.x6 (assaini par ensureX6()).
   Les tirages sont des fonctions pures de (graine, jour, rang) : rng() n'est jamais appelé. x6Legacy=true rétablit l'ancien fonctionnement (tests). */
var x6Checked;
let x6Legacy=false, careerTab=0, offerSort=0;
const X6_LV=['Étudiant','Employé','Freelance','Consultant','Associé','Dirigeant'];
const X6_EXP=[0,15,45,110,250,500], X6_DIP=[-1,-1,0,1,3,4];
const X6_CAP=l=>3+1.2*l, X6_SLOTS=[2,3,3,4,5,6];
const X6_TAX=[.06,.14,.22,.30,.36,.40];
const X6_COST=[22,95,320,1050,4000,16000];
const X6_LIFE=[['Sobre',.7,-3,0],['Standard',1,0,0],['Confortable',1.5,4,.008],['Luxe',2.5,8,.02]]; /* nom, coût, énergie / jour, réputation / jour */
const X6_REG=[['Repos',0,15],['Normal',1,0],['Intensif',1.4,-8],['Marathon',1.8,-18]]; /* nom, rendement, énergie / jour */
const X6_G=[ /* nom, valeur min, max, effort min, max, délai min, max (jours), délais de paiement, risque d'annulation / jour, risque d'impayé */
 ['Petits services',30,90,2,5,3,7,[0],.004,0],
 ['Emploi salarié',200,600,4,9,6,12,[0,0,15],.004,.01],
 ['Freelance',700,2400,6,14,8,20,[0,15,30,45],.006,.04],
 ['Conseil',3000,11000,10,22,12,30,[30,45,60],.007,.05],
 ['Projets d’associé',18000,70000,18,40,20,50,[30,60,75],.009,.07],
 ['Direction',120000,520000,30,70,30,70,[45,60,90],.011,.09]];
const X6_TITLES=[
 ['Tournée de livraison','Cours particuliers','Garde d’enfants','Entretien de jardin','Lavage de véhicules','Manutention de week-end'],
 ['Poste de vendeur','Assistant administratif','Agent logistique','Support client','Aide comptable','Technicien de maintenance'],
 ['Site vitrine','Refonte graphique','Montage vidéo','Rédaction et traduction','Automatisation de tâches','Maquettes d’application'],
 ['Audit de gestion','Plan de croissance','Optimisation logistique','Étude de marché','Restructuration d’équipe','Stratégie commerciale'],
 ['Reprise d’un atelier','Programme de modernisation','Partenariat industriel','Déploiement national','Ouverture d’une filiale','Plan de financement'],
 ['Direction d’un groupe','Redressement d’une société','Fusion-acquisition','Programme d’investissement','Mandat de gouvernance','Transformation numérique']];
const X6_PRE=['Maison','Atelier','Groupe','Cabinet','Studio','Compagnie','Banque','Fonderie','Agence','Laboratoires','Coopérative','Manufacture'];
const X6_SUF=['Bellerive','Moreau','Quartz','Vauban','Orion','Lambert','Sorel','Auvergne','Montclair','Delacroix','Fontaine','Marceau','Verdier','Castel','Lenoir','Hautecourt'];
const X6_SOURCES={'Revenus médias':'Studio média','Revenus IA':'Laboratoire d’IA','Recettes de production':'Studio de production','Négoce international':'Commerce international','Marché public':'Marchés publics','Revente immobilière':'Rénovation-revente','Achat-revente':'Revente & projets','Royalties':'Brevets','Signature de licence':'Brevets','Signature de sponsoring':'Studio média','Contrat client':'Carrière'};
const X6_TAXED=new Set(['Revenus médias','Revenus IA','Recettes de production','Royalties']);
const X6_BRACKETS=[[20000,.08],[200000,.15],[Infinity,.22]]; /* impôt mensuel sur les revenus d'activité hors carrière */
const x6D=()=>Math.floor(s.t/DAY);
const x6H=(k,a,b)=>hash32(s.v4.ext.salt+900+k,a,b);
const x6Lerp=(a,b,t)=>a+(b-a)*clip(t,0,1);

function defaultX6(){
 return {lvl:0,exp:0,rep:30,energy:100,life:1,regimen:1,burnUntil:0,auto:0,board:[],active:[],invoices:[],seq:1,arrears:0,heatUntil:0,heatAdd:0,
  month:{start:0,gross:0,tax:0,live:0,other:0,otherTax:0,src:{}},hist:[],stats:{done:0,late:0,cancelled:0,defaults:0,earned:0,tax:0},log:[]};
}
function ensureX6(){
 if(!x6Checked)x6Checked=new WeakSet();
 const v=s.v4;
 if(v.x6&&x6Checked.has(v.x6))return;
 const fresh=!v.x6, src=v.x6&&typeof v.x6==='object'?v.x6:{}, d=defaultX6();
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const txt=(x,n,def='')=>String(x??def).replace(/[\u0000-\u001f<>&"'\\]/g,'').trim().slice(0,n);
 const big=1e15, e={};
 e.exp=fresh?int(s.xp,0,1e6,0):int(src.exp,0,1e6,0);
 e.lvl=int(src.lvl,0,5,0);
 if(fresh){e.lvl=0;for(let l=1;l<=5;l++)if(e.exp>=X6_EXP[l]&&(X6_DIP[l]<0||s.diplomas[X6_DIP[l]]))e.lvl=l;}
 e.rep=num(src.rep,0,100,30);e.energy=num(src.energy,0,100,100);e.life=int(src.life,0,3,1);e.regimen=int(src.regimen,0,3,1);
 e.burnUntil=num(src.burnUntil,0,1e9,0);e.auto=src.auto?1:0;e.seq=int(src.seq,1,1e9,1);e.arrears=num(src.arrears,0,big,0);
 e.heatUntil=num(src.heatUntil,0,1e9,0);e.heatAdd=num(src.heatAdd,0,2,0);
 const offer=(o,withProg)=>{
  const g=int(o.g,0,5,0);
  const r={id:int(o.id,1,1e9,1),g,client:txt(o.client,40,'Client'),title:txt(o.title,60,'Contrat'),value:num(o.value,1,big,1),effort:num(o.effort,.5,500,2),due:num(o.due,0,1e9,0),
   terms:int(o.terms,0,365,0),adv:int(o.adv,0,100,0),risk:num(o.risk,0,.2,.005),def:num(o.def,0,1,0),prem:o.prem?1:0};
  if(withProg){r.prog=num(o.prog,0,r.effort,0);r.start=num(o.start,0,1e9,0);r.late=o.late?1:0;r.advPaid=num(o.advPaid,0,big,0);}
  else r.exp=num(o.exp,0,1e9,0);
  return r;
 };
 e.board=arr(src.board,12).map(o=>offer(o,false));
 e.active=arr(src.active,6).map(o=>offer(o,true));
 e.invoices=arr(src.invoices,30).map(o=>({id:int(o.id,1,1e9,1),client:txt(o.client,40,'Client'),title:txt(o.title,60,'Contrat'),amount:num(o.amount,0,big,0),due:num(o.due,0,1e9,0),
  state:o.state==='dispute'?'dispute':'wait',def:num(o.def,0,1,0),g:int(o.g,0,5,0)}));
 const mo=obj(src.month), srcs={};
 for(const k of Object.values(X6_SOURCES))if(typeof obj(mo.src)[k]==='number')srcs[k]=num(mo.src[k],0,big,0);
 e.month={start:num(mo.start,0,1e9,0),gross:num(mo.gross,0,big,0),tax:num(mo.tax,0,big,0),live:num(mo.live,0,big,0),other:num(mo.other,0,big,0),otherTax:num(mo.otherTax,0,big,0),src:srcs};
 e.hist=arr(src.hist,6).map(o=>({gross:num(o.gross,0,big,0),tax:num(o.tax,0,big,0),live:num(o.live,0,big,0),other:num(o.other,0,big,0),otherTax:num(o.otherTax,0,big,0)}));
 const st=obj(src.stats);e.stats={};for(const k of Object.keys(d.stats))e.stats[k]=num(st[k],0,big,0);
 e.log=arr(src.log,25).map(o=>[num(o[0],0,1e9,0),txt(o[1],60),txt(o[2],200),['good','bad','info'].includes(o[3])?o[3]:'info']).filter(x=>x[1]);
 v.x6=e;x6Checked.add(e);
 if(!x6Legacy)s.auto=false;
 if(!e.board.length)for(let k=0;k<5;k++)e.board.push(x6Offer(x6D(),k+1,false,true));
}
const x6=()=>{ensureX6();return s.v4.x6;};
const x6Log=(title,detail,tone='info')=>{const x=x6();x.log.unshift([s.t,title,detail,tone]);if(x.log.length>25)x.log.length=25;log(title,detail,tone);};

/* ---------- Marché de l'emploi ---------- */
const x6Mult=()=>clip((macro()[1]||1),.7,1.3);
function x6Heat(){
 const x=x6(), day=x6D(), w=.7+.8*x6H(50,Math.floor(day/20),1), m=Math.max(0,1-clip(macro()[1]||1,.5,1.5));
 return clip(w+m+(x.heatUntil>day?x.heatAdd:0),.4,2.4);
}
const x6HeatLabel=h=>h<.9?'Faible':h<1.4?'Normale':h<1.9?'Forte':'Très forte';
function x6ValueMult(){const x=x6();return x6Mult()*(.85+.3*x.rep/100)*(1+.08*s.skills[1])*(1+.025*s.prestige);}
function x6Offer(day,k,prem,seed){
 const x=s.v4.x6, h=n=>x6H(10+n+(k%13)*17,day,k);
 let g=x.lvl;const r=h(1);
 if(x.lvl===0)g=r<.8?0:1;else g=r<.55?x.lvl:r<.8?x.lvl-1:Math.min(5,x.lvl+1);
 g=clip(g,0,5);
 if(seed)g=Math.min(g,x.lvl);
 const G=X6_G[g], t=h(2), u=h(3);
 const effort=Math.round(x6Lerp(G[3],G[4],.7*t+.3*u));
 const value=round(x6Lerp(G[1],G[2],.7*t+.3*(1-u))*x6ValueMult()*(prem?1.5:1));
 const due=Math.max(Math.round(x6Lerp(G[5],G[6],h(5))),Math.ceil(effort/X6_CAP(g))+3);
 const terms=G[7][Math.floor(h(6)*G[7].length)];
 return {id:x.seq++,g,client:X6_PRE[Math.floor(h(8)*X6_PRE.length)]+' '+X6_SUF[Math.floor(h(9)*X6_SUF.length)],title:X6_TITLES[g][Math.floor(h(10)*6)],
  value,effort,due,terms,adv:terms>=30?20:terms>=15?10:0,risk:G[8]*(.6+.8*h(7)),def:G[9]*(.6+.8*h(12)),prem:prem?1:0,exp:day+(prem?10:3+Math.floor(h(11)*6))};
}
const x6Pool=()=>{const x=x6();const burn=x.burnUntil>x6D();return burn?0:X6_CAP(x.lvl)*X6_REG[x.regimen][1]*(.6+.4*x.energy/100)*(1+.07*s.skills[0])*(1+aiCareerBoost());};
const x6Quality=()=>{const x=x6();return clip(.78+.22*x.energy/100+.002*(x.rep-30),.55,1.1);};
const x6LifeCost=()=>{const x=x6();return round(X6_COST[x.lvl]*X6_LIFE[x.life][1]+.00002*Math.max(0,worth()));};
function x6Receive(amount,title){
 const x=x6(), tax=round(amount*X6_TAX[x.lvl]), net=round(amount-tax);
 give(net);journal('Contrat client',net,title);
 x.month.gross=round(x.month.gross+amount);x.month.tax=round(x.month.tax+tax);x.stats.earned=round(x.stats.earned+amount);x.stats.tax=round(x.stats.tax+tax);
 x.month.src.Carrière=round((x.month.src.Carrière||0)+net);
}
function x6Debt(amount){ /* paie ce qu'il peut, le reste devient une dette */
 const x=x6(), paid=Math.min(Math.max(0,s.cash),amount);
 if(paid>0)spend(paid);
 if(amount>paid)x.arrears=round(x.arrears+amount-paid);
}
const x6Tax=base=>{let tax=0,prev=0;for(const [lim,r] of X6_BRACKETS){if(base>prev)tax+=(Math.min(base,lim)-prev)*r;prev=lim;}return round(tax);};
const x6Status=()=>{const x=x6();const n=x.lvl<5?X6_EXP[x.lvl+1]:null;const dipOk=x.lvl>=5||X6_DIP[x.lvl+1]<0||s.diplomas[X6_DIP[x.lvl+1]];return {next:n,expOk:n!==null&&x.exp>=n,dipOk,can:n!==null&&x.exp>=n&&dipOk};};

/* ---------- Boucle quotidienne ---------- */
function x6Daily(){
 if(x6Legacy)return;
 ensureX6();
 const x=s.v4.x6, day=x6D();
 if(!x.month.start)x.month.start=day;
 /* dette : remboursée dès que la trésorerie le permet, intérêts de 0,1 % par jour */
 if(x.arrears>0){
  x.arrears=round(Math.min(x.arrears*1.001,x6LifeCost()*120));
  const pay=Math.min(x.arrears,Math.max(0,s.cash));if(pay>0){spend(pay);x.arrears=round(x.arrears-pay);}
  if(x.arrears>0)x.rep=Math.max(0,x.rep-.15);
 }
 /* énergie */
 const burn=x.burnUntil>day;
 x.energy=clip(x.energy+(burn?15:X6_REG[x.regimen][2])+X6_LIFE[x.life][2]*(burn?0:1),0,100);
 x.rep=clip(x.rep+X6_LIFE[x.life][3]*(1-x.rep/115)-(x.rep>40?.02:0),0,100);
 if(!burn&&x.energy<=0){x.burnUntil=day+8;x.energy=0;x.rep=Math.max(0,x.rep-5);x6Log('Épuisement','Tu t’effondres : 8 jours de repos forcé, réputation −5.','bad');}
 /* travail sur les contrats en cours (échéance la plus proche d'abord) */
 let pool=x6Pool();
 const order=[...x.active].sort((a,b)=>a.due-b.due);
 for(const c of order){
  if(pool<=0)break;
  const use=Math.min(pool,c.effort-c.prog);c.prog+=use;pool-=use;
 }
 const q=x6Quality(), heat=x6Heat();
 for(const c of [...x.active]){
  if(c.prog>=c.effort-1e-9){ /* livraison */
   x.active.splice(x.active.indexOf(c),1);
   const lateDays=Math.max(0,day-c.due);
   let amount=round((c.value-c.advPaid)*(q<.8?.9:1));
   if(lateDays>0){amount=round(Math.max(0,amount-c.value*Math.min(.4,.02*lateDays)));x.stats.late++;x.rep=Math.max(0,x.rep-1.5);}
   else x.rep=clip(x.rep+(q>=.9?.8:.3)*(1-x.rep/115),0,100);
   x.exp+=1+Math.floor(c.effort/20);x.stats.done++;s.xp++;s.stats.jobs++;s.lifetimeJobs++;s.credit=Math.min(900,s.credit+(s.stats.jobs%4===0?3:0));
   if(c.terms<=0)x6Receive(amount,c.title);
   else x.invoices.push({id:c.id,client:c.client,title:c.title,amount,due:day+c.terms,state:'wait',def:c.def,g:c.g});
   x6Log('Contrat livré',c.client+' · '+c.title+(lateDays>0?' (en retard de '+lateDays+' j)':'')+' : '+(c.terms<=0?'encaissé':'facture de '+compact(amount)+' à '+c.terms+' j')+'.',lateDays>0?'bad':'good');
   continue;
  }
  if(day-c.due>=14){ /* le client résilie après deux semaines de retard */
   x.active.splice(x.active.indexOf(c),1);x.stats.cancelled++;x.rep=Math.max(0,x.rep-4);x6Debt(c.advPaid);
   x6Log('Contrat résilié',c.client+' résilie « '+c.title+' » après 14 jours de retard : avance restituée, réputation −4.','bad');continue;
  }
  if(day>c.due&&!c.late){c.late=1;x6Log('Contrat en retard',c.client+' · '+c.title+' : des pénalités de 2 % par jour courent.','bad');}
  if(x6H(60+c.id%50,day,c.id)<c.risk*(1+(1-x.rep/100))){ /* annulation par le client */
   x.active.splice(x.active.indexOf(c),1);x.stats.cancelled++;
   const comp=round(c.value*.25*(c.prog/c.effort));if(comp>0)x6Receive(comp,'Indemnité · '+c.title);
   x6Log('Contrat annulé',c.client+' annule « '+c.title+' »'+(comp>0?' : indemnité de '+compact(comp)+' (avance conservée).':' (avance conservée).'),'bad');
  }
 }
 /* factures */
 for(const inv of [...x.invoices]){
  if(inv.state==='wait'&&day>=inv.due){
   if(x6H(70+inv.id%40,day,inv.id)<inv.def*(x6Mult()<1?1.5:1)){
    inv.state='dispute';inv.due=day+30;x.stats.defaults++;
    x6Log('Facture contestée',inv.client+' conteste « '+inv.title+' » : litige de 30 jours.','bad');
   }else{x.invoices.splice(x.invoices.indexOf(inv),1);x6Receive(inv.amount,inv.title);x6Log('Facture réglée',inv.client+' paie '+compact(inv.amount)+' (avant prélèvements).','good');}
  }else if(inv.state==='dispute'&&day>=inv.due){
   x.invoices.splice(x.invoices.indexOf(inv),1);
   if(x6H(80+inv.id%40,day,inv.id)<.55){const a=round(inv.amount*.7);x6Receive(a,inv.title);x6Log('Litige réglé','Accord à 70 % : '+compact(a)+'.','info');}
   else x6Log('Facture perdue',inv.client+' ne paiera jamais « '+inv.title+' » ('+compact(inv.amount)+').','bad');
  }
 }
 /* frais de vie */
 const cost=x6LifeCost();
 if(x.arrears<cost*90){x6Debt(cost);x.month.live=round(x.month.live+cost);} /* au-delà de 90 jours de frais impayés, la dette n'augmente plus */
 /* marché : expiration, concurrence, nouvelles offres */
 x.board=x.board.filter(o=>o.exp>day&&(o.prem||x6H(90+o.id%60,day,o.id)>=clip(.025*heat,0,.08)));
 const n=Math.floor(x6H(5,day,1)*(2+1.5*x6Mult())*(.6+.8*x.rep/100)*(1.25-.25*heat)+.35);
 for(let k=0;k<n&&x.board.length<10;k++)x.board.push(x6Offer(day,k+1,false));
 /* aléas */
 if(x6H(1,day,1)<.010){const c=round(X6_COST[x.lvl]*6);x6Debt(c);x6Log('Panne de matériel','Réparation et remplacement : '+compact(c)+'.','bad');}
 if(x6H(2,day,1)<.007){x.energy=Math.max(0,x.energy-35);x6Log('Grippe','Tu perds 35 points d’énergie.','bad');}
 if(x6H(3,day,1)<.012&&x.board.length<12){x.board.push(x6Offer(day,99,true));x6Log('Un ancien client revient','Une offre premium (+50 %) est sur le marché, sans concurrence pendant 10 jours.','good');}
 if(x6H(4,day,1)<.005){x.heatUntil=day+30;x.heatAdd=.5;x6Log('Concurrent agressif','Les offres partent plus vite pendant 30 jours.','bad');}
 if(x.lvl>=2&&x6H(6,day,1)<.004){const base=x.hist.slice(0,2).reduce((a,h)=>a+h.gross,0)+x.month.gross;const fine=round(base*.04);if(fine>0){x6Debt(fine);x6Log('Contrôle fiscal','Redressement de '+compact(fine)+' sur tes revenus déclarés.','bad');}}
 /* acceptation automatique */
 if(x.auto&&(hasManager()||x.exp>=3))x6AutoAccept();
 /* clôture du mois */
 if(day-x.month.start>=30){
  const tax=x6Tax(x.month.other);
  if(tax>0){x6Debt(tax);x.month.otherTax=tax;}
  x.hist.unshift({gross:x.month.gross,tax:x.month.tax,live:x.month.live,other:x.month.other,otherTax:x.month.otherTax});if(x.hist.length>6)x.hist.length=6;
  x6Log('Clôture du mois','Revenus de carrière '+compact(x.month.gross)+' · prélèvements '+compact(x.month.tax+x.month.otherTax)+' · frais de vie '+compact(x.month.live)+'.','info');
  x.month={start:day,gross:0,tax:0,live:0,other:0,otherTax:0,src:{}};
 }
}
function extrasDay6(){x6Daily();}
function x6AutoAccept(){
 const x=x6(), day=x6D(), pool=Math.max(.5,X6_CAP(x.lvl)*(.6+.4*x.energy/100));
 while(x.active.length<X6_SLOTS[x.lvl]){
  const used=sum(x.active,c=>c.effort-c.prog), ok=x.board.filter(o=>o.g<=x.lvl&&o.risk<=.009&&o.terms<=45&&o.due>=Math.ceil((used+o.effort)/pool*1.3));
  if(!ok.length)break;
  ok.sort((a,b)=>b.value/b.effort-a.value/a.effort);
  x6Accept(ok[0].id,true);
 }
}
function x6Accept(id,silent){
 const x=x6(), day=x6D(), o=x.board.find(b=>b.id===Number(id));
 if(!o)throw Error('Cette offre n’est plus disponible.');
 if(o.g>x.lvl)throw Error('Statut insuffisant : il faut être « '+X6_LV[o.g]+' ».');
 if(x.active.length>=X6_SLOTS[x.lvl])throw Error('Tu as déjà '+X6_SLOTS[x.lvl]+' contrats en cours, le maximum de ton statut.');
 x.board.splice(x.board.indexOf(o),1);
 const c={...o,prog:0,start:day,late:0,advPaid:0};delete c.exp;
 c.due=day+o.due;
 const adv=round(o.value*o.adv/100);
 x.active.push(c);
 if(adv>0){c.advPaid=adv;x6Receive(adv,'Avance · '+o.title);}
 if(!silent)notice('Contrat accepté · '+o.client+' · '+o.title+(adv>0?' · avance de '+compact(adv):''),'good');
}

/* ---------- Actions ---------- */
const x6Msg='Les missions instantanées ont été remplacées par la Carrière : accepte un contrat client dans Revenus › Carrière.';
const _startJobX6=startJob;
startJob=function(i){if(!x6Legacy){s.auto=false;return;}return _startJobX6(i);};
Object.assign(actions,{
 job:i=>{if(!x6Legacy)throw Error(x6Msg);return _startJobX6(i);},
 auto:()=>{if(!x6Legacy)throw Error(x6Msg);if(!hasManager()&&!s.auto)throw Error('Il faut recruter un manager ou un directeur général.');s.auto=!s.auto;},
 contract:i=>{if(!x6Legacy)throw Error(x6Msg);if(!licensed(i)||s.xp<jobs[i].xp)throw Error('Expérience ou diplôme requis.');s.contract=i;s.autoJob=i;s.auto=true;},
 x6Accept:id=>x6Accept(id,false),
 x6Abandon:id=>{
  const x=x6(), c=x.active.find(a=>a.id===Number(id));
  if(!c)throw Error('Contrat introuvable.');
  const pen=round(c.advPaid+c.value*.1);
  x.active.splice(x.active.indexOf(c),1);x6Debt(pen);x.rep=Math.max(0,x.rep-3);
  x6Log('Contrat abandonné',c.client+' : avance remboursée et pénalité de 10 % ('+compact(pen)+'), réputation −3.','bad');
 },
 x6Promote:()=>{
  const x=x6(), st=x6Status();
  if(!st.can)throw Error(st.next===null?'Statut maximal atteint.':!st.expOk?'Expérience insuffisante : '+x.exp+' / '+st.next+'.':'Diplôme requis : « '+diplomas[X6_DIP[x.lvl+1]][0]+' ».');
  x.lvl++;x6Log('Nouveau statut','Tu deviens « '+X6_LV[x.lvl]+' » : contrats plus lucratifs, mais frais de vie et prélèvements plus élevés.','good');
 },
 x6Auto:()=>{const x=x6();if(!x.auto&&!(hasManager()||x.exp>=3))throw Error('Disponible après 3 contrats livrés, ou avec un manager.');x.auto=x.auto?0:1;},
 x6Tab:i=>{careerTab=Number(i);render(true);},
 x6Rest:()=>{const x=x6();x.regimen=0;},
 x6Skip:id=>{const x=x6();x.board=x.board.filter(o=>o.id!==Number(id));render(true);}
});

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
 const chart='<div class="x6chart" role="img" aria-label="Revenus et charges des derniers mois">'+bars.map(b=>'<div class="x6col'+(b.cur?' cur':'')+'"><div class="x6pair"><i class="inc" style="height:'+Math.round((b.gross+b.other)/mx*100)+'%"></i><i class="out" style="height:'+Math.round((b.live+b.tax+b.otherTax)/mx*100)+'%"></i></div><small>'+(b.cur?'En cours':'')+'</small></div>').join('')+'</div>';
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
  +'<div class="actions">'+button(x.auto?'Acceptation automatique : activée':'Acceptation automatique','x6Auto',0,0,false,x.auto?'primary':'')+'</div></div></section>';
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

const _handleChangeX6=handleChange;
handleChange=function(target){
 const id=target.id, num=Number(target.value);
 if(id==='x6Regimen'){if(!canWrite())return;x6().regimen=clip(num|0,0,3);save();render(true);return;}
 if(id==='x6Life'){if(!canWrite())return;x6().life=clip(num|0,0,3);save();render(true);return;}
 if(id==='x6Sort'){offerSort=clip(num|0,0,3);render(true);return;}
 _handleChangeX6(target);
};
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


