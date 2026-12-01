/* ---------- Branchements ---------- */
onChange(function(target){
 const id=target.id, num=Number(target.value);
 if(id==='aiLine'){aiSel.line=clip(num|0,0,4);render(true);return true;}
 if(id==='aiChipGen'){aiChipSel.gen=clip(num|0,2,4);render(true);return true;}
 if(id==='aiChipPartner'){aiChipSel.partner=clip(num|0,0,2);render(true);return true;}
 if(id==='aiChipBudget'){aiChipSel.budget=clip(num|0,0,2);render(true);return true;}
 if(id==='aiPriceMul'){if(!canWrite())return true;aiLab().x.pricing.mul=Math.round(clip(num,.6,1.6)*10)/10;save();render(true);return true;}
 if(id==='aiPriceMode'){if(!canWrite())return true;aiLab().x.pricing.mode=clip(num|0,0,1);save();render(true);return true;}
 return false;
});
function aiLineHint(){
 const L=aiSel.line, nm=['web','licence','annotation','synthétique','groupe'], up=[],dn=[];
 AI_LINE_DQ[L].forEach((v,k)=>{if(v>1)up.push(nm[k]+' ×'+aiFr(v,2));if(v<1)dn.push(nm[k]+' ×'+aiFr(v,2));});
 return 'Marché ×'+aiFr(AI_LINES[L][1],2)+' · prix ×'+aiFr(AI_LINES[L][2],2)+' · niveau du marché '+(AI_LINES[L][3]>=0?'+':'−')+Math.abs(AI_LINES[L][3])+' pt'+(up.length?' · données favorables : '+up.join(', '):'')+(dn.length?' · défavorables : '+dn.join(', '):'')+(L===2?' · jusqu’à 60 % de synthétique toléré':'')+(L>=3?' · incidents plus coûteux':'')+'.';
}

onChange(function(target){
 const id=target.id, num=Number(target.value);
 const ident=k=>{if(!canWrite())return true;aiIdent()[k]=num;save();render(true);return true;};
 if(id==='aiShape'){ident('shape');return true;}
 if(id==='aiSym'){ident('sym');return true;}
 if(id==='aiBg'){ident('bg');return true;}
 if(id==='aiFg'){ident('fg');return true;}
 if(id==='aiRing'){ident('ring');return true;}
 if(id==='aiName'){
  if(!canWrite())return true;
  const e=aiLab(), n=aiClean(target.value);
  if(e.id.founded){if(n.length>=2)e.id.name=n;}else aiDraft.name=n;
  save();render(true);return true;
 }
 if(id==='aiDcCountry'){aiBuild={...aiBuild,country:clip(num|0,0,countries.length-1)};render(true);return true;}
 if(id==='aiDcTier'){aiBuild={...aiBuild,tier:clip(num|0,0,3)};render(true);return true;}
 if(id==='aiDcCool'){aiBuild={...aiBuild,cool:clip(num|0,0,2)};render(true);return true;}
 if(id==='aiDcContract'){aiBuild={...aiBuild,contract:clip(num|0,0,2)};render(true);return true;}
 if(id==='aiCloud'){if(!canWrite())return true;aiLab().cloud.uc=clip(Math.round(num),0,1e6);save();render(true);return true;}
 if(id==='aiAlloc'){if(!canWrite())return true;aiLab().alloc=clip(Math.round(num/10)*10,0,100);save();render(true);return true;}
 if(id==='aiPay'){if(!canWrite())return true;aiLab().talent.pay=clip(num|0,0,3);save();render(true);return true;}
 return false;
});
const _computeESGX5=computeESG;
computeESG=function(){return Math.round(clip(_computeESGX5()-aiESGPenalty(),0,100));};
NAV_ICONS.ai='<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>';
tabs.push(['ailab','Laboratoire d’IA','◈'],['aimarket','Marché & clients IA','▤'],['aiinfra','Infrastructure IA','▦'],['aimodels','Modèles & données','◇'],['aitalent','Talents & conformité','♙'],['aifund','Finance & R&D IA','◉']);
pages.ailab=aiLabPage;pages.aiinfra=aiInfraPage;pages.aimodels=aiModelsPage;pages.aitalent=aiTalentPage;pages.aimarket=aiMarketPage;pages.aifund=aiFundPage;
HUBS.splice(HUBS.length-1,0,['ai','IA','ai',[['ailab','Laboratoire'],['aimarket','Marché & clients'],['aiinfra','Infrastructure'],['aimodels','Modèles & données'],['aitalent','Talents & conformité'],['aifund','Finance & R&D']]]);


/* Bouton « Plein écran » dans la barre du haut */
(function(){
 const pause=byId('pause');
 if(!pause||!document.fullscreenEnabled)return;
 const b=document.createElement('button');
 b.id='fs';b.type='button';
 const label=()=>{b.textContent=document.fullscreenElement?'Quitter le plein écran':'⛶ Plein écran';b.setAttribute('aria-pressed',document.fullscreenElement?'true':'false');};
 b.onclick=()=>{
  try{
   const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
   if(r&&r.catch)r.catch(()=>notice('Plein écran indisponible ici : ouvre le fichier directement dans ton navigateur, ou appuie sur F11.','info'));
  }catch(e){notice('Plein écran indisponible ici : appuie sur F11.','info');}
 };
 document.addEventListener('fullscreenchange',label);
 pause.insertAdjacentElement('afterend',b);label();
})();


