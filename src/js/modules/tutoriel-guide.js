/* ===== Tutoriel guidé, de A à Z =====
   Au début d'une nouvelle partie, une bulle propose « Suivre le tutoriel » ou « Passer ». Le tutoriel éclaire l'élément où cliquer
   (projecteur + bulle à côté), avance tout seul quand l'action demandée est faite (TUT_STEPS[k].done), ou par « Suivant » pour les
   étapes d'explication. À chaque étape : « Passer l'étape » et « Quitter le tutoriel ». Si l'élément n'est pas à l'écran (autre page,
   menu replié sur téléphone), la bulle propose « Montre-moi », qui ouvre la bonne page. Relançable depuis Partie › Paramètres (tutCard).
   Le projecteur ne bloque rien : tout le jeu reste cliquable. Calque #tut hors de #view (morphInto n'y touche pas) ; positionné après
   chaque render, au défilement et toutes les 0,5 s tant que le tutoriel est actif, et n'écrit dans le DOM que si quelque chose a changé.
   État : s.v4.tut {m: 0 question, 1 en cours, 2 terminé ou passé ; st : étape} assaini par ensureTut ; ancienne partie (≥ 2 jours) → terminé.
   Jamais affiché en test automatisé (navigator.webdriver) sauf avec ?tuto=1, ni en x6Legacy, ni pendant l'écran titre ou un écran plein cadre.
   Aucun effet sur l'économie, aucun rng(). Style css/99-tutoriel.css. */
const TUT_FORCE=/[?&]tuto=1/.test(location.search);
const tutHub=()=>{try{return (hubOfTab(tab)||[])[0];}catch(e){return '';}};
const tutSub=id=>'.subnav [data-i="'+tabIndex(id)+'"]';
const TUT_STEPS=[
 {t:'Ton argent liquide',x:'En haut, ton solde disponible. Il passe en rouge si tu as des frais de vie impayés.',sel:'#balance'},
 {t:'Le temps qui passe',x:'Ici, la vitesse du jeu (×1 = une seconde de jeu par seconde). Le bouton à côté met en pause. Une journée de jeu dure 30 secondes.',sel:'#speedTop'},
 {t:'Ta fortune nette',x:'Tout ce que tu possèdes moins tes dettes. La barre montre ta progression vers le prochain palier.',sel:'#view .dz-hero',tab:'dashboard'},
 {t:'Ouvre « Revenus »',x:'Pour commencer, il te faut un revenu. Clique sur « Revenus » dans le menu : c’est le centre de tes revenus.',sel:'[data-hub="income"]',tab:'work',done:()=>tutHub()==='income'},
 {t:'Ouvre l’onglet « Travail »',x:'Les contrats clients sont dans l’onglet « Travail » : clique dessus.',sel:()=>tutSub('work'),tab:'work',done:()=>tab==='work'},
 {t:'Accepte un contrat',x:'Choisis une offre et clique sur « Accepter ». Une avance est parfois versée tout de suite. S’il n’y a aucune offre, attends un jour de jeu (30 s).',sel:'#view [data-action="x6Accept"]:not([disabled])',tab:'work',done:()=>{const x=x6();return x.active.length>0||x.exp>0;}},
 {t:'Le contrat avance tout seul',x:'Chaque jour de jeu, ton travail fait avancer le contrat. Livré à temps, il est payé et te donne de l’expérience. Garde un œil sur ton énergie.',sel:'#view .x6-active, #view [data-action="x6Abandon"]',tab:'work'},
 {t:'Acceptation automatique',x:()=>tutAutoText(),sel:'#view [data-action="x6Auto"]',tab:'work',done:()=>!!x6().auto},
 {t:'Ouvre « Entreprises »',x:'Le vrai argent vient des sociétés : elles rapportent même quand tu ne joues pas. Clique sur « Entreprises ».',sel:'[data-hub="firms"]',tab:'business',done:()=>tutHub()==='firms'},
 {t:'Ouvre le Catalogue',x:'Clique sur « Catalogue » : toutes les activités que tu peux créer.',sel:()=>tutSub('business'),tab:'business',done:()=>tab==='business'},
 {t:'Crée ta première société',x:()=>tutFirmText(),sel:()=>{const v=tutState();return v&&v.c>=0?'#view [data-action="firm"][data-i="'+v.c+'"][data-j="1"]':'#view [data-action="firm"]:not([disabled])';},tab:'business',done:()=>s.businesses.some(Boolean),enter:tutGift},
 {t:'Ouvre « Mes sociétés »',x:'Ici tu gères tes sociétés : amélioration, prix, salariés.',sel:()=>tutSub('owned'),tab:'owned',done:()=>tab==='owned'},
 {t:'Réinvestir en un clic',x:'Le bouton « Réinvestir » fait d’un coup les meilleurs achats et améliorations avec ton argent disponible. Le bon réflexe à chaque visite.',sel:'#view .rv-card',tab:'owned'},
 {t:'Retour au Pilotage',x:'Clique sur « Pilotage » : c’est ton tableau de bord.',sel:'[data-hub="pilot"]',tab:'dashboard',done:()=>tab==='dashboard'},
 {t:'Que faire ensuite ?',x:'Cette carte te dit toujours la prochaine chose utile : une décision, une alerte de trésorerie, l’étape suivante ou ton argent qui dort.',sel:'#view .tp-next, #view .dz-guide, #view .qd-card',tab:'dashboard'},
 {t:'Ton objectif',x:()=>tutVisible('#goal-chip')?'Cette pastille indique ton prochain palier de fortune et le temps estimé pour l’atteindre.':'Cette barre sous ta fortune montre ta progression vers le prochain palier (sur grand écran, une pastille « Objectif » en haut donne aussi le temps estimé).',sel:'#goal-chip, #view .tp-bar',tab:'dashboard'},
 {t:'Le menu grandit avec toi',x:'De nouveaux domaines s’ouvrent quand ta fortune augmente : Marchés, Banque, Patrimoine, Casino, Monde, Amis, IA. Un écran t’annonce chaque ouverture.',sel:'#sidebar nav'},
 {t:'Partie et paramètres',x:'Dans « Partie » : sauvegarde, thème, son, et le bouton pour relancer ce tutoriel quand tu veux.',sel:'[data-hub="game"]'},
 {t:'À toi de jouer !',x:'Tu connais l’essentiel. Objectif : 1 M€, puis 10 M€… et le premier milliard. Bonne chance !',sel:null,last:true}
];
/* coup de pouce, une seule fois par partie, en arrivant sur l'étape « Crée ta première société » : de quoi créer la société accessible
   la moins chère (pays choisi dans le Catalogue) + payer la dette de vie + TUT_GIFT_DAYS jours de frais de vie, moins les liquidités */
const TUT_GIFT_DAYS=5;
const tutVisible=q=>{for(const el of document.querySelectorAll(q)){const r=el.getBoundingClientRect();if(r.width>2&&r.height>2)return true;}return false;};
function tutAutoText(){
 let ok=false;try{const x=x6();ok=!!x.auto||hasManager()||x.exp>=x6AutoNeed();}catch(e){}
 return ok?'Ton premier contrat est livré : clique sur « Acceptation automatique » (éclairé). Les contrats s’enchaînent maintenant sans toi.'
  :'Attends la livraison de ton premier contrat (1 à 3 minutes de jeu ; tu peux accélérer le temps en haut). Le bouton « Acceptation automatique » (éclairé) s’activera alors : clique dessus pour que les contrats s’enchaînent sans toi.';
}
function tutCheapest(){
 const c=typeof selectedCountry!=='undefined'?selectedCountry:s.profile.country;let bi=-1,bc=Infinity;
 for(let i=0;i<companyCatalog.length;i++){
  if(freeCompany(i)===undefined)continue;const [,base,,tech]=companies[i];
  if(s.t<permitSeconds(base)||tech!==undefined&&!s.tech[tech])continue;
  const cost=companyCost(i,c);if(cost<bc){bc=cost;bi=i;}
 }
 return bi<0?null:{i:bi,cost:bc};
}
function tutFees(){let a=0,l=0;try{a=Math.max(0,x6().arrears||0);l=x6LifeCost();}catch(e){}return {arrears:a,life:l*TUT_GIFT_DAYS};}
function tutGift(){
 const v=tutState();if(!v||v.g||s.businesses.some(Boolean))return false;
 const ch=tutCheapest();if(!ch)return false;
 const f=tutFees(),need=Math.ceil(ch.cost+f.arrears+f.life-s.cash);
 v.g=1;v.c=ch.i;v.a=Math.max(0,need);
 if(need>0){give(need);journal('Coup de pouce du tutoriel',need,'Création de « '+companyCatalog[ch.i][0]+' » et frais de vie');log('Tutoriel','Coup de pouce de '+compact(need)+' pour créer ta première société.','good');}
 return true;
}
function tutFirmText(){
 const v=tutState(),nm=v&&v.c>=0?'« '+companyCatalog[v.c][0]+' »':'une activité dont le bouton « Créer » est actif';
 return (v&&v.a>0?'Le tutoriel t’a versé '+compact(v.a)+' : le prix de '+nm+', ta dette de vie et '+TUT_GIFT_DAYS+' jours de frais de vie. ':'')
  +'Clique sur « Créer » pour '+nm+' (éclairé). Une société rapporte de l’argent chaque seconde, même quand tu ne joues pas.';
}
function ensureTut(){
 const v=s.v4.tut&&typeof s.v4.tut==='object'&&!Array.isArray(s.v4.tut)?s.v4.tut:null;
 if(!v){s.v4.tut={m:s.t<DAY*2?0:2,st:0,g:0,a:0,c:-1};return;}
 v.m=SAN.int(v.m,0,2,2);v.st=SAN.int(v.st,0,TUT_STEPS.length-1,0);
 v.g=SAN.int(v.g,0,1,0);v.a=SAN.num(v.a,0,1e9,0);v.c=SAN.int(v.c,-1,companyCatalog.length-1,-1);
 for(const k of Object.keys(v))if(!['m','st','g','a','c'].includes(k))delete v[k];
}
const tutState=()=>{if(!s||!s.v4)return null;if(!s.v4.tut)ensureTut();return s.v4.tut;};
function tutAllowed(){
 if(!session||!s||!s.v4||x6Legacy)return false;
 if(navigator.webdriver&&!TUT_FORCE)return false;
 if(typeof tiOpen!=='undefined'&&tiOpen)return false;
 if(byId('moment'))return false;
 const v=tutState();return !!v&&v.m<2;
}
/* passe les étapes déjà accomplies (ex. contrat déjà accepté) */
function tutAdvance(){
 const v=tutState();if(!v||v.m!==1)return false;
 let ch=false;
 while(v.st<TUT_STEPS.length-1){const d=TUT_STEPS[v.st].done;let ok=false;try{ok=!!(d&&d());}catch(e){}if(!ok)break;v.st++;ch=true;}
 return ch;
}
const tutMob=()=>innerWidth<=700;
const tutMenuOpen=()=>{const a=byId('sidebar');return !!a&&a.classList.contains('open');};
let tutViaMenu=false;
function tutTarget(st){
 tutViaMenu=false;
 if(!st||!st.sel)return null;
 const q=typeof st.sel==='function'?st.sel():st.sel,all=[...document.querySelectorAll(q)];
 for(const el of all){const r=el.getBoundingClientRect();if(r.width>2&&r.height>2&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&getComputedStyle(el).visibility!=='hidden')return el;}
 /* hors de l'écran mais présent : défilement automatique (tutScroll) */
 for(const el of all){const r=el.getBoundingClientRect();if(r.width>2&&r.height>2)return el;}
 /* téléphone : élément dans le menu replié → éclairer le bouton ≡ */
 const m=byId('menu');
 if(all.some(el=>el.closest('#sidebar'))&&m&&m.getBoundingClientRect().width>2){tutViaMenu=true;return m;}
 return null;
}
/* haut de la zone utile : sous l'en-tête collant du téléphone */
const tutTop=()=>{if(!tutMob())return 70;const a=byId('sidebar');return a?Math.max(0,a.getBoundingClientRect().bottom)+8:60;};
/* la cible est-elle mal placée (cachée par l'en-tête, le bas de l'écran ou la bulle du bas sur téléphone) ? */
const tutBadX=r=>r.left<4||r.right>innerWidth-4;
const tutBadY=(r,bh)=>tutMob()?r.top<tutTop()||r.bottom>innerHeight-bh-24:r.top<70||r.bottom>innerHeight-40;
/* (horizontalement aussi : onglet coupé au bord d'une barre d'onglets qui défile, sur téléphone) */
const tutBadZone=(r,bh)=>tutBadX(r)||tutBadY(r,bh);
function tutScroll(el){
 try{
  const r0=el.getBoundingClientRect(),bh0=(byId('tut')&&byId('tut').lastChild.offsetHeight)||240;
  if(!tutBadY(r0,tutMob()?bh0:0)){el.scrollIntoView({block:'nearest',inline:'center'});return;}
  if(tutMob()){
   /* juste au-dessus de la bulle du bas, pour garder visible ce qui précède (ex. le détail d'une offre) */
   el.scrollIntoView({block:'start',inline:'center'});const r=el.getBoundingClientRect(),bh=(byId('tut')&&byId('tut').lastChild.offsetHeight)||240;
   window.scrollBy(0,r.top-Math.max(tutTop()+12,innerHeight-bh-40-r.height));
  }
  else el.scrollIntoView({block:'center',inline:'nearest'});
 }catch(e){}
}
let tutStepSeen=-1,tutScrollUntil=0,tutScrollTries=0,tutScrollT=0;
let tutKey='',tutTimer=0;
function tutLayer(){
 let el=byId('tut');
 if(!el){el=document.createElement('div');el.id='tut';el.setAttribute('aria-live','polite');el.innerHTML='<div class="tut-spot" hidden></div><div class="tut-bub" role="dialog" aria-label="Tutoriel"></div>';document.body.appendChild(el);}
 return el;
}
/* masqué (écran plein cadre, titre…) : à son retour, l'étape est reprise comme nouvelle (défilement jusqu'à la cible relancé) */
function tutHide(){const el=byId('tut');if(el&&!el.hidden){el.hidden=true;tutKey='';}tutStepSeen=-1;}
function tutSync(){
 if(!tutAllowed()){tutHide();return;}
 const v=tutState();let adv=tutAdvance();
 if(v.m===1){const e=TUT_STEPS[v.st].enter;if(e)try{if(e()){adv=true;if(typeof render==='function')setTimeout(()=>render(true),0);}}catch(err){}}
 if(adv&&typeof save==='function'&&!offlineRunning)try{save();}catch(e){}
 const layer=tutLayer(),spot=layer.firstChild,bub=layer.lastChild;
 let html,tgt=null,cls='';
 if(v.m===0){
  html='<small>Bienvenue !</small><h3>Veux-tu suivre le tutoriel ?</h3><p>Il te montre pas à pas où cliquer pour lancer ton empire (5 minutes environ). Tu peux le quitter à tout moment et le relancer depuis Partie › Paramètres.</p>'
   +'<div class="actions">'+button('Suivre le tutoriel','tutStart',0,0,false,'primary')+button('Passer','tutSkip')+'</div>';
  cls='tut-center';
 }else{
  const st=TUT_STEPS[v.st];tgt=tutTarget(st);
  const need=!!st.done&&!st.last;
  html='<small>Tutoriel · '+(v.st+1)+' / '+TUT_STEPS.length+'</small><h3>'+esc(st.t)+'</h3><p>'+esc(typeof st.x==='function'?st.x():st.x)+'</p>'
   +(!tgt&&st.tab&&st.tab!==tab?'<p class="tut-miss">C’est sur une autre page : « Montre-moi » t’y emmène.</p>':'')
   +'<div class="tut-bar"><i style="width:'+Math.round((v.st+1)/TUT_STEPS.length*100)+'%"></i></div><div class="actions">'
   +(!tgt&&st.tab&&st.tab!==tab?button('Montre-moi','tutShow',0,0,false,'primary'):'')
   +(st.last?button('Terminer','tutSkip',1,0,false,'primary'):need?'':button('Suivant','tutNext',0,0,false,tgt||!st.tab?'primary':''))
   +(v.st>0&&!st.last?button('Précédent','tutPrev'):'')
   +(need?button('Passer l’étape','tutNext'):'')
   +(st.last?'':button('Quitter le tutoriel','tutSkip'))+'</div>';
  if(!tgt)cls='tut-center';
  /* nouvelle étape : refermer le menu du téléphone s'il cache la cible, puis faire défiler jusqu'à elle.
     Plusieurs essais pendant 2,5 s : navigate() remet la page en haut juste après le rendu. */
  if(tutStepSeen!==v.st){
   tutStepSeen=v.st;tutScrollUntil=Date.now()+2500;tutScrollTries=0;
   if(tutMob()&&tutMenuOpen()&&tgt&&!tgt.closest('#sidebar')){byId('sidebar').classList.remove('open');const m=byId('menu');if(m)m.setAttribute('aria-expanded','false');}
  }
  if(tgt&&!tutViaMenu&&tutScrollUntil){
   const r=tgt.getBoundingClientRect(),inFixed=!!tgt.closest('#sidebar, header, .bar, #topbar');
   if(!inFixed&&tutBadZone(r,tutMob()?(bub.offsetHeight||240):0)&&Date.now()<tutScrollUntil&&tutScrollTries<4){
    clearTimeout(tutScrollT);const el=tgt;tutScrollT=setTimeout(()=>{tutScrollTries++;tutScroll(el);tutKey='';tutSync();},60+tutScrollTries*300);
   }else if(!tutBadZone(r,tutMob()?(bub.offsetHeight||240):0))tutScrollUntil=0;
  }
  /* onglet coupé au bord de la rangée défilante (téléphone) : la rangée est recentrée sur l'onglet actif à chaque rendu
     (icones-et-animations), on la décale juste assez pour montrer la cible ; n'écrit que si l'onglet est coupé */
  if(tgt){const sn=tgt.closest('.subnav');if(sn){const r=tgt.getBoundingClientRect();if(r.left<4)sn.scrollLeft-=12-r.left;else if(r.right>innerWidth-4)sn.scrollLeft+=r.right-innerWidth+12;}}
  if(tutViaMenu)html=html.replace('</p>',' <b>Sur téléphone : ouvre d’abord le menu ≡ (éclairé).</b></p>');
 }
 /* positions */
 let sp='',bp='';
 const mob=innerWidth<=700;
 if(tgt){
  const r=tgt.getBoundingClientRect(),pad=6;
  sp=Math.round(r.left-pad)+','+Math.round(r.top-pad)+','+Math.round(r.width+2*pad)+','+Math.round(r.height+2*pad);
  if(mob){const bh=bub.offsetHeight||240;bp=r.bottom>innerHeight-bh-24&&r.top>bh+24?'mobtop':'mob';}
  else{
   const bw=Math.min(340,innerWidth-24),bh=bub.offsetHeight||190;
   let x=r.left+r.width/2-bw/2,y=r.bottom+14,arrow='up';
   if(y+bh>innerHeight-8){y=r.top-14-bh;arrow='down';}
   if(y<8){/* ni dessous ni dessus : à côté */y=Math.max(8,Math.min(innerHeight-bh-8,r.top));x=r.right+14;arrow='left';if(x+bw>innerWidth-8){x=r.left-14-bw;arrow='right';}}
   x=Math.max(12,Math.min(innerWidth-bw-12,x));
   bp=Math.round(x)+','+Math.round(y)+','+bw+','+arrow;
  }
 }
 const key=v.m+'|'+v.st+'|'+html.length+'|'+sp+'|'+bp+'|'+cls;
 if(layer.hidden)layer.hidden=false;
 if(key===tutKey)return;
 const firstHtml=bub.dataset.h!==String(v.m+'.'+v.st+'.'+html.length);
 if(firstHtml){bub.innerHTML=html;bub.dataset.h=v.m+'.'+v.st+'.'+html.length;}
 /* chaque attribut n'est écrit que s'il change */
 const set=(el,k,v)=>{if(v===null){if(el.hasAttribute(k))el.removeAttribute(k);}else if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
 set(bub,'class','tut-bub '+cls+(bp==='mob'?' tut-mob':bp==='mobtop'?' tut-mob tut-top':''));
 if(sp){const [x,y,w,h]=sp.split(',');set(spot,'hidden',null);set(spot,'style','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px');}else set(spot,'hidden','');
 if(bp&&bp!=='mob'&&bp!=='mobtop'){const [x,y,w,a]=bp.split(',');set(bub,'style','left:'+x+'px;top:'+y+'px;width:'+w+'px');set(bub,'data-arrow',a);}else{set(bub,'style',null);set(bub,'data-arrow',null);}
 if(layer.classList.contains('tut-dim')!==!sp)layer.classList.toggle('tut-dim',!sp);
 tutKey=key;
 /* la hauteur de la bulle peut changer après écriture : un second passage replace la bulle */
 if(firstHtml&&sp){clearTimeout(tutTimer);tutTimer=setTimeout(()=>{tutKey='';tutSync();},30);}
}
Object.assign(actions,{
 tutStart:()=>{const v=tutState();v.m=1;v.st=0;tutStepSeen=-1;if(tab!=='dashboard')navigate(tabIndex('dashboard'));},
 tutSkip:()=>{const v=tutState();v.m=2;tutHide();},
 tutNext:()=>{const v=tutState();if(v.m!==1)return;if(v.st<TUT_STEPS.length-1)v.st++;else v.m=2;},
 tutPrev:()=>{const v=tutState();if(v.m===1&&v.st>0)v.st--;},
 tutShow:()=>{const v=tutState(),st=v&&TUT_STEPS[v.st];if(st&&st.tab)navigate(tabIndex(st.tab));},
 tutRestart:()=>{const v=tutState();v.m=1;v.st=0;tutStepSeen=-1;navigate(tabIndex('dashboard'));}
});
function tutCard(){
 const v=tutState();if(!v||x6Legacy)return '';
 return '<section class="card section"><div class="row"><div><h2>Tutoriel</h2><p class="muted">'+(v.m===1?'En cours : étape '+(v.st+1)+' / '+TUT_STEPS.length+'.':'Le tutoriel pas à pas montre où cliquer pour lancer ton empire.')+'</p></div>'
  +button(v.m===1?'Recommencer le tutoriel':'Relancer le tutoriel','tutRestart',0,0,false,'primary')+'</div></section>';
}
{const _set=pages.settings;pages.settings=function(){return _set()+tutCard();};}
{const _render=render;render=function(...a){const r=_render.apply(this,a);try{tutSync();}catch(e){}return r;};}
setInterval(()=>{try{if(s&&s.v4&&s.v4.tut&&s.v4.tut.m<2)tutSync();}catch(e){}},500);
addEventListener('scroll',()=>{if(s&&s.v4&&s.v4.tut&&s.v4.tut.m<2){clearTimeout(tutTimer);tutTimer=setTimeout(tutSync,40);}},{passive:true,capture:true});
addEventListener('resize',()=>{tutKey='';if(s&&s.v4&&s.v4.tut&&s.v4.tut.m<2)tutSync();});
onEnsure(ensureTut);
