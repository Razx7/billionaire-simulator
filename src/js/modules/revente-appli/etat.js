/* ===== Revendo : appli de petites annonces sur un téléphone (achat-revente d'occasion) — état et acheteurs =====
   Remplace la revente instantanée (« Mettre en vente et encaisser » à ~+70 %, rejouable à l'infini) hors x6Legacy :
   - achat : quelques annonces « bonnes affaires » par jour de jeu (LBC_DEALS), valables 2 jours, prix variables (bonne affaire… cher) ;
   - vente : tu publies une annonce au prix de ton choix ; des acheteurs fictifs arrivent au fil du temps de jeu (moins nombreux si
     c'est cher), chacun avec un caractère (pressé, radin, marchandeur, sympa) et un budget caché (78 à 108 % de la cote) ;
     ils font une offre ; tu acceptes, refuses ou fais une contre-offre ; sans réponse, ils s'en vont.
   Tout est tiré par hash32(graine ^ annonce, acheteur, n°) : un rechargement ne rejoue rien ; les événements dépendent de s.t, donc
   le rattrapage hors connexion les fait vivre aussi (onDay). Aucun rng(). Neutre en x6Legacy (ancienne revente inchangée).
   État s.v4.lbc = {n : compteur d'identifiants, day : dernier jour d'annonces, deals:[{id,i,p,d}], ads:[{id,i,b,bs,f,ask,t0,nb,st,cv:[…]}],
   u : messages non lus, sold, gain}. Conversation {k, nm, ps, b, st (0 offre en attente de toi, 1 ta contre-offre attend l'acheteur,
   2 parti, 3 vendu, 4 fermé), off, c, r, ts, m:[[qui 0 acheteur/1 toi/2 appli, modèle, montant]]}. Assaini par ensureLbc. */
const LBC_DEALS=3, LBC_MAX=12, LBC_DEAL_DAYS=2;
const LBC_NAMES=['Julie','Karim','Sophie','Thomas','Inès','Marc','Léa','Hugo','Nadia','Paul','Chloé','Yanis','Emma','Lucas','Sarah','Bruno','Amélie','Mehdi','Camille','Antoine'];
/* caractères : [nom, 1re offre (× budget), tours de marchandage, patience (jours), délai de réponse (jours)] */
const LBC_PS=[['Pressé',.96,1,.6,.04],['Radin',.68,1,2,.2],['Marchandeur',.78,3,1.5,.12],['Sympa',.9,2,1.2,.08]];
/* modèles de messages : {o} offre, {a} prix affiché, {c} contre-offre */
const LBC_TXT={
 hi:[['Bonjour, toujours dispo ? Je passe ce soir pour {o}.','Salut ! Je le prends à {o}, je suis pressé.'],
     ['{o} et je viens le chercher.','Bonjour, vous feriez {o} ? C’est mon prix.'],
     ['Bonjour ! Intéressé, mais {a} c’est un peu cher… {o} ?','Salut, on peut discuter ? Je propose {o}.'],
     ['Bonjour, très belle annonce ! {o}, ça vous irait ?','Bonjour, je serais ravie de le prendre pour {o}.']],
 full:['Bonjour, je prends au prix affiché ({o}) !','Je prends à {o}, c’est parfait.'],
 deal:['Ok pour {c}, marché conclu !','Ça marche pour {c}. Je vous envoie le paiement.'],
 up:['{c}, c’est trop pour moi… {o} ?','Je peux monter à {o}, pas plus.','Allez, {o} et on n’en parle plus ?'],
 bye:['Trop cher pour moi, bonne continuation.','Tant pis, je vais chercher ailleurs.'],
 late:['Pas de réponse… je passe mon tour.','Bon, j’ai trouvé ailleurs, désolé !'],
 no:['Dommage. Bonne journée !','D’accord, tant pis.'],
 me:['Bonjour, oui c’est d’accord pour {o} !','Non merci, ce n’est pas assez.','Je peux le laisser à {c}.'],
 sys:['Paiement reçu : {o}. Article vendu !','Article vendu à un autre acheteur.','Annonce retirée.','Aucun acheteur pour l’instant… baisse ton prix ?']
};
const lbcOn=()=>typeof x6Legacy==='undefined'||!x6Legacy;
const lbcU=(a,b,c)=>hash32(((s&&s.seed)|0)^Math.imul(a|0,0x2545F491),b|0,c|0);
function ensureLbc(){
 if(!s||!s.v4)return;
 /* assaini SUR PLACE : les objets gardent leur identité (worth() et les actions rappellent ensureV4 en cours de route) */
 const {num,int,obj,arr}=SAN,n=resaleCatalog.length;
 if(s.v4.lbc!==obj(s.v4.lbc))s.v4.lbc={};
 const L=s.v4.lbc;
 L.n=int(L.n,1,1e9,1);L.day=int(L.day,-1,1e9,-1);L.u=int(L.u,0,999,0);L.sold=int(L.sold,0,1e9,0);L.gain=num(L.gain,-1e15,1e15,0);
 L.deals=arr(L.deals,8).filter(d=>Number.isInteger(d.i)&&d.i>=0&&d.i<n);
 L.deals.forEach(d=>{d.id=int(d.id,1,1e9,1);d.p=num(d.p,1,1e7,resaleCatalog[d.i][1]);d.d=int(d.d,0,1e9,0);});
 L.ads=arr(L.ads,LBC_MAX).filter(a=>Number.isInteger(a.i)&&a.i>=0&&a.i<n);
 L.ads.forEach(a=>{
  const bs=resaleCatalog[a.i][2];
  a.id=int(a.id,1,1e9,1);a.b=num(a.b,0,1e7,resaleCatalog[a.i][1]);a.bs=num(a.bs,1,1e7,bs);a.f=num(a.f,1,1e7,bs);a.ask=num(a.ask,1,a.f*3,a.f);
  a.t0=int(a.t0,0,1e12,0);a.nb=int(a.nb,0,4,0);a.st=int(a.st,0,2,0);
  a.cv=arr(a.cv,4);
  a.cv.forEach(c=>{c.k=int(c.k,0,3,0);c.nm=int(c.nm,0,LBC_NAMES.length-1,0);c.ps=int(c.ps,0,LBC_PS.length-1,0);c.b=num(c.b,1,a.f*1.2,a.f);c.st=int(c.st,0,4,2);
   c.off=num(c.off,0,a.f*3,0);c.c=num(c.c,0,a.f*3,0);c.r=int(c.r,0,9,0);c.ts=int(c.ts,0,1e12,0);
   c.m=(Array.isArray(c.m)?c.m:[]).slice(-14).filter(x=>Array.isArray(x)&&x.length===3).map(x=>[int(x[0],0,2,2),int(x[1],0,40,0),num(x[2],0,1e9,0)]);});
 });
}
/* un acheteur de l'annonce a : arrivée, budget, caractère, prénom (fonctions pures) */
function lbcBuyer(a,k){
 return {at:a.t0+Math.round(DAY*(.15+2.4*lbcU(a.id,k,1))),b:Math.round(a.f*(.78+.3*lbcU(a.id,k,2))),
  ps:Math.floor(lbcU(a.id,k,3)*LBC_PS.length),nm:Math.floor(lbcU(a.id,k,4)*LBC_NAMES.length)};
}
/* nombre d'acheteurs selon le prix demandé par rapport à la cote */
function lbcCount(ask,f,id){
 const r=ask/f;
 return r<=.9?4:r<=1?3:r<=1.1?2:r<=1.25?1:r<=1.4?(lbcU(id,9,9)<.5?1:0):0;
}
const lbcFair=i=>Math.round(resaleCatalog[i][2]*macro()[1]);
const lbcStockCount=()=>s.v4.resaleStock.length+s.v4.lbc.ads.filter(a=>a.st===0).length;
/* annonces d'achat du jour : prix de 80 à 150 % du prix chiné habituel (bonne affaire… cher) */
function lbcDeals(day){
 const out=[],n=resaleCatalog.length;
 for(let j=0;j<LBC_DEALS;j++){
  const u=lbcU(day,j,11),i=Math.min(n-1,Math.floor(Math.pow(u,1.4)*n));
  out.push({id:0,i,p:Math.round(resaleCatalog[i][1]*(.8+.7*lbcU(day,j,12))),d:day});
 }
 return out;
}
function lbcMsg(c,w,t,v){c.m.push([w,t,Math.round(v||0)]);if(c.m.length>14)c.m.splice(0,c.m.length-14);}
/* vente conclue : encaissement, journal, autres conversations fermées */
function lbcSell(a,c,price){
 transferIn(price);
 const L=s.v4.lbc,name=resaleCatalog[a.i][0],profit=Math.round(price-a.b);
 journal('Achat-revente',profit,name+' (Revendo)');
 L.sold++;L.gain+=profit;a.st=1;c.st=3;lbcMsg(c,2,0,price);
 a.cv.forEach(o=>{if(o!==c&&o.st<2){o.st=4;lbcMsg(o,2,1,0);}});
 if(!offlineRunning&&typeof notice==='function'&&s.notifications!==false)notice('Revendo : '+name+' vendu '+compact(price)+' ('+(profit>=0?'+':'')+compact(profit)+').','good');
 try{if(typeof phNotify==='function')phNotify('Vendu !',name+' · '+(profit>=0?'+':'')+compact(profit),1,'ok');}catch(e){}
}
let lbcNewMsgs=0;
/* fait avancer l'appli jusqu'à s.t (idempotent : rien ne dépend du moment de l'appel) */
function lbcSync(){
 if(!lbcOn()||!s||!s.v4)return;
 if(!s.v4.lbc||!Array.isArray(s.v4.lbc.ads))ensureLbc();
 const L=s.v4.lbc,day=Math.floor(s.t/DAY);
 if(L.day!==day){
  L.deals=L.deals.filter(d=>d.d>day-LBC_DEAL_DAYS);
  if(L.day<day){lbcDeals(day).forEach(d=>{d.id=L.n++;L.deals.push(d);});}
  L.day=day;if(L.deals.length>6)L.deals.splice(0,L.deals.length-6);
 }
 for(const a of L.ads){
  if(a.st!==0)continue;
  /* arrivées */
  for(let k=0;k<a.nb;k++){
   if(a.cv.some(c=>c.k===k))continue;
   const B=lbcBuyer(a,k);if(s.t<B.at)continue;
   const P=LBC_PS[B.ps],off=B.b>=a.ask&&(B.ps===0||B.ps===3)?a.ask:Math.min(a.ask,Math.round(B.b*P[1]));
   const c={k,nm:B.nm,ps:B.ps,b:B.b,st:0,off,c:0,r:0,ts:B.at+Math.round(P[3]*DAY),m:[]};
   if(off>=a.ask)lbcMsg(c,0,8+(k&1),off);else lbcMsg(c,0,B.ps*2+(lbcU(a.id,k,5)<.5?0:1),off);
   a.cv.push(c);L.u++;lbcNewMsgs++;
  }
  /* délais : sans réponse, l'acheteur part ; contre-offre : réponse */
  for(const c of a.cv){
   if(a.st!==0)break;
   const P=LBC_PS[c.ps];
   if(c.st===0&&s.t>=c.ts){c.st=2;lbcMsg(c,0,20+(c.k&1),0);L.u++;lbcNewMsgs++;}
   else if(c.st===1&&s.t>=c.ts){
    if(c.c<=c.b){lbcMsg(c,0,10+(c.r&1),c.c);lbcSell(a,c,c.c);L.u++;lbcNewMsgs++;break;}
    c.r++;
    const up=Math.round(Math.min(c.b,c.off+(c.c-c.off)*.5));
    if(c.r>=P[2]||up<=c.off){c.st=2;lbcMsg(c,0,12+(c.k&1),0);}
    else{c.off=up;c.st=0;lbcMsg(c,0,14+(c.r%3),up);c.ts+=Math.round(P[3]*DAY);}
    L.u++;lbcNewMsgs++;
   }
  }
 }
 /* annonces terminées : gardées 3 jours pour relire les messages */
 L.ads=L.ads.filter(a=>a.st===0||a.cv.some(c=>c.ts>s.t-3*DAY));
}
/* modèles indexés : 0-7 bonjour (caractère×2), 8-9 prix affiché, 10-11 accord, 12-13 départ (trop cher), 14-16 hausse, 20-21 départ (silence),
   22-23 refus reçu ; toi : 30 accepter, 31 refuser, 32 contre-offre ; appli : 0 payé, 1 vendu à un autre, 2 retirée, 3 aucun acheteur */
function lbcText(m,a){
 const [w,t,v]=m,f=x=>compact(x),ask=a?f(a.ask):'';
 let s0;
 if(w===2)s0=LBC_TXT.sys[t]||'';
 else if(w===1)s0=LBC_TXT.me[t-30]||'';
 else s0=t<8?LBC_TXT.hi[t>>1][t&1]:t<10?LBC_TXT.full[t-8]:t<12?LBC_TXT.deal[t-10]:t<14?LBC_TXT.bye[t-12]:t<17?LBC_TXT.up[t-14]:t<22?LBC_TXT.late[t-20]:LBC_TXT.no[t-22];
 return (s0||'').replace('{o}',f(v)).replace('{c}',f(v)).replace('{a}',ask);
}
const lbcWorth=()=>lbcOn()&&s&&s.v4&&s.v4.lbc?sum(s.v4.lbc.ads.filter(a=>a.st===0),a=>a.b):0;
onEnsure(ensureLbc);
onDay(()=>{try{lbcSync();}catch(e){}});
onWorth(lbcWorth);
