/* ================= Responsable RH : recrute et forme les équipes à ta place ================= */
const HR_ROLE=7;
const hrRH=b=>b.staff.filter(e=>e.role===HR_ROLE).sort((a,c)=>c.skill-a.skill)[0];
function hrNorm(o){
 if(!Number.isFinite(o.hrTarget)||!Number.isFinite(o.hrRole)||!Number.isFinite(o.hrNext))Object.assign(o,{hrAuto:0,hrTarget:0,hrRole:0,hrTrain:0,hrNext:0,hrHired:0,hrTrained:0});
 o.hrTarget=clip(Math.round(o.hrTarget),0,25);o.hrRole=clip(Math.round(o.hrRole),0,6);o.hrAuto=o.hrAuto?1:0;o.hrTrain=o.hrTrain?1:0;
 o.hrHired=clip(Math.round(Number(o.hrHired)||0),0,1e7);o.hrTrained=clip(Math.round(Number(o.hrTrained)||0),0,1e7);
}
const hrMult=rh=>.9-.04*(rh.skill-1);          /* remise sur l'embauche et la formation : −10 % à −26 % */
const hrEvery=rh=>Math.max(15,45-6*rh.skill);   /* une opération toutes les 15 à 39 secondes */
function hrTick(b,i){
 const rh=hrRH(b);if(!rh)return;
 const o=b.office;hrNorm(o);
 for(const e of b.staff)e.happy=Math.min(100,e.happy+.25);   /* culture d'entreprise */
 if(s.t<o.hrNext||(!o.hrAuto&&!o.hrTrain))return;
 o.hrNext=s.t+hrEvery(rh);
 let net=0;try{net=businessFinance(b,i).net;}catch(err){net=0;}
 if(net<0)return;                                            /* jamais dans le rouge */
 const m=hrMult(rh), base=companies[i].price;
 if(o.hrAuto&&b.staff.length<Math.min(o.hrTarget,maxTeam(b))&&b.level>=roles[o.hrRole].level){
  const cost=round(hireCost(i,o.hrRole)*m);
  if(s.cash>=cost*8&&spend(cost)){
   b.staff.push(makeEmployee(o.hrRole,i,b.staff.length,{skill:rh.skill>=3?2:1}));o.hrHired++;
   journal('Recrutement (RH)',-cost,businessName(b,i));return;
  }
 }
 if(o.hrTrain){
  const e=b.staff.filter(x=>x.skill<5&&x!==rh).sort((a,c)=>a.skill-c.skill)[0];
  if(e){const cost=round(base*.085*e.skill*m);
   if(s.cash>=cost*8&&spend(cost)){e.skill++;e.happy=Math.min(100,e.happy+7);o.hrTrained++;journal('Formation (RH)',-cost,businessName(b,i));}}
 }
}
function hrCard(i,b){
 const o=b.office, rh=hrRH(b), cost=hireCost(i,HR_ROLE), r=roles[HR_ROLE];
 if(!rh)return '<section class="card section"><h2>Responsable RH</h2><p class="muted">Un responsable RH recrute et forme tes équipes à ta place : tu fixes l’effectif cible et le poste, il s’occupe du reste, avec une remise sur l’embauche et la formation (de −10 % à −26 % selon sa qualification). Il ne dépense jamais si la société perd de l’argent ou si ta trésorerie est juste.</p>'
  +'<div class="actions">'+button('Recruter un responsable RH · '+exact(cost),'hrHire',i,0,b.level<r.level||b.staff.length>=maxTeam(b)||s.cash<cost,'primary')+'</div>'
  +(b.level<r.level?'<p class="muted">Niveau de société requis : '+r.level+'.</p>':'')+'</section>';
 hrNorm(o);
 const m=hrMult(rh), left=Math.max(0,o.hrNext-s.t);
 return '<section class="card section"><div class="row"><h2>Responsable RH · '+esc(rh.name)+'</h2><span class="pill">qualification '+rh.skill+' / 5</span></div>'
  +metrics([['Remise sur embauche et formation','−'+Math.round((1-m)*100)+' %'],['Rythme','une opération toutes les '+hrEvery(rh)+' s'],['Recrutés par le RH',o.hrHired],['Formations réalisées',o.hrTrained],['Prochaine opération',(o.hrAuto||o.hrTrain)?(left>0?'dans '+left+' s':'imminente'):'désactivée'],['Effet sur l’équipe','+moral continu']])
  +'<div class="form-row">'+select('Poste à recruter','hrRole',roles.slice(0,7).map((x,j)=>[j,x.name]),o.hrRole)+select('Effectif cible','hrTarget',Array.from({length:maxTeam(b)+1},(_,k)=>[k,k===0?'Aucun':k+' salarié'+(k>1?'s':'')]),Math.min(o.hrTarget,maxTeam(b)))+'</div>'
  +'<div class="actions">'+button(o.hrAuto?'Recrutement automatique : activé':'Recrutement automatique : désactivé','hrToggle',i,0,false,o.hrAuto?'primary':'')+button(o.hrTrain?'Formation automatique : activée':'Formation automatique : désactivée','hrToggle',i,1,false,o.hrTrain?'primary':'')+'</div>'
  +'<p class="muted">Effectif actuel '+b.staff.length+' / '+maxTeam(b)+'. Chaque embauche automatique coûte '+exact(hireCost(i,o.hrRole)*m)+'. Le RH ne dépense que si ta trésorerie couvre huit fois l’opération.</p></section>';
}
Object.assign(actions,{
 hrHire:i=>{const b=getBusiness(i);if(hrRH(b))throw Error('Cette société a déjà un responsable RH.');actions.hire(i,HR_ROLE);hrNorm(b.office);b.office.hrTarget=Math.min(maxTeam(b),Math.max(b.office.hrTarget,b.staff.length+2));},
 hrToggle:(i,k)=>{const b=getBusiness(i);if(!hrRH(b))throw Error('Recrute d’abord un responsable RH.');hrNorm(b.office);if(k===0)b.office.hrAuto=b.office.hrAuto?0:1;else b.office.hrTrain=b.office.hrTrain?0:1;b.office.hrNext=0;}
});
const _hcHR=handleChange;
handleChange=function(target){
 if(target.id==='hrRole'||target.id==='hrTarget'){
  const b=s.businesses[staffIndex];if(!b||!canWrite())return;hrNorm(b.office);
  const v=Number(target.value);if(target.id==='hrRole')b.office.hrRole=clip(v|0,0,6);else b.office.hrTarget=clip(v|0,0,25);
  save();render(true);return;
 }
 _hcHR(target);
};

