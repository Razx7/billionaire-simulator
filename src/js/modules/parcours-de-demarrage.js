/* ================= Parcours de démarrage général ================= */
const GD_KEY='billionaire-guide-v1';
let gd={hidden:false,seen:null,last:0};
try{const o=JSON.parse(localStorage.getItem(GD_KEY)||'{}');gd.hidden=!!o.hidden;gd.seen=Array.isArray(o.seen)?o.seen.filter(x=>typeof x==='string').slice(0,30):null;}catch(e){}
const gdSave=()=>{try{localStorage.setItem(GD_KEY,JSON.stringify({hidden:gd.hidden,seen:gd.seen||[]}));}catch(e){}};
const GD_STEPS=[
 ['job1','Décrocher ton premier contrat','Dans Revenus › Carrière, choisis un contrat client et lance-le : c’est ton premier revenu.',()=>s.stats.jobs>=1,'work'],
 ['job10','Terminer 10 contrats','Enchaîne les contrats pour monter en niveau et débloquer de meilleures missions.',()=>s.stats.jobs>=10,'work'],
 ['biz','Créer ta première société','Dans Entreprises › Catalogue, crée une activité : elle te rapporte des revenus passifs.',()=>s.businesses.some(Boolean),'business'],
 ['emp','Recruter un employé','Dans Entreprises › Employés, embauche quelqu’un pour faire grandir ta société.',()=>employeeCount()>=1,'staff'],
 ['stock','Acheter un premier titre','Dans Marchés › Bourse, achète une action : les cours bougent chaque seconde.',()=>s.hold.some(p=>p&&(p.qty+p.stake)>0),'stock'],
 ['save','Placer un premier montant sur un livret','Dans Banque (le domaine s’ouvre en y allant), ouvre un livret : ton argent y rapporte des intérêts sans risque.',()=>s.saving+(s.v4.livretA||0)+(s.fixedSaving?.amount||0)>0,'bank'],
 ['estate','Acquérir un bien immobilier','Dans Patrimoine › Immobilier, achète un bien : il prend de la valeur et peut être loué.',()=>s.estates.some(Boolean),'estate'],
 ['million','Atteindre 1 M € de fortune','Fais travailler ton argent : sociétés, titres, immobilier. C’est ton premier grand palier.',()=>worth()>=1e6,'owned'],
 ['friends','Jouer avec tes amis (facultatif)','Dans Amis, crée une salle et compare ta fortune en direct.',()=>!!mp.room,'friends'],
 ['ai','Fonder un laboratoire d’IA','À partir de 10 M € de fortune, nomme ton IA et construis ton premier data center.',()=>{const e=s.v4.x5;return !!(e&&e.id.founded);},'ailab']
];
const gdDone=()=>GD_STEPS.map(x=>{try{return !!x[3]();}catch(e){return false;}});
function gdCard(){
 const done=gdDone(), n=done.filter(Boolean).length, all=n===GD_STEPS.length;
 if(gd.hidden||all)return '';
 const next=done.findIndex(x=>!x), st=GD_STEPS[next];
 return '<section class="card section dz-guide"><div class="row"><h2>Parcours de démarrage · '+n+' / '+GD_STEPS.length+'</h2>'+button('Masquer','gdHide')+'</div>'+x6Bar(n,GD_STEPS.length,'good')
  +'<div class="dz-next"><small class="muted">Prochaine étape</small><h3>'+esc(st[1])+'</h3><p class="muted">'+esc(st[2])+'</p><div class="actions">'+jump('Y aller',st[4],true)+'</div></div>'
  +'<details><summary>Voir toutes les étapes</summary><ol class="ai-steps">'+GD_STEPS.map((x,i)=>'<li class="'+(done[i]?'done':i===next?'next':'')+'">'+(done[i]?'✓ ':'')+esc(x[1])+'</li>').join('')+'</ol></details></section>';
}
function gdCheck(){
 if(!session||Date.now()-gd.last<2000)return;
 gd.last=Date.now();
 const done=gdDone();
 if(gd.seen===null){gd.seen=GD_STEPS.filter((x,i)=>done[i]).map(x=>x[0]);gdSave();return;}
 let changed=false;
 GD_STEPS.forEach((x,i)=>{if(done[i]&&!gd.seen.includes(x[0])){gd.seen.push(x[0]);changed=true;notice('Parcours · étape accomplie : '+x[1],'good');log('Parcours de démarrage','Étape accomplie : '+x[1]+'.','good');}});
 if(changed){gdSave();if(tab==='dashboard'&&!dz.classic)render(true);}
}
Object.assign(actions,{
 gdHide:()=>{gd.hidden=true;gdSave();},
 gdShow:()=>{gd.hidden=false;gdSave();}
});
setInterval(gdCheck,2500);

