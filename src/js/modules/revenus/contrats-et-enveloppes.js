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
onDay(extrasDay6);
