function step(offline=false){
 s.t++;
 advanceV2();
 if(s.t%420===0){
  s.cycle=(s.cycle+1)%cycles.length;
  log('Cycle économique · '+macro()[0],'La demande, les cours des marchés et les estimations immobilières évoluent.','info');
 }
 if(s.t%270===0){
  const next=Math.floor(rng()*events.length);
  s.event=(next===s.event?(next+1)%events.length:next);s.eventUntil=s.t+105;
  log(events[s.event][0],events[s.event][1]+' Effet pendant 105 secondes simulées.','info');
 }
 if(s.t%MARKET===0)riskPressure();
 if(s.job&&s.t>=s.job.end){
  const j=jobs[s.job.i];const payout=salary(s.job.i)+j.cost;give(payout);journal('Rémunération',payout,j.name);s.job=null;s.xp++;s.stats.jobs++;s.lifetimeJobs++;
  s.credit=Math.min(900,s.credit+(s.stats.jobs%4===0?3:0));
  if(!offline)sfx.play('cash');
 }
 if(s.auto&&!s.job&&(hasManager()||s.xp>=3)&&s.cash>=jobs[s.autoJob].cost&&s.xp>=jobs[s.autoJob].xp&&licensed(s.autoJob)){
  if(!offline||s.t%5===0)startJob(s.autoJob);
 }
 applyOperating();
 if(s.t%MARKET===0)marketStep();
 if(s.t%DAY===0){
  assets.forEach((d,i)=>{
   if(!projectAvailable(i))return;
   const p=s.hold[i], m=s.market[i];
   if(d.crypto){
    if(!m.alert)p.stake=Math.min(1e10,p.stake*(1+d.div*.56));
   }else{
    const dividend=round(p.qty*m.price*d.div*.44*macro()[1]);give(dividend);
    s.stats.dividends=Math.min(LIMIT,s.stats.dividends+dividend);
   }
  });
  bankStep();
  managementDay();
  extrasDay();
  extrasDay2();
  extrasDay3();
  extrasDay5();
  extrasDay6();
  accountingSnapshot();
  keep(s.history,[s.t,worth()],240);
  const net=worth();
  const rank=1+s.rivals.filter(r=>rivalValue(r)>net).length;
  if(rank===1&&s.lastRank!==1)log('Première fortune mondiale','Vous prenez la tête du classement.','good');
  s.lastRank=rank;
 }
 const goalLimit=s.t%DAY===0?goals.length:11;
 for(let i=0;i<goalLimit;i++){if(!s.marks.includes(i)&&goals[i][3]())s.marks.push(i);}
}
