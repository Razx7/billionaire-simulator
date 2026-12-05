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
/* démarrage adouci (hors x6Legacy) : acceptation automatique dès 1 contrat livré en Détente et Normal (3 sinon) ;
   en Détente, frais de vie à moitié prix pendant les 10 premiers jours de jeu */
const x6Soft=()=>!x6Legacy&&['relax','normal'].includes(s.profile?.mode);
const x6AutoNeed=()=>x6Soft()?1:3;
const x6LifeEase=()=>!x6Legacy&&s.profile?.mode==='relax'&&s.t<DAY*10?.5:1;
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
 const {num,int,obj,arr}=SAN;
 const txt=(x,n,def='')=>String(typeof x==='string'||typeof x==='number'?x:def).replace(/[\u0000-\u001f<>&"'\\]/g,'').trim().slice(0,n);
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
onEnsure(ensureX6);
