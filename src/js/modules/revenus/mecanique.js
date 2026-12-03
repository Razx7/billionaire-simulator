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
const x6LifeCost=()=>{const x=x6();return round(X6_COST[x.lvl]*X6_LIFE[x.life][1]*x6LifeEase()+.00002*Math.max(0,worth()));};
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
 if(x.auto&&(hasManager()||x.exp>=x6AutoNeed()))x6AutoAccept();
 /* clôture du mois */
 if(day-x.month.start>=30){
  const tax=x6Tax(x.month.other);
  if(tax>0){x6Debt(tax);x.month.otherTax=tax;}
  x.hist.unshift({gross:x.month.gross,tax:x.month.tax,live:x.month.live,other:x.month.other,otherTax:x.month.otherTax});if(x.hist.length>6)x.hist.length=6;
  x6Log('Clôture du mois','Revenus de carrière '+compact(x.month.gross)+' · prélèvements '+compact(x.month.tax+x.month.otherTax)+' · frais de vie '+compact(x.month.live)+'.','info');
  x.month={start:day,gross:0,tax:0,live:0,other:0,otherTax:0,src:{}};
 }
}
