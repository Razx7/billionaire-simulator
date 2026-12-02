Object.assign(pages,{home:homeV2,dashboard:dashboardV2,sidehustle:sideHustlePage,business:businessCatalogV3,owned:ownedCompaniesPage,staff:employeePageV3,stock:()=>marketV2(false),crypto:()=>marketV2(true),estate:estateV2,bank:bankV2,research:labV2,luxury:luxuryV2,rank:rankingV2,news:newsV2,achievements:achievementV2,settings:settingsV2,holding:holdingsPage,accounts:accountingPage,logistics:supplyPage,alerts:alertsPage,search:searchCenter});
Object.assign(actions,{
 closeCompany:()=>{activeCompany=-1;render();},
 companyTab:i=>{companyTab=panelSections[i]?.[0]||'overview';render();},
 hrFocus:j=>{hrOpen=j;render();},
 hrClose:()=>{hrOpen=-1;render();},
 hrSelectAll:()=>{const b=s.businesses[staffIndex];if(b){b.staff.forEach((_,j)=>hrSelection.add(j));render();}},
 hrClear:()=>{hrSelection.clear();render();},
 hrBatch:(i,op)=>{
  const b=getBusiness(i), base=companies[i].price;let count=0;
  for(const j of [...hrSelection].sort((a,c)=>c-a)){
   const e=b.staff[j];if(!e)continue;
   if(op===0&&e.skill<5&&spend(base*.085*e.skill)){e.skill++;e.happy=Math.min(100,e.happy+7);count++;}
   if(op===1&&e.raise<5){e.raise++;e.happy=Math.min(100,e.happy+10);count++;}
   if(op===2){b.staff.splice(j,1);hrSelection.delete(j);count++;}
  }
  if(!count)throw Error('Aucune opération applicable à la sélection.');
  notice(count+' salarié(s) mis à jour.','good');
 },
 recruitQty:n=>{recruitMulti=n;render();},
 recruitToggle:(i,j)=>{
  const b=getBusiness(i), count=Math.min(recruitMulti,maxTeam(b)-b.staff.length);
  if(count<=0)throw Error('Aucun poste libre.');
  for(let k=0;k<count;k++)actions.hire(i,j);
 },
 collapseNav:()=>{navCompact=!navCompact;document.body.classList.toggle('nav-compact',navCompact);byId('nav').innerHTML=navLayout();},
 markAlerts:()=>{alertSeen=s.log.length;render();},
 searchPage:d=>{searchPage=Math.max(0,searchPage+d);render();}
});
const prevNav=navigate;
navigate=function(index){
 if(tabs[index]?.[0]==='alerts')alertSeen=s.log.length;
 {const id=tabs[index]?.[0],h=id&&hubOfTab(id);if(h)hubLast[h[0]]=id;}
 prevNav(index);
 byId('nav').innerHTML=navLayout();
};
onChange(function(target){
 if(target.id==='fleetFilter'){fleetFilter=target.value;render();return true;}
 if(target.id==='globalSearchInput'){searchQuery=target.value;searchPage=0;render(true);return true;}
 if(target.dataset?.hr!==undefined){const idx=Number(target.dataset.hr);if(target.checked)hrSelection.add(idx);else hrSelection.delete(idx);render();return true;}
 return false;
});
$('view').addEventListener('input',e=>{if(e.target.id==='globalSearchInput')handleChange(e.target);});
