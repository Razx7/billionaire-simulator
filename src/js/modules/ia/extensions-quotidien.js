/* ---------- Boucle quotidienne des nouvelles mécaniques ---------- */
function aiXDaily(e,cmp,F){
 const x=e.x, day=Math.floor(s.t/DAY), qb=Math.floor(s.t/AI_Q), mb=Math.floor(s.t/(DAY*30)), yrs=aiYears();
 const lives=e.models.filter(m=>m.status==='live'), best=aiLive(e);
 x.costEma=x.costEma?x.costEma*.95+e.fin.cost*.05:e.fin.cost;
 /* rivaux actifs */
 if(x.rivB!==mb){
  x.rivB=mb;
  if(mb>=6){
   const h=aiH(900,mb,1), i=Math.floor(aiH(901,mb,2)*5);
   if(h<.06){x.war={until:s.t+60*DAY,mul:+(.76+.12*aiH(902,mb,3)).toFixed(2)};aiNews('Guerre des prix',AI_RIV[i]+' casse ses prix : le marché baisse de '+Math.round((1-x.war.mul)*100)+' % pendant 60 jours.');}
   else if(h<.12){
    const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;
    if(best&&best.q>F+4){x.rivBoost={until:s.t+120*DAY,add:Math.min(4,cur+2.5)};aiNews('Rival : copie',AI_RIV[i]+' reproduit tes méthodes : la référence du marché gagne '+x.rivBoost.add.toFixed(1).replace('.',',')+' points pendant 120 jours.');}
    else{x.rivBoost={until:s.t+120*DAY,add:Math.min(4,cur+1.5)};aiNews('Rival : annonce',AI_RIV[i]+' dévoile un nouveau modèle : la référence du marché gagne '+x.rivBoost.add.toFixed(1).replace('.',',')+' points pendant 120 jours.');}
   }
  }
  if(mb>=4)x.offers=aiGenOffers(e,F,mb);
 }
 if(x.buyB!==qb){
  x.buyB=qb;
  const V=aiValuation(e);
  if(yrs>=2&&V>=40e6&&x.fund.buyout.amt<=0&&x.fund.buyout.cool<=s.t&&aiH(905,qb,1)<.12){
   const i=Math.floor(aiH(906,qb,2)*5);x.fund.buyout={amt:round(V*(1.25+.5*aiH(907,qb,3))),until:s.t+30*DAY,from:i,cool:0};
   aiNews('Offre de rachat',AI_RIV[i]+' propose de racheter ton laboratoire pour '+compact(x.fund.buyout.amt)+' (valable 30 jours).','info');
  }
 }
 if(x.fund.buyout.amt>0&&x.fund.buyout.until<=s.t){x.fund.buyout.amt=0;x.fund.buyout.cool=s.t+180*DAY;}
 x.offers=x.offers.filter(o=>o.exp>s.t);
 /* chercheurs vedettes */
 if(x.candB!==qb){x.candB=qb;x.cand=[0,1,2].map(k=>({id:qb*10+k+1,name:AI_FIRST[Math.floor(aiH(990+k,qb,1)*12)]+' '+AI_LAST[Math.floor(aiH(995+k,qb,2)*12)],spec:Math.floor(aiH(1000+k,qb,3)*6),skill:clip(2+Math.floor(aiH(1005+k,qb,4)*3.6),2,5)}));}
 for(const st of x.stars.slice()){
  if(st.offer){
   if(st.offer.until<=s.t){x.stars.splice(x.stars.indexOf(st),1);e.stats.poached++;
    const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;x.rivBoost={until:s.t+90*DAY,add:Math.min(4,cur+1)};
    aiNews('Vedette perdue',st.name+' rejoint '+AI_RIV[st.offer.rival]+'. Le rival progresse (+1 point de référence pendant 90 jours).');}
  }else{
   const p=.0010*(1.5-.012*st.loy)*(e.talent.pay>=2?.5:1)*(lives.some(m=>m.open)?.6:1);
   if(aiH(1010+st.id,day,1)<p){st.offer={rival:Math.floor(aiH(1011+st.id,day,2)*5),until:s.t+10*DAY};aiLog('Offre concurrente','« '+st.name+' » reçoit une offre de '+AI_RIV[st.offer.rival]+'. Tu as 10 jours pour réagir.','bad');}
  }
 }
 /* ouverture : réputation et communauté */
 for(const m of lives)if(m.open&&m.q>=F-6)e.rep=clip(e.rep+.06,0,100);
 /* investisseurs : cours de bourse, dividendes */
 if(x.fund.ipo){
  const z=(aiH(1020,day,1)+aiH(1021,day,2)+aiH(1022,day,3)-1.5)*2;
  const drift=(best?clip((best.q-F)/10,-1,1)*.0004:-.0004)+.00005;
  x.fund.px=clip(x.fund.px*Math.exp(drift+.012*z),.2,8);
 }
 if(x.fund.stake>0){
  const div=x.fund.stake/100*Math.max(0,e.fin.rev-e.fin.cost), pay=Math.min(s.cash,div);
  if(pay>0&&spend(pay)){journal('Dividendes IA',-round(pay),'Investisseurs');}
 }
 /* puces maison */
 const ch=x.chip;
 if(ch.phase===1){
  if(s.cash>=ch.burn&&spend(ch.burn)){
   ch.spent=round(ch.spent+ch.burn);ch.prog=Math.min(1,ch.prog+1/ch.days);ch.stall=0;
   const k=ch.cp+1;
   if(k<=2&&ch.prog>=k/3){ch.cp=k;if(aiH(920+ch.partner,qb*10+k,1)<AI_PARTNERS[ch.partner][3]*2){ch.prog=Math.max(0,ch.prog-.06);aiLog('Puce maison : échec d’un lot de test','Le prototype doit être repris : −6 % d’avancement.','bad');}}
   if(ch.prog>=1){ch.phase=2;aiNews('Puce maison prête','Ta puce '+AI_CHIPS[ch.gen][0]+' est validée : prix '+Math.round(AI_PARTNERS[ch.partner][1]*100)+' % du marché, sans pénurie ni contrôle des exportations, +12 % de puissance, −15 % de consommation.','good');}
  }else{ch.stall++;if(ch.stall===1)aiLog('Puce maison à l’arrêt','Trésorerie insuffisante pour financer la recherche : le projet est suspendu.','bad');}
 }
 /* sécurité : incidents d’usage détourné et lobbying */
 for(const m of lives){
  const starSec=Math.max(0,...x.stars.filter(st=>st.spec===5).map(st=>st.skill));
  const p=.00022*(1+m.q/60)*(m.open?2.2:1)*(1-.28*m.red)*(1-.12*e.talent.sec)*(1-.07*starSec)*AI_LINE_RISK[m.line]*(aiRegActive(3)&&aiRegActive(3).complied?.8:1);
  if(aiH(930+m.id,day,1)<p){
   const fine=round(Math.max(200000,e.fin.ema*(8+12*aiH(931+m.id,day,2))));
   x.scandalUntil=s.t+45*DAY;x.stats.incidents++;e.rep=clip(e.rep-(6+6*aiH(932+m.id,day,3)),0,100);e.fin.arrears=round(e.fin.arrears+fine);
   aiLog('Scandale : usage détourné',m.name+' a été utilisé à mauvais escient : −30 % de demande pendant 45 jours, amende '+compact(fine)+'.','bad');
   if(aiH(933+m.id,day,4)<.3&&!aiRegActive(3)){e.regs.unshift({type:3,until:s.t+AI_REG[3][1]*DAY,complied:0,fee:0,b:qb});if(e.regs.length>8)e.regs.length=8;aiLog('Nouvelle régulation',AI_REG[3][0]+' : le scandale accélère la réponse des autorités.','bad');}
   break;
  }
 }
 if(x.lobB!==qb){x.lobB=qb;if(x.lobby.until>s.t&&aiH(940,qb,1)<.06*x.lobby.lvl){x.lobby={lvl:0,until:0};e.rep=clip(e.rep-8,0,100);aiLog('Lobbying révélé','Ton activité d’influence est révélée par la presse : −8 de réputation, campagne terminée.','bad');}}
 /* percées de recherche */
 const hb=Math.floor(s.t/(DAY*180));
 if(x.bt.b!==hb){x.bt.b=hb;if(hb>=2&&!x.bt.lead&&aiH(950,hb,1)<.5){const eta=s.t+(90+Math.floor(150*aiH(951,hb,2)))*DAY;x.bt.lead={cost:round(1500000+e.fin.ema*40),eta,until:s.t+30*DAY,funded:0};aiLog('Piste de recherche','Une piste prometteuse sur l’efficacité d’entraînement apparaît. Financer : '+compact(x.bt.lead.cost)+' (offre valable 30 jours).','info');}}
 const ld=x.bt.lead;
 if(ld){
  if(!ld.funded&&ld.until<=s.t&&ld.eta>s.t){x.bt.lead=null;}
  else if(ld.eta<=s.t){
   if(ld.funded){
    if(aiH(952,hb,3)<Math.min(.85,.55+.01*e.talent.res)){x.bt.eff=s.t+360*DAY;x.bt.perm=Math.min(3,x.bt.perm+1);x.stats.breakthroughs++;aiLog('Percée de recherche','Ton équipe réussit : entraînement ×1,4 plus rapide pendant un an, et +5 % durable.','good');}
    else aiLog('Piste abandonnée','La recherche financée n’aboutit pas. L’argent est perdu.','bad');
   }else{const cur=x.rivBoost.until>s.t?x.rivBoost.add:0;x.rivBoost={until:s.t+240*DAY,add:Math.min(4,cur+2)};aiNews('Percée chez un rival','Un concurrent a financé la piste que tu as laissée passer : la référence du marché gagne 2 points pendant 240 jours.');}
   x.bt.lead=null;
  }
 }
 /* cyberattaque */
 if(!x.ransom&&e.dcs.length&&aiH(960,day,9)<.0003*(1.8-.55*e.talent.sec)){
  const ready=e.dcs.filter(d=>aiReady(d)&&d.down<=s.t);
  if(ready.length){
   const d=ready[Math.floor(aiH(961,day,1)*ready.length)], days=7+Math.floor(18*aiH(962,day,2));
   d.down=s.t+days*DAY;e.stats.outages++;x.ransom={dc:d.id,amt:round(d.cost*.04+e.fin.ema*30),until:s.t+7*DAY};
   aiLog('Cyberattaque','Rançongiciel sur ton '+AI_TIERS[d.tier][0].toLowerCase()+' ('+place(d.country).name+') : hors service '+days+' j. Les pirates demandent '+compact(x.ransom.amt)+' pour une remise en service immédiate.','bad');
  }
 }
 if(x.ransom&&x.ransom.until<=s.t){x.ransom=null;}
}

