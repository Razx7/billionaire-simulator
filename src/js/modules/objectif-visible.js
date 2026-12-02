/* ===== Prochain objectif toujours visible dans la barre du haut =====
   Palier de fortune suivant (DZ_MILES) ou prochain rang de Dynastie, avec le temps estimé au rythme actuel (revenu net).
   Texte mis à jour 1×/s, DOM touché seulement si la valeur change. Rien n'est sauvegardé, aucun rng(). */
function goalNext(w){
 const c=DZ_MILES.map(m=>({name:m[1],at:m[0]}));
 if(typeof PRESTIGE_MAX!=='undefined'&&s.prestige<PRESTIGE_MAX&&s.profile.mode!=='sandbox')c.push({name:'Dynastie rang '+(s.prestige+1),at:prestigeNeed()});
 c.sort((a,b)=>a.at-b.at);
 return c.find(x=>w<x.at)||null;
}
function goalText(){
 const w=worth(),g=goalNext(w);
 if(!g)return '<span class="gc-l">Objectif : </span>tout conquis';
 const net=operating().net,eta=net>0?(g.at-w)/net:0;
 return '<span class="gc-l">Objectif : </span>'+esc(g.name)+'<span class="gc-a"> · '+compact(g.at)+'</span>'+(eta>0&&eta<DAY*360*60?' · ~'+aiDays(eta):'');
}
function goalTick(){
 const bar=document.querySelector('header.bar');if(!bar||typeof session==='undefined'||!session||!s.v4)return;
 let c=byId('goal-chip');
 if(!c){c=document.createElement('button');c.id='goal-chip';c.type='button';c.className='pill';c.title='Ouvrir le tableau de bord';
  c.addEventListener('click',()=>{navigate(tabIndex('dashboard'));});
  const clk=byId('clock');if(clk)clk.after(c);else bar.prepend(c);}
 const t=goalText();if(c.dataset.k!==t){c.dataset.k=t;c.innerHTML=t;}
}
setInterval(goalTick,1000);
