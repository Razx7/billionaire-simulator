/* === V4.9 : RÉNOVATION-REVENTE · BREVETS & LICENCES · INVESTISSEUR PROVIDENTIEL ===
   Les trois systèmes vivent dans s.v4.ext (non validé par validate(), donc assaini par ensureExt() à chaque chargement/import).
   Les annonces et les destins des start-ups sont des fonctions pures de (graine du joueur, période, rang) : pas de tirage dans
   rng(), donc aucun effet sur le reste de la simulation. Tout est traité une fois par « jour » (extrasDay, appelée par step()). */
var extChecked;
function defaultExt(){
 return {salt:((s.seed>>>0)%999983)+17,
  reno:{bucket:-1,cap:60000,taken:[],projects:[],sold:0,profit:0},
  patents:{items:[],earned:0},
  angel:{bucket:-1,cap:500,taken:[],stakes:[],realized:0,wins:0,losses:0}};
}
function ensureExt(){
 if(!extChecked)extChecked=new WeakSet();
 const v=s.v4;
 if(v.ext&&extChecked.has(v.ext))return;
 const d=defaultExt(), src=v.ext&&typeof v.ext==='object'?v.ext:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n):[];
 const takenList=(x,max)=>[...new Set(arr(x,max).map(k=>int(k,0,max-1,-1)).filter(k=>k>=0))];
 const e={salt:int(src.salt,1,2147483647,d.salt)};
 const r=obj(src.reno);
 e.reno={bucket:int(r.bucket,-1,1e9,-1),cap:num(r.cap,1000,1e15,60000),taken:takenList(r.taken,10),
  projects:arr(r.projects,6).filter(p=>p&&typeof p==='object').map(p=>({
   type:int(p.type,0,estateCatalog.length-1,0),paid:num(p.paid,0,1e15,0),works:num(p.works,0,1e15,0),
   start:int(p.start,0,1e10,0),end:int(p.end,0,1e10,0),cond:int(p.cond,1,3,1),luck:num(p.luck,.5,1.2,1),carry:num(p.carry,0,1e15,0)})),
  sold:int(r.sold,0,1e9,0),profit:num(r.profit,-1e15,1e15,0)};
 const pt=obj(src.patents),seen=new Set();
 e.patents={earned:num(pt.earned,0,1e18,0),items:arr(pt.items,80).filter(it=>it&&typeof it==='object').map(it=>{
  const tech=int(it.tech,0,techs.length-1,-1);
  if(tech<0||seen.has(tech))return null;
  seen.add(tech);
  const tiers=new Set();
  return {tech,ready:int(it.ready,0,1e10,0),expires:int(it.expires,0,1e10,0),licences:arr(it.licences,3).filter(l=>l&&typeof l==='object').map(l=>({
   tier:int(l.tier,0,2,0),rival:int(l.rival,-1,s.rivals?s.rivals.length-1:-1,-1),end:int(l.end,0,1e10,0)})).filter(l=>!tiers.has(l.tier)&&tiers.add(l.tier))};
 }).filter(Boolean)};
 const an=obj(src.angel),kinds=['fail','zombie','acq','ipo','mega'];
 e.angel={bucket:int(an.bucket,-1,1e9,-1),cap:num(an.cap,100,1e15,500),taken:takenList(an.taken,8),
  stakes:arr(an.stakes,20).filter(k=>k&&typeof k==='object'&&kinds.includes(k.kind)).map(k=>({
   name:String(k.name??'Start-up').replace(/[\u0000-\u001f<>&"']/g,'').slice(0,40)||'Start-up',sector:int(k.sector,0,7,0),
   amount:num(k.amount,0,1e15,0),equity:int(k.equity,1,40,10),start:int(k.start,0,1e10,0),end:int(k.end,0,1e10,0),
   mult:num(k.mult,0,200,0),kind:k.kind})),
  realized:num(an.realized,-1e15,1e15,0),wins:int(an.wins,0,1e9,0),losses:int(an.losses,0,1e9,0)};
 v.ext=e;extChecked.add(e);
}
const extWorth=()=>{const x=s.v4.ext;return sum(x.reno.projects,p=>p.paid+p.works)+sum(x.angel.stakes,k=>k.amount);};
onWorth(extWorth);
