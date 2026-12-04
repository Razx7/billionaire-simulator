/* ===== Immo : appli du téléphone pour l'immobilier — acheteurs des biens rénovés et locataires =====
   Ventes : un bien de Rénovation-revente dont les travaux sont finis est mis en vente dans l'appli au prix affiché IMO_ASK × prix estimé ;
   IMO_BUYERS acquéreurs viennent visiter (budget caché 92 à 110 % du prix estimé, caractères de Revendo) et font une offre ; tu acceptes,
   refuses ou fais une contre-offre, comme sur Revendo. Vente signée : même comptabilité que « Revendre » (frais de vente, chantier soldé).
   Le bouton « Vendre à l'agence » de la page reste (prix estimé, tout de suite) ; les frais de portage courent pendant la négociation.
   Sans accord, une nouvelle vague de visites arrive.
   Locataires : (1) un logement loué qui se libère (vacance du noyau) reçoit 3 candidatures — dossier en béton (emménage demain),
   entrée immédiate (note plus basse), famille avec garant — : choisir écourte la vacance et fixe la note du locataire (p.tenant, qui joue sur
   le loyer dans estateFinance) ; (2) de temps en temps (≈ 1 jour sur 25 par logement occupé) un locataire écrit : fuite, chaudière,
   volets, rafraîchissement, retard de loyer : payer (ou accorder) relève sa note, refuser la baisse ; sans réponse en 3 jours, elle baisse plus.
   Tirages : hash32 (graine, identifiants, jour), jamais rng(). Neutre en x6Legacy (lbcOn()).
   État s.v4.imo = {n, sales:[{id,key,ty,f,ask,t0,st,cv:[…conversations de Revendo]}], ten:[{id,e,t0,st,ch,sc,ap}], req:[{id,e,k,t0,st,nm}],
   rd : dernier jour où les demandes ont été tirées, sold, gain}. Assaini sur place par ensureImo. */
const IMO_BUYERS=3, IMO_ASK=1.08, IMO_MAX=8, IMO_REQ_P=1/25, IMO_REQ_LIFE=3, IMO_REQ_MAX=3;
const IMO_NAMES=['Famille Martin','M. Bernard','Mme Petit','SCI Durand','Les Moreau','M. Laurent','Mme Garcia','Famille Roux','M. Fontaine','Mme Chevalier','Les Girard','M. Lambert'];
const IMO_TEN=['Claire','Julien','Fatou','Romain','Élodie','Samir','Manon','Kevin','Aïcha','Pierre','Laura','Nicolas'];
/* modèles de messages, mêmes indices que Revendo (lbcText) */
const IMO_TXT={
 hi:[['Visite faite, on signe vite : {o} ?','Coup de cœur ! Notre offre : {o}, financement accordé.'],
     ['Bien, mais des frais à prévoir. {o}, pas plus.','{o}, c’est notre budget maximum.'],
     ['Très belle rénovation. Au prix affiché ({a}), c’est un peu haut… {o} ?','Nous faisons une offre à {o}, négociable.'],
     ['Merci pour la visite ! Nous proposons {o}.','Nous avons adoré. {o}, ça vous convient ?']],
 full:['Nous prenons au prix affiché ({o}) !','Offre au prix : {o}. Le notaire est prévenu.'],
 deal:['D’accord pour {c}, on signe le compromis !','Marché conclu à {c}. Rendez-vous chez le notaire.'],
 up:['{c}, c’est au-dessus de notre budget… {o} ?','Nous pouvons monter à {o}, c’est notre dernier mot.','Allez, {o} et on signe ?'],
 bye:['Trop cher pour nous, nous continuons nos recherches.','Tant pis, nous avons vu autre chose.'],
 late:['Sans nouvelles, nous avons signé ailleurs.','Nous avons trouvé un autre bien, désolés.'],
 no:['Dommage. Bonne vente !','Entendu, bonne continuation.'],
 me:['Offre acceptée à {o} !','Non merci, c’est trop bas.','Je peux descendre à {c}.'],
 sys:['Vente signée chez le notaire : {o}.','Bien vendu à un autre acquéreur.','Bien vendu par l’agence.','Plus de visites : une nouvelle vague d’acheteurs arrive.']
};
/* candidatures : [profil, texte, note min, note max, attente avant emménagement (s)] */
const IMO_CAND=[['Dossier en béton','CDI, garant, très bons revenus. Emménage demain.',90,98,DAY],
 ['Entrée immédiate','Indépendant, dossier correct. Prêt à signer aujourd’hui.',55,68,0],
 ['Famille avec garant','Couple avec deux enfants, cherche à rester longtemps.',76,86,Math.round(DAY/2)]];
/* demandes : [sujet, message, coût (× valeur du bien ; -1 = 2 jours de loyer), oui, non, note oui, note non, réponse oui, réponse non] */
const IMO_REQ=[
 ['Fuite d’eau','Bonjour, il y a une fuite sous l’évier, l’eau coule chez le voisin du dessous !',.004,'Envoyer un plombier','Qu’il se débrouille',12,-20,'Merci pour la rapidité !','Super… je vais devoir appeler moi-même.'],
 ['Chaudière en panne','La chaudière ne démarre plus, on n’a plus d’eau chaude depuis hier.',.006,'Remplacer la chaudière','Attendre l’été',15,-25,'Enfin de l’eau chaude, merci !','Sérieusement ? On a froid…'],
 ['Volet cassé','Le volet roulant du salon est bloqué en position fermée.',.002,'Faire réparer','Plus tard',8,-12,'Parfait, merci beaucoup.','D’accord… on vit dans le noir.'],
 ['Rafraîchissement','Le logement mériterait un coup de peinture et une cuisine neuve.',.012,'Financer les travaux','Refuser poliment',20,-6,'Waouh, c’est comme neuf !','Je comprends, tant pis.'],
 ['Retard de loyer','Je traverse une passe difficile, pouvez-vous m’accorder une semaine ?',-1,'Accorder un délai','Exiger le paiement',10,-15,'Merci infiniment, je n’oublierai pas.','Bon… je paie, mais ça me met en difficulté.']
];
const imoU=(a,b,c)=>hash32(((s&&s.seed)|0)^Math.imul(a|0,0x6C8E9CF5),b|0,c|0);
let imoNew=0,imoNewTxt='';
function ensureImo(){
 if(!s||!s.v4)return;
 const {num,int,obj,arr}=SAN,ne=properties.length;
 if(s.v4.imo!==obj(s.v4.imo))s.v4.imo={};
 const I=s.v4.imo;
 I.n=int(I.n,1,1e9,1);I.rd=int(I.rd,-1,1e9,-1);I.sold=int(I.sold,0,1e9,0);I.gain=num(I.gain,-1e18,1e18,0);
 I.sales=arr(I.sales,IMO_MAX).filter(a=>Number.isInteger(a.ty)&&a.ty>=0&&a.ty<estateCatalog.length);
 I.sales.forEach(a=>{
  a.id=int(a.id,1,1e9,1);a.key=int(a.key,0,1e12,0);a.f=num(a.f,1,1e13,properties[a.ty][1]);a.ask=num(a.ask,1,a.f*2,Math.round(a.f*IMO_ASK));
  a.t0=int(a.t0,0,1e12,0);a.st=int(a.st,0,2,0);a.cv=arr(a.cv,IMO_BUYERS);
  a.cv.forEach(c=>{c.k=int(c.k,0,IMO_BUYERS-1,0);c.nm=int(c.nm,0,IMO_NAMES.length-1,0);c.ps=int(c.ps,0,LBC_PS.length-1,0);c.b=num(c.b,1,a.f*1.2,a.f);c.st=int(c.st,0,4,2);
   c.off=num(c.off,0,a.f*2,0);c.c=num(c.c,0,a.f*2,0);c.r=int(c.r,0,9,0);c.ts=int(c.ts,0,1e12,0);
   c.m=(Array.isArray(c.m)?c.m:[]).slice(-14).filter(x=>Array.isArray(x)&&x.length===3).map(x=>[int(x[0],0,2,2),int(x[1],0,40,0),num(x[2],0,1e15,0)]);});
 });
 I.ten=arr(I.ten,12).filter(r=>Number.isInteger(r.e)&&r.e>=0&&r.e<ne);
 I.ten.forEach(r=>{r.id=int(r.id,1,1e9,1);r.t0=int(r.t0,0,1e12,0);r.st=int(r.st,0,2,0);r.ch=int(r.ch,-1,IMO_CAND.length-1,-1);r.sc=int(r.sc,0,100,0);r.ap=int(r.ap,0,1,0);});
 I.req=arr(I.req,12).filter(r=>Number.isInteger(r.e)&&r.e>=0&&r.e<ne);
 I.req.forEach(r=>{r.id=int(r.id,1,1e9,1);r.k=int(r.k,0,IMO_REQ.length-1,0);r.t0=int(r.t0,0,1e12,0);r.st=int(r.st,0,3,0);r.nm=int(r.nm,0,IMO_TEN.length-1,0);});
}
const imoName=ty=>properties[ty]?properties[ty][0]:'Bien';
const imoProject=a=>{const P=s.v4.ext&&s.v4.ext.reno&&s.v4.ext.reno.projects||[];const i=P.findIndex(p=>p&&p.start===a.key&&p.type===a.ty);return [i,P[i]];};
/* acquéreur k de la vente a (fonction pure) ; 1re offre plus proche du budget que sur Revendo, patience et délais doublés */
function imoBuyer(a,k){
 return {at:a.t0+Math.round(DAY*(.2+1.8*imoU(a.id,k,1))),b:Math.round(a.f*(.92+.18*imoU(a.id,k,2))),
  ps:Math.floor(imoU(a.id,k,3)*LBC_PS.length),nm:(Math.floor(imoU(a.id,0,4)*IMO_NAMES.length)+k*5)%IMO_NAMES.length};   /* noms distincts dans une même vente */
}
const imoFirst=ps=>1-(1-LBC_PS[ps][1])*.5;
function imoText(m,a){
 const [w,t,v]=m,f=x=>compact(x),ask=a?f(a.ask):'';
 let s0;
 if(w===2)s0=IMO_TXT.sys[t]||'';
 else if(w===1)s0=IMO_TXT.me[t-30]||'';
 else s0=t<8?IMO_TXT.hi[t>>1][t&1]:t<10?IMO_TXT.full[t-8]:t<12?IMO_TXT.deal[t-10]:t<14?IMO_TXT.bye[t-12]:t<17?IMO_TXT.up[t-14]:t<22?IMO_TXT.late[t-20]:IMO_TXT.no[t-22];
 return (s0||'').replace('{o}',f(v)).replace('{c}',f(v)).replace('{a}',ask);
}
function imoEvent(txt){imoNew++;imoNewTxt=txt;}
/* vente signée : même comptabilité que renoSell, au prix négocié */
function imoSell(a,c,price){
 const [i,p]=imoProject(a);
 if(!p){a.st=2;c.st=4;return false;}
 const e=s.v4.ext.reno,net=round(price*(1-RENO_SELL_FEE)),profit=round(net-(p.paid+p.works+p.carry)),agency=renoNet(p);
 transferIn(net);
 if(profit>0)s.stats.earned=Math.min(LIMIT,s.stats.earned+profit);
 e.sold++;e.profit=round(e.profit+profit);e.projects.splice(i,1);
 journal('Revente immobilière',net,imoName(p.type)+' (Immo)');
 log(profit>=0?'Revente réussie':'Revente à perte',imoName(p.type)+' vendu à '+IMO_NAMES[c.nm]+' · '+(profit>=0?'+':'')+compact(profit)+' ('+(net>=agency?'+':'−')+compact(Math.abs(net-agency))+' par rapport à l’agence).',profit>=0?'good':'bad');
 const I=s.v4.imo;I.sold++;I.gain=round(I.gain+net-agency);
 a.st=1;c.st=3;lbcMsg(c,2,0,price);
 a.cv.forEach(o=>{if(o!==c&&o.st<2){o.st=4;lbcMsg(o,2,1,0);}});
 if(!offlineRunning&&typeof notice==='function'&&s.notifications!==false)notice('Immo : '+imoName(p.type)+' vendu '+compact(price)+' à '+IMO_NAMES[c.nm]+'.','good');
 try{phNotify('Vendu !',imoName(p.type)+' · '+compact(price),2,'ok');}catch(e){}
 return true;
}
const imoOcc=p=>p&&p.lease&&!(p.empty>0)&&p.ready<=s.t;
/* fait avancer l'appli jusqu'à s.t (idempotent) */
function imoSync(){
 if(!lbcOn()||!s||!s.v4||!s.v4.ext||!s.v4.ext.reno||!Array.isArray(s.estates))return;
 if(!s.v4.imo||!Array.isArray(s.v4.imo.sales)||!Array.isArray(s.v4.imo.ten)||!Array.isArray(s.v4.imo.req))ensureImo();
 const I=s.v4.imo,day=Math.floor(s.t/DAY);
 /* --- ventes --- */
 for(const a of I.sales){
  if(a.st!==0)continue;
  if(!imoProject(a)[1]){a.st=2;a.cv.forEach(c=>{if(c.st<2){c.st=4;lbcMsg(c,2,2,0);}});continue;}
  for(let k=0;k<IMO_BUYERS;k++){
   if(a.cv.some(c=>c.k===k))continue;
   const B=imoBuyer(a,k);if(s.t<B.at)continue;
   const P=LBC_PS[B.ps],off=B.b>=a.ask&&(B.ps===0||B.ps===3)?a.ask:Math.min(a.ask,Math.round(B.b*imoFirst(B.ps)));
   const c={k,nm:B.nm,ps:B.ps,b:B.b,st:0,off,c:0,r:0,ts:B.at+Math.round(P[3]*2*DAY),m:[]};
   if(off>=a.ask)lbcMsg(c,0,8+(k&1),off);else lbcMsg(c,0,B.ps*2+(imoU(a.id,k,5)<.5?0:1),off);
   a.cv.push(c);imoEvent('Immo : '+IMO_NAMES[B.nm]+' fait une offre pour '+imoName(a.ty)+'.');
  }
  for(const c of a.cv){
   if(a.st!==0)break;
   const P=LBC_PS[c.ps];
   if(c.st===0&&s.t>=c.ts){c.st=2;lbcMsg(c,0,20+(c.k&1),0);}
   else if(c.st===1&&s.t>=c.ts){
    if(c.c<=c.b){lbcMsg(c,0,10+(c.r&1),c.c);imoSell(a,c,c.c);break;}
    c.r++;
    const up=Math.round(Math.min(c.b,c.off+(c.c-c.off)*.5));
    if(c.r>=P[2]||up<=c.off){c.st=2;lbcMsg(c,0,12+(c.k&1),0);}
    else{c.off=up;c.st=0;lbcMsg(c,0,14+(c.r%3),up);c.ts+=Math.round(P[3]*2*DAY);imoEvent('Immo : '+IMO_NAMES[c.nm]+' remonte son offre à '+compact(up)+'.');}
   }
  }
  /* tous les visiteurs sont partis sans accord : nouvelle vague (nouvelle annonce) */
  if(a.st===0&&a.cv.length>=IMO_BUYERS&&a.cv.every(c=>c.st>=2)){a.st=2;const c=a.cv[a.cv.length-1];lbcMsg(c,2,3,0);}
 }
 const P=s.v4.ext.reno.projects;
 for(const p of P){
  if(!p||p.end>s.t||I.sales.some(a=>a.st===0&&a.key===p.start&&a.ty===p.type))continue;
  if(I.sales.filter(a=>a.st===0).length>=IMO_MAX)break;
  const f=renoSalePrice(p);
  I.sales.push({id:I.n++,key:p.start,ty:p.type,f,ask:Math.round(f*IMO_ASK),t0:Math.max(p.end,s.t-DAY),st:0,cv:[]});
 }
 I.sales=I.sales.filter(a=>a.st===0||a.cv.some(c=>c.ts>s.t-3*DAY));
 if(I.sales.length>IMO_MAX)I.sales.splice(0,I.sales.length-IMO_MAX);
 /* --- logements qui se libèrent : candidatures --- */
 for(const r of I.ten){
  const p=s.estates[r.e];
  if(r.st===0&&!(p&&p.lease&&p.empty>0))r.st=2;
  if(r.st===1&&!r.ap&&p&&!(p.empty>0)){p.tenant=clip(r.sc,0,100);r.ap=1;}
 }
 s.estates.forEach((p,i)=>{
  if(!p||!p.lease||!(p.empty>0)||p.ready>s.t)return;
  if(I.ten.some(r=>r.e===i&&(r.st===0||s.t-r.t0<=95)))return;
  I.ten.push({id:I.n++,e:i,t0:s.t,st:0,ch:-1,sc:0,ap:0});imoEvent('Immo : '+imoName(i)+' se libère, 3 candidats sont intéressés.');
 });
 I.ten=I.ten.filter(r=>r.st===0||s.t-r.t0<3*DAY);
 if(I.ten.length>12)I.ten.splice(0,I.ten.length-12);
 /* --- demandes des locataires (tirées une fois par jour) --- */
 for(const r of I.req){
  if(r.st!==0)continue;
  const p=s.estates[r.e];
  if(!p||!p.lease){r.st=3;continue;}
  if(s.t-r.t0>=IMO_REQ_LIFE*DAY){r.st=3;p.tenant=clip((p.tenant|0)-25,0,100);}
 }
 if(I.rd!==day){
  if(I.rd>=0&&I.rd<day){
   s.estates.forEach((p,i)=>{
    if(!imoOcc(p)||I.req.filter(r=>r.st===0).length>=IMO_REQ_MAX||I.req.some(r=>r.e===i&&r.st===0))return;
    if(imoU(day,i,21)>=IMO_REQ_P)return;
    const k=Math.floor(imoU(day,i,22)*IMO_REQ.length);
    I.req.push({id:I.n++,e:i,k,t0:s.t,st:0,nm:Math.floor(imoU(day,i,23)*IMO_TEN.length)});imoEvent('Immo : message de ton locataire ('+imoName(i)+').');
   });
  }
  I.rd=day;
 }
 I.req=I.req.filter(r=>r.st===0||s.t-r.t0<6*DAY);
 if(I.req.length>12)I.req.splice(0,I.req.length-12);
}
/* candidat k d'une vacance r */
function imoCand(r,k){const C=IMO_CAND[k];return {sc:Math.round(C[2]+(C[3]-C[2])*imoU(r.id,k,1)),nm:(Math.floor(imoU(r.id,0,2)*IMO_TEN.length)+k*4)%IMO_TEN.length,wait:C[4]};}
function imoReqCost(r){
 const p=s.estates[r.e],R=IMO_REQ[r.k];if(!p)return 0;
 if(R[2]<0){let f=0;try{f=estateFinance(Object.assign({},p,{empty:0}),r.e).rent;}catch(e){}return Math.max(0,round(f*DAY*2));}
 return round(properties[r.e][1]*R[2]*(1+(p.level|0)*.19));
}
const imoDue=()=>{const I=s.v4&&s.v4.imo;if(!I||!lbcOn())return 0;
 return I.sales.reduce((n,a)=>n+(a.st===0?a.cv.filter(c=>c.st===0).length:0),0)+I.ten.filter(r=>r.st===0).length+I.req.filter(r=>r.st===0).length;};

/* ---------- écrans ---------- */
const imoView={tab:0,ad:0,k:-1};
function imoScreen(){
 const I=s.v4.imo;
 if(imoView.tab===0&&imoView.k>=0){
  const a=I.sales.find(x=>x.id===imoView.ad),c=a&&a.cv.find(x=>x.k===imoView.k);
  if(!a||!c){imoView.k=-1;return imoScreen();}
  const P=LBC_PS[c.ps];
  const bub=c.m.map(m=>'<div class="lbc-b lbc-w'+m[0]+'">'+lbcEsc(imoText(m,a))+'</div>').join('');
  const id='imoCtr-'+a.id+'-'+c.k,dv=lbcDraft[id]!=null?lbcDraft[id]:String(Math.round((c.off+a.ask)/2));
  const act=c.st===0&&a.st===0?'<div class="lbc-act">'
    +'<div class="lbc-row">'+button('Accepter '+compact(c.off),'imoAccept',a.id,c.k,false,'primary')+button('Refuser','imoRefuse',a.id,c.k)+'</div>'
    +'<div class="lbc-row"><input id="'+id+'" class="lbc-in" type="number" min="1" step="1" inputmode="numeric" value="'+lbcEsc(dv)+'" aria-label="Contre-offre en euros">'
    +button('Contre-offre','imoCounter',a.id,c.k)+'</div></div>'
   :c.st===1?'<div class="lbc-wait">'+IMO_NAMES[c.nm]+' réfléchit<span class="ph-dots"><i></i><i></i><i></i></span></div>':'';
  return '<div class="lbc-top">'+button('‹','imoBack',0,0,false,'lbc-back')+'<div><b>'+IMO_NAMES[c.nm]+'</b><small>'+P[0]+' · '+lbcEsc(imoName(a.ty))+' · affiché '+compact(a.ask)+'</small></div></div>'
   +'<div class="lbc-chat" data-ck="i'+a.id+'-'+c.k+'">'+bub+'</div>'+act;
 }
 if(imoView.tab===0){
  const P=s.v4.ext.reno.projects,works=P.filter(p=>p&&p.end>s.t);
  const live=I.sales.filter(a=>a.st===0),done=I.sales.filter(a=>a.st!==0&&a.cv.length);
  const conv=a=>a.cv.slice().sort((x,y)=>(x.st===0?0:1)-(y.st===0?0:1)).map(c=>{const last=c.m[c.m.length-1];
   return '<button class="lbc-conv'+(c.st===0&&a.st===0?' due':'')+'" data-action="imoConv" data-i="'+a.id+'" data-j="'+c.k+'"><b>'+IMO_NAMES[c.nm]+'</b><small>'+LBC_PS[c.ps][0]+'</small>'
    +'<span>'+lbcEsc(last?imoText(last,a):'')+'</span>'+(c.st===0&&a.st===0?'<i>Offre '+compact(c.off)+'</i>':'')+'</button>';}).join('');
  return '<p class="lbc-hint">Quand les travaux d’un bien rénové sont finis, il est mis en vente ici. Négocie avec les acheteurs ou vends à l’agence au prix estimé.</p>'
   +(live.length?live.map(a=>{const pr=imoProject(a)[1],ag=pr?renoNet(pr):0,left=IMO_BUYERS-a.cv.length;
    return '<div class="lbc-card"><div class="lbc-ph imo-ph"></div><div class="lbc-c"><b>'+lbcEsc(imoName(a.ty))+'</b><span class="lbc-p">'+compact(a.ask)+'</span>'
     +'<small>Estimé '+compact(a.f)+' · agence ≈ '+compact(ag)+' net</small>'
     +(a.cv.some(c=>c.st<2)?'<span class="lbc-tag hot">'+a.cv.filter(c=>c.st<2).length+' acheteur(s) en discussion</span>':left>0?'<span class="lbc-tag">Visites en cours…</span>':'<span class="lbc-tag warn">Plus de visiteur</span>')
     +'</div></div>'+conv(a);}).join('')
    :'<p class="lbc-empty">Aucun bien en vente.'+(works.length?'':' Lance un chantier dans Rénovation-revente.')+'</p>')
   +(works.length?'<h4>Travaux en cours</h4>'+works.map(p=>'<div class="lbc-card imo-mini"><div class="lbc-c"><b>'+lbcEsc(imoName(p.type))+'</b><small>Fin des travaux dans '+fmtFr(Math.max(0,(p.end-s.t)/DAY),1)+' j</small></div></div>').join(''):'')
   +(done.length?'<h4>Ventes terminées</h4>'+done.map(a=>'<div class="lbc-card imo-mini"><div class="lbc-c"><b>'+lbcEsc(imoName(a.ty))+'</b><span class="lbc-tag '+(a.st===1?'ok':'')+'">'+(a.st===1?'Vendu':'Terminée')+'</span></div></div>'+conv(a)).join(''):'')
   +'<p class="lbc-hint">Ventes par l’appli : '+I.sold+' · gagné par rapport à l’agence '+(I.gain>=0?'+':'−')+compact(Math.abs(I.gain))+'</p>';
 }
 /* locataires */
 const ten=I.ten.filter(r=>r.st===0),req=I.req.filter(r=>r.st===0);
 const leased=s.estates.map((p,i)=>[p,i]).filter(([p])=>p&&p.lease).sort((x,y)=>(x[0].tenant|0)-(y[0].tenant|0)).slice(0,8);
 return '<p class="lbc-hint">Tes logements loués : choisis tes locataires et réponds à leurs demandes. Un locataire content paie mieux.</p>'
  +ten.map(r=>'<div class="imo-box"><b>'+lbcEsc(imoName(r.e))+' se libère</b><small>Choisis un candidat avant que l’agence ne s’en charge.</small>'
   +IMO_CAND.map((C,k)=>{const c=imoCand(r,k);
    return '<div class="imo-cand"><div><b>'+IMO_TEN[c.nm]+' · '+C[0]+'</b><small>'+C[1]+'</small><span class="imo-note">Note '+c.sc+' / 100</span></div>'+button('Choisir','imoTenant',r.id,k,false,'primary')+'</div>';}).join('')+'</div>').join('')
  +req.map(r=>{const R=IMO_REQ[r.k],cost=imoReqCost(r),left=Math.max(0,IMO_REQ_LIFE-(s.t-r.t0)/DAY);
   return '<div class="imo-box"><b>'+IMO_TEN[r.nm]+' · '+lbcEsc(imoName(r.e))+'</b><small>'+R[0]+' · répondre sous '+fmtFr(left,1)+' j</small>'
    +'<div class="lbc-b lbc-w0">'+lbcEsc(R[1])+'</div>'
    +'<div class="lbc-row">'+button(R[3]+(cost?' ('+compact(cost)+')':''),'imoReq',r.id,1,cost>s.cash,'primary')+button(R[4],'imoReq',r.id,0)+'</div></div>';}).join('')
  +(!ten.length&&!req.length?'<p class="lbc-empty">Aucune demande pour l’instant.</p>':'')
  +'<h4>Mes locations</h4>'+(leased.length?leased.map(([p,i])=>'<div class="lbc-card imo-mini"><div class="lbc-c"><b>'+lbcEsc(imoName(i))+'</b><small>'+(p.empty>0?'Vacant':'Locataire satisfait à '+(p.tenant|0)+' %')+'</small>'
   +'<span class="imo-bar"><i style="width:'+clip(p.tenant|0,0,100)+'%"></i></span></div></div>').join('')
   :'<p class="lbc-empty">Aucun logement loué. Mets un bien en location dans Immobilier.</p>');
}
function imoHtml(){
 imoSync();const I=s.v4.imo;
 const dS=I.sales.reduce((n,a)=>n+(a.st===0?a.cv.filter(c=>c.st===0).length:0),0),dT=I.ten.filter(r=>r.st===0).length+I.req.filter(r=>r.st===0).length;
 const tabs=['Ventes','Locataires'].map((t,i)=>{const n=i?dT:dS;return '<button class="lbc-tab'+(imoView.tab===i?' on':'')+'" data-action="imoTab" data-i="'+i+'">'+t+(n?'<em>'+n+'</em>':'')+'</button>';}).join('');
 return phHead('Immo')+'<div class="lbc-body">'+imoScreen()+'</div><nav class="lbc-tabs">'+tabs+'</nav>';
}
PHONE_APPS.push({id:2,name:'Immo',cls:'im',badge:imoDue,html:imoHtml,open:j=>{imoView.k=-1;const I=s.v4.imo;
 imoView.tab=j===1?1:j===0&&I&&!I.sales.some(a=>a.st===0&&a.cv.some(c=>c.st===0))&&(I.ten.some(r=>r.st===0)||I.req.some(r=>r.st===0))?1:0;}});

const imoFind=(i,j)=>{imoSync();const a=s.v4.imo.sales.find(x=>x.id===i&&x.st===0),c=a&&a.cv.find(x=>x.k===j&&x.st===0);return [a,c];};
Object.assign(actions,{
 imoTab:i=>{if((i|0)!==imoView.tab||imoView.k>=0)phAnim='tab';imoView.tab=clip(i|0,0,1);imoView.k=-1;lbcLast='';lbcPaint();},
 imoConv:(i,j)=>{phAnim='fwd';lbcView.app=2;imoView.tab=0;imoView.ad=i;imoView.k=j;lbcLast='';lbcPaint();},
 imoBack:()=>{phAnim='back';imoView.k=-1;lbcLast='';lbcPaint();},
 imoAccept:(i,j)=>{
  const [a,c]=imoFind(i,j);if(!c)throw Error('Cette offre n’est plus valable.');
  lbcMsg(c,1,30,c.off);if(!imoSell(a,c,c.off))throw Error('Ce bien a déjà été vendu.');lbcLast='';
 },
 imoRefuse:(i,j)=>{const [a,c]=imoFind(i,j);if(!c)return;lbcMsg(c,1,31,0);c.st=2;lbcMsg(c,0,22+(c.k&1),0);lbcLast='';},
 imoCounter:(i,j)=>{
  const [a,c]=imoFind(i,j);if(!c)throw Error('Cette offre n’est plus valable.');
  const id='imoCtr-'+i+'-'+j,v=lbcVal(id);
  if(v<=c.off)throw Error('C’est moins que son offre : accepte-la plutôt.');
  if(v>a.ask)throw Error('C’est plus que ton prix affiché ('+compact(a.ask)+').');
  lbcMsg(c,1,32,v);c.c=v;c.st=1;c.ts=s.t+Math.max(1,Math.round(LBC_PS[c.ps][4]*2*DAY));delete lbcDraft[id];lbcLast='';
 },
 imoTenant:(i,k)=>{
  imoSync();const r=s.v4.imo.ten.find(x=>x.id===i&&x.st===0),p=r&&s.estates[r.e];
  if(!r||!p||!(p.empty>0))throw Error('Ce logement a déjà trouvé un locataire.');
  if(!(k>=0&&k<IMO_CAND.length))throw Error('Candidat introuvable.');
  const c=imoCand(r,k);r.st=1;r.ch=k;r.sc=c.sc;r.ap=0;
  p.empty=Math.min(p.empty,c.wait);
  if(!(p.empty>0)){p.empty=0;p.tenant=c.sc;r.ap=1;}
  log('Nouveau locataire',IMO_TEN[c.nm]+' ('+IMO_CAND[k][0].toLowerCase()+') pour '+imoName(r.e)+(c.wait?' : emménage bientôt.':' : emménage aujourd’hui.'),'good');lbcLast='';
 },
 imoReq:(i,yes)=>{
  imoSync();const r=s.v4.imo.req.find(x=>x.id===i&&x.st===0),p=r&&s.estates[r.e];
  if(!r||!p)throw Error('Cette demande n’est plus d’actualité.');
  const R=IMO_REQ[r.k];
  if(yes){const cost=imoReqCost(r);if(cost>0)requireCash(cost);p.tenant=clip((p.tenant|0)+R[5],0,100);r.st=1;}
  else{p.tenant=clip((p.tenant|0)+R[6],0,100);r.st=2;}
  log(R[0],imoName(r.e)+' : « '+(yes?R[7]:R[8])+' »',yes?'good':'info');lbcLast='';
 }
});
uiActions('imoTab','imoConv','imoBack');
/* page Rénovation-revente : le bouton devient « Vendre à l'agence » et une carte renvoie vers l'appli */
{const _f=pages.flip;pages.flip=function(){
 const h=_f.apply(this,arguments);if(!lbcOn())return h;
 imoSync();const n=s.v4.imo.sales.filter(a=>a.st===0).length;
 const card='<article class="card imo-card-page"><div><b>Appli Immo</b><p>Travaux finis : des acheteurs visitent et font des offres sur ton téléphone. Tu peux négocier jusqu’à '
  +percent(IMO_ASK-1)+' au-dessus de l’estimation, ou vendre tout de suite à l’agence.</p></div>'+button(n?'Voir les offres ('+n+')':'Ouvrir Immo','phOpen',2,0,false,'primary')+'</article>';
 const k=h.indexOf('<h2 class="section">');
 return (k>=0?h.slice(0,k)+card+h.slice(k):h+card).split('>Revendre</button>').join('>Vendre à l’agence</button>');
};}
onEnsure(ensureImo);
onDay(()=>{try{imoSync();}catch(e){}});
setInterval(()=>{try{if(typeof session!=='undefined'&&session&&!offlineRunning&&lbcOn()){const n0=imoNew;imoSync();
 if(imoNew>n0&&!lbcView.open&&s.notifications!==false)notice(imoNewTxt,'info');if(imoNew>n0&&lbcView.open)phNotify('Immo',imoNewTxt.replace(/^Immo : /,''),2);}}catch(e){}},1000);
