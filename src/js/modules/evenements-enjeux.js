/* ===== Événements à enjeu : scandale, OPA hostile, tuyau en or =====
   Tous les 40 à 70 jours de jeu (fortune ≥ 1 M€), un dilemme plein cadre à 2 choix attend le joueur (il reste en attente, même après rechargement).
   Les issues sont des fonctions pures de (graine, jour, choix) : hash32, jamais rng(). Inactif en x6Legacy.
   État : s.v4.evt={pending:null|{k,day},last,n}, assaini par ensureEvt. Effets en liquidités seulement (give/spend). */
const EVT_MIN=1e6;
const EVT=[
 {cls:'red',tag:'Scandale',title:'Un journaliste enquête',text:'Un grand quotidien prépare un dossier sur les pratiques de ton groupe. Publication prévue demain.',choices:[
  {label:'Acheter son silence',hint:'Coûte 1,5 % de ta fortune',need:w=>.015*w,run:(w,r)=>({d:-.015*w,msg:'L’affaire est enterrée. Pour l’instant.'})},
  {label:'Assumer publiquement',hint:'Risqué : ça passe ou ça coûte cher',run:(w,r)=>r<.5?{d:.003*w,msg:'La franchise paie : les marchés applaudissent.'}:{d:-.03*w,msg:'Le dossier fait mal : amendes et clients perdus.'}}]},
 {cls:'cyan',tag:'OPA hostile',title:'Un rival attaque',text:'Un fonds rival rachète discrètement tes actions et menace de prendre le contrôle de ton groupe.',choices:[
  {label:'Contre-attaquer',hint:'Coûte 2 % de ta fortune',need:w=>.02*w,run:(w,r)=>({d:-.02*w,msg:'Tu rachètes les parts en circulation. L’attaque échoue.'})},
  {label:'Négocier un pacte',hint:'Risqué : prime ou concession',run:(w,r)=>r<.55?{d:.025*w,msg:'Le rival se retire avec une belle prime pour toi.'}:{d:-.025*w,msg:'Tu cèdes des actifs pour garder la main.'}}]},
 {cls:'jade',tag:'Opportunité',title:'Un tuyau en or',text:'Un initié te propose d’entrer dans une opération confidentielle avant l’annonce officielle.',choices:[
  {label:'Investir à fond',hint:'Mise : 2 % de ta fortune',need:w=>.02*w,run:(w,r)=>r<.45?{d:.04*w,msg:'L’annonce tombe, le titre s’envole : gros gain.'}:{d:-.02*w,msg:'L’opération capote : la mise est perdue.'}},
  {label:'Passer son tour',hint:'Aucun risque',run:(w,r)=>({d:0,msg:'Tu laisses passer. La prudence a aussi du bon.'})}]}
];
function ensureEvt(){
 const e=s.v4.evt&&typeof s.v4.evt==='object'?s.v4.evt:(s.v4.evt={});   /* sur place : worth() rappelle ensureV4 */
 const p=e.pending;
 e.pending=p&&typeof p==='object'?{k:SAN.int(p.k,0,EVT.length-1,0),day:SAN.int(p.day,0,1e9,0)}:null;
 e.last=SAN.int(e.last,0,1e9,0);e.n=SAN.int(e.n,0,1e9,0);
}
function evtDay(){
 if(x6Legacy)return;
 ensureEvt();const e=s.v4.evt,day=Math.floor(s.t/DAY);
 if(e.pending||s.cash<EVT_MIN*.1)return;
 const salt=s.v4.ext.salt+1500;
 if(day-e.last<40+Math.floor(hash32(salt,e.n,1)*30))return;
 if(worth()<EVT_MIN)return;
 e.pending={k:Math.floor(hash32(salt,day,2)*EVT.length),day};e.last=day;
}
function evtShow(){
 if(x6Legacy||typeof session==='undefined'||!session||offlineRunning||document.hidden||s.notifications===false)return;
 ensureEvt();const p=s.v4.evt.pending;
 if(!p||byId('dilemme')||byId('moment'))return;
 const ev=EVT[p.k],w=worth();
 const el=document.createElement('div');
 el.id='dilemme';el.className='moment m-'+ev.cls;el.setAttribute('role','dialog');el.setAttribute('aria-label',ev.title);el.tabIndex=-1;
 el.innerHTML='<div class="m-card"><small class="m-tag">'+esc(ev.tag)+'</small><h2>'+esc(ev.title)+'</h2><p>'+esc(ev.text)+'</p><div class="dl-choices">'
  +ev.choices.map((c,i)=>{const need=c.need?c.need(w):0;return '<button class="dl-btn" data-action="evtChoose" data-i="'+i+'"'+(s.cash<need?' disabled':'')+'><strong>'+esc(c.label)+'</strong><small>'+esc(c.hint)+(need?' · '+compact(need):'')+'</small></button>';}).join('')+'</div></div>';
 document.body.appendChild(el);try{sfx.play('alert');}catch(e){}
 const f=el.querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true});
}
Object.assign(actions,{evtChoose:i=>{
 ensureEvt();const e=s.v4.evt,p=e.pending;if(!p)throw Error('Aucun événement en cours.');
 const ev=EVT[p.k],c=ev.choices[i];if(!c)throw Error('Choix invalide.');
 const w=worth(),need=c.need?c.need(w):0;
 if(s.cash<need)throw Error('Liquidités insuffisantes pour ce choix.');
 const out=c.run(w,hash32(s.v4.ext.salt+1500,p.day,10+i)),d=round(out.d);
 if(d>0)give(d);else if(d<0)spend(Math.min(s.cash,-d));
 e.pending=null;e.n++;
 byId('dilemme')?.remove();
 log(ev.title,out.msg+(d?' ('+(d>0?'+':'−')+compact(Math.abs(d))+')':''),d>=0?'good':'bad');
 moment({kind:d>=0?'deal':'crash',title:d>0?'Bien joué':d<0?'Coup dur':ev.title,value:d?(d>0?'+':'−')+compact(Math.abs(d)):'',text:out.msg});
}});
setInterval(evtShow,2000);
onEnsure(ensureEvt);onDay(evtDay);
