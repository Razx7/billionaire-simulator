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
 x6Auto:()=>{const x=x6();if(!x.auto&&!(hasManager()||x.exp>=x6AutoNeed()))throw Error(x6AutoNeed()>1?'Disponible après 3 contrats livrés, ou avec un manager.':'Disponible après ton premier contrat livré.');x.auto=x.auto?0:1;},
 x6Tab:i=>{careerTab=Number(i);render(true);},
 x6Rest:()=>{const x=x6();x.regimen=0;},
 x6Skip:id=>{const x=x6();x.board=x.board.filter(o=>o.id!==Number(id));render(true);}
});

