/* ===== Événements à enjeu : scandale, OPA hostile, tuyau en or =====
   Tous les 40 à 70 jours de jeu (fortune ≥ 1 M€), un dilemme plein cadre à 2 choix attend le joueur (il reste en attente, même après rechargement).
   Les issues sont des fonctions pures de (graine, jour, choix) : hash32, jamais rng(). Inactif en x6Legacy.
   État : s.v4.evt={pending:null|{k,day},last,n,fx:null|{pct,until,label}} (fx = effet durable sur le CA, via evtBoost() dans businessFinance), assaini par ensureEvt. Effets en liquidités seulement (give/spend). */
const EVT_MIN=1e6;
const EVT=[
 {cls:'red',tag:'Scandale',title:'Un journaliste enquête',text:'Un grand quotidien prépare un dossier sur les pratiques de ton groupe. Publication prévue demain.',choices:[
  {label:'Acheter son silence',hint:'Coûte 1,5 % de ta fortune',need:w=>.015*w,run:(w,r)=>({d:-.015*w,msg:'L’affaire est enterrée. Pour l’instant.'})},
  {label:'Assumer publiquement',hint:'Risqué : ça passe ou ça coûte cher',run:(w,r)=>r<.5?{d:.003*w,msg:'La franchise paie : les marchés applaudissent.',fx:{pct:.03,days:30,label:'Image de transparence'}}:{d:-.03*w,msg:'Le dossier fait mal : amendes et clients perdus.',fx:{pct:-.05,days:30,label:'Réputation ternie'}}}]},
 {cls:'cyan',tag:'OPA hostile',title:'Un rival attaque',text:'Un fonds rival rachète discrètement tes actions et menace de prendre le contrôle de ton groupe.',choices:[
  {label:'Contre-attaquer',hint:'Coûte 2 % de ta fortune',need:w=>.02*w,run:(w,r)=>({d:-.02*w,msg:'Tu rachètes les parts en circulation. L’attaque échoue.'})},
  {label:'Négocier un pacte',hint:'Risqué : prime ou concession',run:(w,r)=>r<.55?{d:.025*w,msg:'Le rival se retire avec une belle prime pour toi.'}:{d:-.025*w,msg:'Tu cèdes des actifs pour garder la main.',fx:{pct:-.04,days:30,label:'Actifs cédés'}}}]},
 {cls:'jade',tag:'Opportunité',title:'Un tuyau en or',text:'Un initié te propose d’entrer dans une opération confidentielle avant l’annonce officielle.',choices:[
  {label:'Investir à fond',hint:'Mise : 2 % de ta fortune',need:w=>.02*w,run:(w,r)=>r<.45?{d:.04*w,msg:'L’annonce tombe, le titre s’envole : gros gain.'}:{d:-.02*w,msg:'L’opération capote : la mise est perdue.'}},
  {label:'Passer son tour',hint:'Aucun risque',run:(w,r)=>({d:0,msg:'Tu laisses passer. La prudence a aussi du bon.'})}]},
 {cls:'red',tag:'Grève',title:'Tes équipes débrayent',text:'Les salariés de ton groupe réclament de meilleures conditions et bloquent l’activité.',when:()=>s.businesses.some(Boolean),choices:[
  {label:'Céder aux revendications',hint:'Coûte 1 % · équipes motivées 30 j',need:w=>.01*w,run:(w,r)=>({d:-.01*w,msg:'Accord signé : le climat social s’apaise.',fx:{pct:.04,days:30,label:'Équipes motivées'}})},
  {label:'Tenir bon',hint:'Risqué : la grève peut durer',run:(w,r)=>r<.5?{d:0,msg:'Le mouvement s’essouffle de lui-même.'}:{d:0,msg:'La grève s’éternise : la production tourne au ralenti.',fx:{pct:-.08,days:20,label:'Production perturbée'}}}]},
 {cls:'red',tag:'Cyberattaque',title:'Fuite de données',text:'Des pirates ont copié les données de tes clients et exigent une rançon avant de les publier.',when:()=>s.businesses.some(Boolean),choices:[
  {label:'Payer la rançon',hint:'Coûte 1,2 % de ta fortune',need:w=>.012*w,run:(w,r)=>({d:-.012*w,msg:'Les données sont effacées… du moins, on te l’affirme.'})},
  {label:'Tout révéler aux clients',hint:'Coûte 0,5 % · confiance 30 j',need:w=>.005*w,run:(w,r)=>({d:-.005*w,msg:'Ta transparence rassure : les clients restent fidèles.',fx:{pct:.03,days:30,label:'Clients rassurés'}})}]},
 {cls:'cyan',tag:'Fisc',title:'Contrôle fiscal',text:'L’administration épluche tes comptes et soupçonne des écarts sur plusieurs exercices.',choices:[
  {label:'Régulariser à l’amiable',hint:'Coûte 2 % de ta fortune',need:w=>.02*w,run:(w,r)=>({d:-.02*w,msg:'Dossier clos. Les relations avec le fisc sont apaisées.'})},
  {label:'Contester',hint:'Risqué : relaxe ou redressement',run:(w,r)=>r<.4?{d:0,msg:'Relaxe : l’administration abandonne les poursuites.'}:{d:-.04*w,msg:'Redressement lourd, pénalités comprises.',fx:{pct:-.05,days:30,label:'Contrôle en cours'}}}]},
 {cls:'jade',tag:'Offre',title:'Un fonds veut entrer au capital',text:'Un grand fonds propose d’acheter une part de ton groupe contre un chèque immédiat.',choices:[
  {label:'Accepter l’offre',hint:'+3 % de ta fortune · pouvoir dilué 60 j',run:(w,r)=>({d:.03*w,msg:'Le chèque est encaissé. Tu partages désormais les décisions.',fx:{pct:-.03,days:60,label:'Capital dilué'}})},
  {label:'Refuser',hint:'Aucun risque',run:(w,r)=>({d:0,msg:'Tu gardes la main sur ton groupe.'})}]},
 {cls:'jade',tag:'Rachat',title:'Un rival est en difficulté',text:'Un concurrent endetté est prêt à vendre ses actifs à prix cassé.',choices:[
  {label:'Racheter à bas prix',hint:'Mise : 3 % · gain ou perte',need:w=>.03*w,run:(w,r)=>r<.6?{d:.06*w,msg:'Les actifs rachetés valent bien plus que leur prix.',fx:{pct:.03,days:30,label:'Synergies'}}:{d:-.01*w,msg:'Les actifs étaient moins sains que prévu.'}},
  {label:'Laisser couler',hint:'Aucun risque',run:(w,r)=>({d:0,msg:'Tu laisses le marché trancher.'})}]},
 {cls:'jade',tag:'Partenariat',title:'Une marque prestigieuse te courtise',text:'Un groupe de luxe propose d’associer son nom au tien pour une série de lancements.',choices:[
  {label:'Signer le partenariat',hint:'Coûte 1 % · visibilité 30 j',need:w=>.01*w,run:(w,r)=>({d:-.01*w,msg:'La campagne fait parler de toi dans tous les magazines.',fx:{pct:.06,days:30,label:'Visibilité accrue'}})},
  {label:'Décliner poliment',hint:'Aucun risque',run:(w,r)=>({d:0,msg:'Tu préfères rester indépendant.'})}]},
 {cls:'red',tag:'Catastrophe',title:'Tempête sur tes biens',text:'Une tempête exceptionnelle endommage plusieurs de tes propriétés.',when:()=>s.estates.some(Boolean),choices:[
  {label:'Réparer avec la meilleure assurance',hint:'Coûte 0,8 % de ta fortune',need:w=>.008*w,run:(w,r)=>({d:-.008*w,msg:'Tout est remis en état en quelques jours.'})},
  {label:'Assumer les dégâts',hint:'Risqué : léger ou grave',run:(w,r)=>r<.6?{d:0,msg:'Les dégâts sont limités, tu t’en tires bien.'}:{d:-.03*w,msg:'Les réparations coûtent cher et immobilisent tes biens.',fx:{pct:-.03,days:20,label:'Biens immobilisés'}}}]}
];
function ensureEvt(){
 const e=s.v4.evt&&typeof s.v4.evt==='object'?s.v4.evt:(s.v4.evt={});   /* sur place : worth() rappelle ensureV4 */
 const p=e.pending;
 e.pending=p&&typeof p==='object'?{k:SAN.int(p.k,0,EVT.length-1,0),day:SAN.int(p.day,0,1e9,0)}:null;
 e.last=SAN.int(e.last,0,1e9,0);e.n=SAN.int(e.n,0,1e9,0);
 const f=e.fx;
 e.fx=f&&typeof f==='object'&&f.pct!==0?{pct:SAN.num(f.pct,-.5,.5,0),until:SAN.int(f.until,0,1e9,0),label:SAN.txt(f.label,60,'')}:null;
}
function evtDay(){
 if(x6Legacy)return;
 ensureEvt();const e=s.v4.evt,day=Math.floor(s.t/DAY);
 if(e.pending||s.cash<EVT_MIN*.1)return;
 const salt=s.v4.ext.salt+1500;
 if(day-e.last<40+Math.floor(hash32(salt,e.n,1)*30))return;
 if(worth()<EVT_MIN)return;
 const ok=EVT.map((v,i)=>i).filter(i=>!EVT[i].when||EVT[i].when());
 e.pending={k:ok[Math.floor(hash32(salt,day,2)*ok.length)],day};e.last=day;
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
 if(out.fx)e.fx={pct:out.fx.pct,until:Math.floor(s.t/DAY)+out.fx.days,label:out.fx.label};
 e.pending=null;e.n++;
 byId('dilemme')?.remove();
 log(ev.title,out.msg+(d?' ('+(d>0?'+':'−')+compact(Math.abs(d))+')':''),d>=0?'good':'bad');
 moment({kind:d>=0?'deal':'crash',title:d>0?'Bien joué':d<0?'Coup dur':ev.title,value:d?(d>0?'+':'−')+compact(Math.abs(d)):'',text:out.msg+(out.fx?' Effet : '+out.fx.label+' ('+(out.fx.pct>0?'+':'−')+Math.round(Math.abs(out.fx.pct)*100)+' % de CA pendant '+out.fx.days+' j).':'')});
}});
setInterval(evtShow,2000);
onEnsure(ensureEvt);onDay(evtDay);

/* effet durable : facteur sur le chiffre d'affaires (1 hors effet et en x6Legacy) */
function evtBoost(){
 if(x6Legacy||!s.v4||!s.v4.evt||!s.v4.evt.fx)return 1;
 const f=s.v4.evt.fx;return Math.floor(s.t/DAY)<f.until?1+f.pct:1;
}
function evtFxCard(){
 if(x6Legacy||!s.v4||!s.v4.evt||!s.v4.evt.fx)return '';
 const f=s.v4.evt.fx,left=f.until-Math.floor(s.t/DAY);if(left<=0)return '';
 return '<section class="card evt-fx '+(f.pct>0?'good':'bad')+'"><div class="row"><h3>Effet en cours</h3><small class="muted">il reste '+left+' j</small></div><p><strong>'+esc(f.label)+'</strong> · '+(f.pct>0?'+':'−')+Math.round(Math.abs(f.pct)*100)+' % de chiffre d’affaires</p></section>';
}
