/* ===== Ouverture progressive des domaines (modes Détente et Normal) =====
   Au début d'une partie, le menu ne montre que Pilotage, Revenus, Entreprises et Partie. Les autres domaines apparaissent quand
   ils deviennent utiles (seuils de fortune OP_RULES), annoncés par un écran « Nouveau domaine » (moment). Un domaine ouvert le reste.
   Mode Détente uniquement : quelques sous-onglets techniques (OP_ADV) restent cachés jusqu'à 100 M€.
   « Tout afficher » (Paramètres) ouvre tout. Expert, Hardcore, Sandbox et x6Legacy : tout est ouvert, rien ne change.
   Une partie déjà commencée avant ce module (s.t ≥ 2 jours sans état) garde tout ouvert.
   Visiter une page d'un domaine fermé (lien, recherche) l'ouvre. État : s.v4.op {on:[ids], all:bool}, assaini sur place par ensureOp. */
const OP_MODES=['relax','normal'];
const OP_RULES=[   /* [domaine, fortune nette nécessaire, pourquoi maintenant] */
 ['markets',1e4,'Place tes premiers gains en Bourse ou en cryptomonnaies pour les faire fructifier.'],
 ['bank',2.5e4,'Ouvre un livret, emprunte pour accélérer, et suis ta comptabilité.'],
 ['wealth',5e4,'Achète ton premier bien immobilier : il te versera des loyers.'],
 ['casino',1e5,'Tente ta chance à la roulette, au blackjack ou au poker… avec modération.'],
 ['world',5e5,'Compare-toi aux grandes fortunes et implante tes sociétés à l’étranger.'],
 ['friends',1e6,'Crée une salle et joue avec tes amis : classement, duels, coentreprises.'],
 ['ai',1e7,'Ta fortune te permet de fonder un laboratoire d’intelligence artificielle.']
];
const OP_ADV=['margin','logistics','holding','accounts','patents','rivalry'],OP_ADV_AT=1e8;
function ensureOp(){
 const v=s.v4;if(!v)return;
 const o=SAN.obj(v.op);
 const known=OP_RULES.map(r=>r[0]);
 const fresh0=!v.op;
 o.on=(Array.isArray(o.on)?o.on.slice(0,20):[]).filter((x,i,a)=>known.includes(x)&&a.indexOf(x)===i);
 o.all=o.all===true||(fresh0&&s.t>=DAY*2);
 v.op=o;
}
const opActive=()=>!x6Legacy&&!!s&&!!s.v4&&!!s.v4.op&&OP_MODES.includes(s.profile.mode)&&!s.v4.op.all;
function opNet(){try{return worth();}catch(e){return 0;}}
/* domaines visibles : ouverts, ou dont le seuil est atteint (l'annonce suit au prochain contrôle) */
function opOpen(id,net){
 if(!opActive())return true;
 const r=OP_RULES.find(x=>x[0]===id);if(!r)return true;
 return s.v4.op.on.includes(id)||(net==null?opNet():net)>=r[1];
}
function opSubOpen(id,net){
 if(!opActive()||s.profile.mode!=='relax'||!OP_ADV.includes(id))return true;
 return (net==null?opNet():net)>=OP_ADV_AT;
}
const opRefreshNav=()=>{const n=byId('nav');if(n&&session)n.innerHTML=navLayout();};
/* contrôle : ouvre les domaines dont le seuil est atteint et les annonce (sans écran pendant le rattrapage) */
function opCheck(){
 if(!opActive()||!session)return;
 const net=opNet(),got=OP_RULES.filter(r=>!s.v4.op.on.includes(r[0])&&net>=r[1]);
 if(!got.length)return;
 got.forEach(r=>s.v4.op.on.push(r[0]));
 if(!offlineRunning&&typeof moment==='function')got.forEach(r=>{const h=HUBS.find(x=>x[0]===r[0]);if(!h)return;
  MOMENT_KINDS['op_'+h[0]]={cls:'cyan',icon:h[2],tag:'Nouveau domaine'};
  moment({kind:'op_'+h[0],title:h[1],text:r[2]});});
 opRefreshNav();
}
function opDay(){opCheck();}
/* menu : domaines fermés retirés, avec une ligne « N domaines à découvrir » */
{const _nav=navLayout;navLayout=function(){
 let h=_nav();if(!opActive())return h;
 const net=opNet(),cur=(hubOfTab(tab)||[])[0],shut=OP_RULES.filter(r=>r[0]!==cur&&!opOpen(r[0],net));
 shut.forEach(r=>{h=h.replace(new RegExp('<button [^>]*data-hub="'+r[0]+'"[^>]*>[\\s\\S]*?</button>'),'');});
 if(shut.length)h=h.replace(/<\/div>$/,'<p class="op-more" title="Ils s’ouvrent quand ta fortune grandit">+ '+shut.length+' domaine'+(shut.length>1?'s':'')+' à découvrir</p></div>');
 return h;};}
/* sous-onglets techniques cachés en mode Détente */
{const _sub=hubNav;hubNav=function(){
 let h=_sub();if(!opActive()||s.profile.mode!=='relax'||!h)return h;
 const net=opNet();
 OP_ADV.forEach(id=>{if(id!==tab&&!opSubOpen(id,net))h=h.replace(new RegExp('<button class="subtab" data-action="go" data-i="'+tabIndex(id)+'"[^>]*>[\\s\\S]*?</button>'),'');});
 return h;};}
/* visiter une page d'un domaine fermé l'ouvre (liens, recherche, parcours) */
{const _go=navigate;navigate=function(i){
 const id=tabs[i]?.[0],hb=id&&hubOfTab(id);
 if(hb&&opActive()&&OP_RULES.some(r=>r[0]===hb[0])&&!s.v4.op.on.includes(hb[0]))s.v4.op.on.push(hb[0]);
 _go(i);};}
function opCard(){
 if(x6Legacy||!s||!s.v4||!s.v4.op||!OP_MODES.includes(s.profile.mode))return '';
 const o=s.v4.op,n=OP_RULES.filter(r=>!opOpen(r[0])).length;
 return '<section class="card op-card"><div class="row"><h2>Menu progressif</h2><small class="muted">mode '+esc(modes().name)+'</small></div>'
  +'<p class="muted">'+(o.all?'Tous les domaines sont affichés.':'Les domaines apparaissent au fil de la partie'+(s.profile.mode==='relax'?' et quelques pages techniques restent cachées jusqu’à '+compact(OP_ADV_AT):'')+'. '+(n?n+' domaine'+(n>1?'s':'')+' encore à découvrir.':'Tout est déjà ouvert.'))+'</p>'
  +'<div class="actions">'+button(o.all?'Revenir au menu progressif':'Tout afficher','opAll',0,0,false,o.all?'':'primary')+'</div></section>';
}
Object.assign(actions,{opAll:()=>{ensureOp();s.v4.op.all=!s.v4.op.all;opRefreshNav();}});
{const _set=pages.settings;pages.settings=function(){return _set()+opCard();};}
setInterval(()=>{if(session&&!offlineRunning&&opActive()&&s.v4.op.on.length<OP_RULES.length)opCheck();},3000);
onEnsure(ensureOp);
onDay(opDay);
