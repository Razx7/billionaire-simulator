/* === V5.1 : RIVAUX ACTIFS · MARCHÉS PUBLICS · DÉCOUVERT & LEVIER · SALLE DES VENTES · STUDIO MÉDIA ===
   État dans s.v4.x2 (non validé par validate(), assaini par ensureX2() à chaque chargement). Comme pour s.v4.ext, les tirages
   (attaques de rivaux, annonces, lots) sont des fonctions pures de (graine, période, rang) : rng() n'est jamais appelé. */
var x2Checked;
function defaultX2(){
 return {
  rivalry:{day:-1,seq:1,events:[],won:0,lost:0},
  tenders:{bucket:-1,pool:[],taken:[],contracts:[],grants:[-99999,-99999,-99999],done:0,failed:0,earned:0},
  margin:{positions:[],realized:0,closed:0,calls:0},
  art:{bucket:-1,cap:1500,taken:[],items:[],realized:0},
  media:{cap:300,channels:[],scandals:0,crisis:null}
 };
}
function ensureX2(){
 if(!x2Checked)x2Checked=new WeakSet();
 const v=s.v4;
 if(v.x2&&x2Checked.has(v.x2))return;
 const src=v.x2&&typeof v.x2==='object'?v.x2:{};
 const num=(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def;
 const int=(x,a,b,def)=>Math.round(num(x,a,b,def));
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const arr=(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const txt=(x,n,def)=>String(x??def).replace(/[\u0000-\u001f<>&"']/g,'').slice(0,n)||def;
 const nb=companies.length-1, nr=s.rivals?s.rivals.length-1:0;
 const r=obj(src.rivalry), t=obj(src.tenders), m=obj(src.margin), a=obj(src.art), md=obj(src.media), e={};
 e.rivalry={day:int(r.day,-1,1e9,-1),seq:int(r.seq,1,1e9,1),won:int(r.won,0,1e9,0),lost:int(r.lost,0,1e9,0),
  events:arr(r.events,3).filter(o=>['war','poach','offer'].includes(o.kind)).map(o=>({id:int(o.id,0,1e9,0),kind:o.kind,rival:int(o.rival,0,nr,0),biz:int(o.biz,0,nb,0),
   sector:int(o.sector,0,7,0),born:int(o.born,0,1e10,0),until:int(o.until,0,1e10,0),amount:num(o.amount,0,1e15,0),emp:int(o.emp,0,24,0)}))};
 e.tenders={bucket:int(t.bucket,-1,1e9,-1),pool:[...new Set((Array.isArray(t.pool)?t.pool:[]).map(k=>int(k,0,7,-1)).filter(k=>k>=0))],taken:[...new Set((Array.isArray(t.taken)?t.taken:[]).map(k=>int(k,0,2,-1)).filter(k=>k>=0))],
  grants:[0,1,2].map(i=>int(Array.isArray(t.grants)?t.grants[i]:-99999,-99999,1e10,-99999)),
  done:int(t.done,0,1e9,0),failed:int(t.failed,0,1e9,0),earned:num(t.earned,0,1e18,0),
  contracts:arr(t.contracts,3).map(o=>({i:int(o.i,0,nb,0),sector:int(o.sector,0,7,0),start:int(o.start,0,1e10,0),end:int(o.end,0,1e10,0),
   reward:num(o.reward,0,1e15,0),penalty:num(o.penalty,0,1e15,0),bad:int(o.bad,0,9,0)}))};
 e.margin={realized:num(m.realized,-1e15,1e15,0),closed:int(m.closed,0,1e9,0),calls:int(m.calls,0,1e9,0),
  positions:arr(m.positions,8).filter(o=>['long','short'].includes(o.side)).map(o=>({side:o.side,i:int(o.i,0,assets.length-1,0),qty:num(o.qty,1e-4,1e13,1e-4),
   entry:num(o.entry,1e-6,1e13,1),collateral:num(o.collateral,0,1e15,0),debt:num(o.debt,0,1e15,0),fees:num(o.fees,0,1e15,0),start:int(o.start,0,1e10,0),warned:o.warned===true}))};
 e.art={bucket:int(a.bucket,-1,1e9,-1),cap:num(a.cap,100,1e15,1500),realized:num(a.realized,-1e15,1e15,0),
  taken:[...new Set((Array.isArray(a.taken)?a.taken:[]).map(k=>int(k,0,2,-1)).filter(k=>k>=0))],
  items:arr(a.items,12).map(o=>({name:txt(o.name,60,'Œuvre'),artist:txt(o.artist,40,'Artiste'),paid:num(o.paid,0,1e15,0),value0:num(o.value0,0,1e15,0),start:int(o.start,0,1e10,0)}))};
 const cr=md.crisis&&typeof md.crisis==='object'?md.crisis:null;
 e.media={cap:num(md.cap,100,1e15,300),scandals:int(md.scandals,0,1e9,0),
  crisis:cr?{until:int(cr.until,0,1e10,0),channel:int(cr.channel,0,3,0),before:num(cr.before,0,1e9,0),cost:num(cr.cost,0,1e15,0)}:null,
  channels:arr(md.channels,4).map(o=>({type:int(o.type,0,3,0),level:int(o.level,1,5,1),audience:num(o.audience,0,1e9,1),invested:num(o.invested,0,1e15,0),
   start:int(o.start,0,1e10,0),content:int(o.content,0,3,0),sponsor:int(o.sponsor,-1,2,-1),sponsorEnd:int(o.sponsorEnd,0,1e10,0),sponsorBad:int(o.sponsorBad,0,9,0)}))};
 v.x2=e;x2Checked.add(e);
}
const x2Salt=()=>s.v4.ext.salt;
const marginMetrics=p=>{
 const price=s.market[p.i].price, value=p.qty*price;
 const equity=p.side==='long'?value-p.debt-p.fees:p.collateral+p.qty*(p.entry-price)-p.fees;
 return {price,value,equity,ratio:p.collateral>0?equity/p.collateral:0,pnl:equity-p.collateral};
};
const artValue=it=>round(it.value0*(1+.00003*(s.t-it.start))*(.9+.1*macro()[1]));
const artNet=it=>round(artValue(it)*(1-.10));
const x2Worth=()=>{
 const x=s.v4.x2;
 return sum(x.media.channels,c=>c.invested)+sum(x.art.items,artNet)+sum(x.margin.positions,p=>Math.max(0,marginMetrics(p).equity));
};
onEnsure(ensureX2);onWorth(x2Worth);
