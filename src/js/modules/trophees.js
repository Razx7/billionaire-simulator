/* ===== Trophées : mur de succès illustré (page « Succès ») =====
   TROPHEES : {id, cat, name, desc, ok(c)} ; c = {w:fortune, …}. État : s.v4.trp = {got:{id:jour}, buys, init}, assaini par ensureTrp.
   Détection : chaque jour de jeu (onDay) + toutes les 3 s en session. À la première détection sur une partie existante, les trophées
   déjà acquis sont accordés sans écran (init). Aucune incidence sur l'économie, aucun rng(). */
MOMENT_KINDS.trophy={cls:'gold',icon:'achievements',tag:'Trophée'};
const TROPHEE_CATS={
 fortune:['Fortune','stock'],entreprises:['Entreprises','business'],patrimoine:['Patrimoine','estate'],marches:['Marchés','crypto'],
 carriere:['Carrière','work'],savoir:['Savoir','research'],dynastie:['Dynastie','rank'],defis:['Défis','achievements'],
 evenements:['Événements','alerts'],achats:['Achats','owned']
};
const TROPHEES=[
 ['f1','fortune','Aisance','Posséder 10 k€',c=>c.w>=1e4],['f2','fortune','Premier million','Posséder 1 M€',c=>c.w>=1e6],
 ['f3','fortune','Décamillionnaire','Posséder 10 M€',c=>c.w>=1e7],['f4','fortune','Centimillionnaire','Posséder 100 M€',c=>c.w>=1e8],
 ['f5','fortune','Le milliard','Posséder 1 Md€',c=>c.w>=1e9],['f6','fortune','Décamilliardaire','Posséder 10 Md€',c=>c.w>=1e10],
 ['f7','fortune','Billionnaire','Posséder 1 000 Md€',c=>c.w>=1e12],
 ['e1','entreprises','Entrepreneur','Posséder une entreprise',c=>c.biz>=1],['e2','entreprises','Groupe naissant','Posséder 3 entreprises',c=>c.biz>=3],
 ['e3','entreprises','Conglomérat','Posséder 10 entreprises',c=>c.biz>=10],['e4','entreprises','Grand employeur','Employer 20 personnes',c=>c.staff>=20],
 ['p1','patrimoine','Propriétaire','Acquérir un bien immobilier',c=>c.estates>=1],['p2','patrimoine','Foncière','Posséder 5 biens immobiliers',c=>c.estates>=5],
 ['p3','patrimoine','Collectionneur','Posséder un objet de luxe',c=>c.lux>=1],['p4','patrimoine','Cabinet de curiosités','Posséder 5 objets de luxe',c=>c.lux>=5],
 ['m1','marches','Investisseur','Détenir un actif coté',c=>c.hold>=1],['m2','marches','Diversifié','Détenir 5 actifs cotés',c=>c.hold>=5],
 ['c1','carriere','Premier salaire','Terminer un contrat client',c=>c.jobs>=1],['c2','carriere','Indépendant','Terminer 25 contrats',c=>c.jobs>=25],
 ['t1','savoir','Curieux','Débloquer 4 technologies',c=>c.tech>=4],['t2','savoir','Laboratoire de pointe','Débloquer 10 technologies',c=>c.tech>=10],
 /* dynastie : du plus courant au plus rare (le dernier de la catégorie est en platine) ; un trophée par thème accompli (modules/dynastie-themes.js) */
 ['d1','dynastie','Première dynastie','Atteindre le rang 1 de Dynastie',c=>c.prestige>=1],['d4','dynastie','Trois jalons','Valider les 3 jalons d’un rang',c=>c.marks>=3],
 ['d2','dynastie','Maison régnante','Atteindre le rang 3',c=>c.prestige>=3],
 ['dt0','dynastie','Dynastie industrielle','Accomplir le thème Industriel',c=>c.themes>>0&1],['dt1','dynastie','Dynastie financière','Accomplir le thème Financier',c=>c.themes>>1&1],
 ['dt2','dynastie','Dynastie immobilière','Accomplir le thème Immobilier',c=>c.themes>>2&1],['dt3','dynastie','Dynastie technologique','Accomplir le thème Technologique',c=>c.themes>>3&1],
 ['dt4','dynastie','Dynastie médiatique','Accomplir le thème Médiatique',c=>c.themes>>4&1],['dt5','dynastie','Dynastie mondiale','Accomplir le thème Mondial',c=>c.themes>>5&1],
 ['d3','dynastie','Empire éternel','Atteindre le rang 6',c=>c.prestige>=6],
 ['q1','defis','Relevé','Réussir un défi',c=>c.won>=1],['q2','defis','Régulier','Réussir 5 défis',c=>c.won>=5],['jv1','defis','Associés prospères','Une coentreprise qui t’a rapporté autant que ton apport',c=>c.jvProsper],['du1','defis','Duelliste','Gagner 3 duels de croissance',c=>c.duWon>=3],['bx1','defis','Business angel','Voir un ami dans lequel tu as investi multiplier son empire par 10',c=>c.bxAngel],['mp1','defis','Premier de la salle','Mener le classement d’une salle d’amis (3 joueurs ou plus)',c=>c.mpTop],['q3','defis','Imbattable','Réussir 15 défis',c=>c.won>=15],
 ['v1','evenements','Sang-froid','Trancher un événement à enjeu',c=>c.evt>=1],['v2','evenements','Homme de crise','Trancher 10 événements',c=>c.evt>=10],
 ['a1','achats','Coup d’éclat','Faire un achat de 1 M€ ou plus',c=>c.buys>=1],['a2','achats','Gros acheteur','Faire 10 achats majeurs',c=>c.buys>=10],
 ['o1','achats','Récompensé','Récupérer 5 récompenses d’objectifs',c=>c.claimed>=5],['o2','achats','Complétiste','Récupérer toutes les récompenses',c=>c.claimed>=goals.length]
].map(([id,cat,name,desc,ok])=>({id,cat,name,desc,ok}));
function ensureTrp(){
 const t=s.v4.trp&&typeof s.v4.trp==='object'?s.v4.trp:(s.v4.trp={});   /* sur place : worth() rappelle ensureV4 */
 const g=t.got&&typeof t.got==='object'?t.got:{},got={};
 TROPHEES.forEach(x=>{const d=g[x.id];if(typeof d==='number'&&isFinite(d))got[x.id]=Math.max(0,Math.min(1e9,Math.floor(d)));});
 t.got=got;t.buys=SAN.int(t.buys,0,1e9,0);t.init=t.init===true;
}
function trophyCtx(){
 const q=s.v4.qst||{},e=s.v4.evt||{},t=s.v4.trp||{},d=s.v4.dyn||{};
 return {w:worth(),biz:s.businesses.filter(Boolean).length,staff:employeeCount(),estates:s.estates.filter(Boolean).length,lux:s.lux.filter(Boolean).length,
  hold:s.hold.filter(p=>p.qty+p.stake>0).length,jobs:s.stats.jobs,tech:s.tech.filter(Boolean).length,prestige:s.prestige,marks:d.marks||0,
  won:q.won||0,evt:e.n||0,themes:d.done|0,mpTop:typeof mpIsTop==='function'&&mpIsTop(),bxAngel:typeof bxAngel==='function'&&bxAngel(),duWon:(s.v4.du&&s.v4.du.won)|0,jvProsper:typeof jvProsper==='function'&&jvProsper(),buys:t.buys||0,claimed:s.claimed.length};
}
function trophyCheck(){
 if(typeof session==='undefined'||!session||!s.v4)return;
 ensureTrp();const t=s.v4.trp,c=trophyCtx(),day=Math.floor(s.t/DAY),fresh=[];
 TROPHEES.forEach(x=>{if(t.got[x.id]===undefined&&x.ok(c)){t.got[x.id]=day;fresh.push(x);}});
 const silent=!t.init;t.init=true;
 if(silent||!fresh.length)return;
 fresh.forEach(x=>log('Trophée débloqué',x.name+' — '+x.desc,'good'));
 const x=fresh[0];
 /* statuette : depuis le cache seulement ; sinon elle est dessinée juste après, hors de step() (un rendu WebGL coûte ~0,4 s) */
 const img=typeof trophyImgCached==='function'&&typeof momentOn==='function'&&momentOn()?trophyImgCached(x):null;
 if(!img&&typeof trophyImgLater==='function'&&typeof momentOn==='function'&&momentOn())trophyImgLater(x);
 if(typeof moment==='function'&&moment({kind:'trophy',img,plat:typeof trpMat==='function'&&trpMat(x)==='platine',title:'Trophée débloqué',value:x.name,text:x.desc+(fresh.length>1?' (+'+(fresh.length-1)+' autre'+(fresh.length>2?'s':'')+')':'')}))try{celebrate(4);}catch(e){}
}
function trophyWall(){
 if(!s.v4)return '';
 ensureTrp();const t=s.v4.trp,n=TROPHEES.filter(x=>t.got[x.id]!==undefined).length;
 const cards=Object.keys(TROPHEE_CATS).map(k=>{
  const [lab,ic]=TROPHEE_CATS[k];
  return '<div class="trp-cat"><h3>'+svgIcon(NAV_ICONS[ic]||'',18)+lab+'</h3><div class="trp-grid">'
   +TROPHEES.filter(x=>x.cat===k).map(x=>{const d=t.got[x.id],on=d!==undefined;
    const mt=typeof trpMat==='function'?trpMat(x):'';
    return '<article class="trp'+(on?' on':'')+(mt?' mt-'+mt:'')+'">'+(mt?trophyIco(x):'<span class="trp-ico">'+svgIcon(NAV_ICONS[ic]||'',22)+'</span>')+'<div><strong>'+esc(x.name)+'</strong><small>'+esc(x.desc)+'</small>'
     +'<em>'+(on?'Jour '+(d+1):'Verrouillé')+'</em></div></article>';}).join('')+'</div></div>';
 }).join('');
 return '<section class="card trp-wall"><div class="row"><h2>Trophées</h2><small class="muted">'+n+' / '+TROPHEES.length+'</small></div>'
  +'<div class="qst-bar"><i style="width:'+Math.round(100*n/TROPHEES.length)+'%"></i></div>'+cards+'</section>';
}
setInterval(trophyCheck,3000);
onEnsure(ensureTrp);onDay(trophyCheck);
