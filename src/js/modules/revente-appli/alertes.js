/* ===== Alertes : appli du téléphone qui regroupe tout ce qui attend une réponse =====
   - dilemme en attente (evenements-enjeux : evtChoose), décision rapide (decisions-rapides : qdChoose) : on répond depuis le téléphone ;
   - défis et propositions de coentreprise reçus d'amis de la salle : bouton « Voir » qui ferme le téléphone et ouvre la page ;
   - raccourcis vers Revendo et Immo quand ils ont des messages ou des offres ;
   - effets en cours (dilemme, décision rapide) pour mémoire.
   Pastille = dilemme + décision + défis + propositions. Rien de sauvegardé, aucun tirage ; vide en x6Legacy. */
function alIncoming(list,ms){const now=Date.now();return list.filter(x=>!x.mine&&x.st===0&&now-x.tc<ms);}
function alItems(){
 const out=[];if(!lbcOn()||!s||!s.v4)return out;
 const day=Math.floor(s.t/DAY);
 try{const e=s.v4.evt;if(e&&e.pending&&typeof EVT!=='undefined'){const ev=EVT[e.pending.k];if(ev)out.push({k:'evt',ev});}}catch(e){}
 try{const q=s.v4.qd;if(q&&q.cur&&day-q.cur.day<QD_LIFE&&s.notifications!==false)out.push({k:'qd',d:QD[q.cur.k],left:QD_LIFE-(day-q.cur.day)});}catch(e){}
 try{if(typeof duList==='function')alIncoming(duList(),DU_PROP_MS).forEach(x=>out.push({k:'du',x}));}catch(e){}
 try{if(typeof jvList==='function')alIncoming(jvList(),JV_PROP_MS).forEach(x=>out.push({k:'jv',x}));}catch(e){}
 return out;
}
const alDue=()=>alItems().length;
function alHtml(){
 const it=alItems(),w=it.some(x=>x.k==='evt')?worth():0;
 const card=(tag,cls,title,body)=>'<div class="imo-box al-'+cls+'"><small class="al-tag">'+tag+'</small><b>'+lbcEsc(title)+'</b>'+body+'</div>';
 let h=it.map(x=>{
  if(x.k==='evt')return card(x.ev.tag,'evt',x.ev.title,'<p class="al-txt">'+lbcEsc(x.ev.text)+'</p><div class="al-ch">'
   +x.ev.choices.map((c,i)=>{const need=c.need?c.need(w):0;return '<button class="al-btn" data-action="evtChoose" data-i="'+i+'" data-j="0"'+(s.cash<need?' disabled':'')+'><strong>'+lbcEsc(c.label)+'</strong><small>'+lbcEsc(c.hint)+(need?' · '+compact(need):'')+'</small></button>';}).join('')+'</div>');
  if(x.k==='qd'){const u=qdUnit();return card('Décision rapide · expire dans '+x.left+' j','qd',x.d[0],'<p class="al-txt">'+lbcEsc(x.d[1])+'</p><div class="al-ch">'
   +[2,3].map((c,j)=>{const cost=qdEffect(x.d[c][1],u).cash;return '<button class="al-btn" data-action="qdChoose" data-i="'+j+'" data-j="0"'+(cost<0&&-cost>s.cash?' disabled':'')+'><strong>'+lbcEsc(x.d[c][0])+'</strong><small>'+lbcEsc(qdTxt(x.d[c][1],u))+'</small></button>';}).join('')+'</div>');}
  if(x.k==='du')return card('Duel reçu','du',x.x.opName+' te défie','<p class="al-txt">Mise '+compact(x.x.stake)+' sur '+x.x.days+' jours de jeu.</p>'+button('Voir le défi','phGo',tabIndex('duels'),0,false,'primary'));
  return card('Coentreprise','jv',x.x.opName+' te propose « '+x.x.name+' »','<p class="al-txt">Apport '+compact(x.x.ocap)+'.</p>'+button('Voir la proposition','phGo',tabIndex('jv'),0,false,'primary'));
 }).join('');
 /* raccourcis vers les autres applis */
 const sc=PHONE_APPS.filter(a=>a.id!==3).map(a=>{let n=0;try{n=a.badge()|0;}catch(e){}return [a,n];}).filter(x=>x[1]);
 h+=sc.map(([a,n])=>'<button class="ph-line" data-action="phOpen" data-i="'+a.id+'" data-j="0"><b>'+a.name+'</b><span>'+n+' à traiter</span></button>').join('');
 if(!it.length&&!sc.length)h+='<p class="lbc-empty">Tout est à jour. Les dilemmes, décisions rapides et défis d’amis arriveront ici.</p>';
 /* effets en cours */
 const fx=[];
 try{const f=s.v4.evt&&s.v4.evt.fx,l=f?f.until-Math.floor(s.t/DAY):0;if(f&&l>0)fx.push([f.label,f.pct,l]);}catch(e){}
 try{const f=s.v4.qd&&s.v4.qd.fx,l=f?f.until-Math.floor(s.t/DAY):0;if(f&&l>0)fx.push([f.label,f.pct,l]);}catch(e){}
 if(fx.length)h+='<h4>Effets en cours</h4>'+fx.map(([l,p,d])=>'<div class="lbc-card imo-mini"><div class="lbc-c"><b>'+lbcEsc(l)+'</b><small class="'+(p>0?'al-up':'al-down')+'">'+(p>0?'+':'−')+percent(Math.abs(p))+' de CA · encore '+d+' j</small></div></div>').join('');
 return phHead('Alertes')+'<div class="lbc-body">'+h+'</div>';
}
PHONE_APPS.push({id:3,name:'Alertes',cls:'al',badge:alDue,html:alHtml});
Object.assign(actions,{phGo:i=>{lbcView.open=false;lbcLast='';lbcPaint();navigate(i);}});
uiActions('phGo');
