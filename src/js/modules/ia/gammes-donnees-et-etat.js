/* ================= IA v6.5 : gammes, open source, clients pro, finance, vedettes, rivaux actifs, puces maison, sécurité, percées ================= */
const AI_LINES=[['Texte',1,1,0,'assistants, rédaction, service client'],['Image',.45,.9,-4,'création visuelle et vidéo'],['Code',.55,1.1,-2,'développement logiciel'],['Santé',.35,1.35,-6,'diagnostic et recherche médicale'],['Finance',.3,1.5,-5,'analyse, risque, conformité']]; /* nom, poids du marché, prix ×, écart de niveau du marché (points), description */
const AI_LINE_DQ=[[1,1,1,1,1],[1.1,.9,.95,1,1],[1,1,1,1.4,1],[.6,1.1,1.25,1,1],[.7,1.25,1,1,1.05]]; /* multiplicateur de qualité des données par source : web, licence, annotation, synthétique, groupe */
const AI_LINE_SYN=[.4,.4,.6,.35,.3];
const AI_LINE_LAW=[1,1.3,1,3,1.5]; /* sensibilité aux procès sur les données web */
const AI_LINE_RISK=[1,1,1,1.4,1.4]; /* sensibilité aux incidents d’usage détourné */
const AI_CLIENTS=[['Banque Meridian',0],['Groupe Aveline',0],['Ministère du Numérique',1],['Hôpitaux Unis du Nord',1],['Logistik Europe',0],['Agence de Défense Civile',1],['Studio Lumière',0],['Fonds Atlas',0],['Réseau Sud-Cités',1],['Kraftwerk Industries',0]];
const AI_FIRST=['Léa','Amir','Chen','Sofia','Ivan','Nadia','Kenji','Clara','Omar','Elena','Tariq','Mei'], AI_LAST=['Martin','Okafor','Tanaka','Silva','Novak','Haddad','Larsen','Rossi','Kim','Dubois','Ivanova','Chaudhry'];
const AI_SPEC=['Texte','Image','Code','Santé','Finance','Sécurité'];
const AI_PARTNERS=[['Fonderie Asie-Pacifique',.62,1,.22,1.5],['Fonderie Europe',.72,1.1,.1,1],['Fonderie alliée (premium)',.85,1.25,.04,.8]]; /* nom, prix des puces maison (part du prix du marché), durée ×, risque de pénurie par trimestre, capacité × */
const AI_CHIPDEV={2:[14e6,540],3:[45e6,640],4:[140e6,760]}; /* génération : coût total, jours */
const AI_BUDGET=[['Économe',.7,.85],['Normal',1,1],['Intensif',1.5,1.35]]; /* nom, vitesse, coût */
const AI_RED=[.08,.18,.35];
let aiSel={line:0}, aiChipSel={gen:2,partner:1,budget:1};

/* ---------- Données de l’état (tout est assaini ici) ---------- */
function aiSanX(src){
 const num=(v,a,b,d)=>typeof v==='number'&&Number.isFinite(v)?clip(v,a,b):d, int=(v,a,b,d)=>Math.round(num(v,a,b,d));
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}, arr=(v,n)=>Array.isArray(v)?v.slice(0,n).filter(o=>o&&typeof o==='object'):[];
 const z=obj(src), big=1e15, x={};
 const pr=obj(z.pricing);x.pricing={mode:int(pr.mode,0,1,0),mul:Math.round(num(pr.mul,.6,1.6,1)*10)/10};
 const w=obj(z.war);x.war={until:num(w.until,0,1e12,0),mul:num(w.mul,.5,1,1)};
 const rb=obj(z.rivBoost);x.rivBoost={until:num(rb.until,0,1e12,0),add:num(rb.add,0,6,0)};
 x.rivB=int(z.rivB,-1,1e9,-1);x.offB=int(z.offB,-1,1e9,-1);x.candB=int(z.candB,-1,1e9,-1);x.buyB=int(z.buyB,-1,1e9,-1);x.lobB=int(z.lobB,-1,1e9,-1);
 x.news=arr(z.news,8).filter(o=>Array.isArray(o)).map(o=>[num(o[0],0,1e12,0),aiClean(o[1],180)]).filter(o=>o[1]);
 const offer=o=>({id:int(o.id,0,1e9,0),line:int(o.line,0,4,0),client:int(o.client,0,AI_CLIENTS.length-1,0),qmin:num(o.qmin,0,100,40),uc:num(o.uc,1,1e12,20),prem:num(o.prem,1,3,1.4),dur:int(o.dur,30,1440,360),excl:o.excl?1:0,exp:num(o.exp,0,1e12,0)});
 x.offers=arr(z.offers,4).map(offer);
 x.contracts=arr(z.contracts,4).map(o=>({...offer(o),price:num(o.price,0,1e12,1),until:num(o.until,0,1e12,0),fail:int(o.fail,0,1000,0),rev:num(o.rev,0,big,0)}));
 x.cseq=int(z.cseq,1,1e9,1);
 const f=obj(z.fund), bo=obj(f.buyout);
 x.fund={stake:int(f.stake,0,60,0),ipo:f.ipo?1:0,px:num(f.px,.2,8,1),rounds:int(f.rounds,0,1e6,0),lastRound:num(f.lastRound,-1e9,1e12,-1e9),buyout:{amt:num(bo.amt,0,big,0),until:num(bo.until,0,1e12,0),from:int(bo.from,0,4,0),cool:num(bo.cool,0,1e12,0)}};
 x.stars=arr(z.stars,6).map(o=>{const of=obj(o.offer);return {id:int(o.id,0,1e9,0),name:aiClean(o.name,30)||'Chercheur',spec:int(o.spec,0,5,0),skill:int(o.skill,1,5,2),sal:num(o.sal,.8,3,1),loy:num(o.loy,0,100,50),since:num(o.since,0,1e12,0),offer:o.offer&&typeof o.offer==='object'?{rival:int(of.rival,0,4,0),until:num(of.until,0,1e12,0)}:null};});
 x.cand=arr(z.cand,4).map(o=>({id:int(o.id,0,1e9,0),name:aiClean(o.name,30)||'Candidat',spec:int(o.spec,0,5,0),skill:int(o.skill,1,5,2)}));
 x.sseq=int(z.sseq,1,1e9,1);
 const c=obj(z.chip);x.chip={phase:int(c.phase,0,2,0),gen:int(c.gen,2,4,2),partner:int(c.partner,0,2,1),budget:int(c.budget,0,2,1),prog:num(c.prog,0,1,0),spent:num(c.spent,0,big,0),days:num(c.days,1,1e5,540),burn:num(c.burn,0,big,0),cp:int(c.cp,0,3,0),stall:int(c.stall,0,1e6,0)};
 const l=obj(z.lobby);x.lobby={lvl:int(l.lvl,0,2,0),until:num(l.until,0,1e12,0)};
 x.scandalUntil=num(z.scandalUntil,0,1e12,0);
 const b=obj(z.bt), ld=b.lead&&typeof b.lead==='object'?b.lead:null;
 x.bt={b:int(b.b,-1,1e9,-1),eff:num(b.eff,0,1e12,0),perm:int(b.perm,0,3,0),lead:ld?{cost:num(ld.cost,0,big,1e6),eta:num(ld.eta,0,1e12,0),until:num(ld.until,0,1e12,0),funded:ld.funded?1:0}:null};
 const r=z.ransom&&typeof z.ransom==='object'?z.ransom:null;
 x.ransom=r?{dc:int(r.dc,1,1e9,1),amt:num(r.amt,0,big,0),until:num(r.until,0,1e12,0)}:null;
 x.costEma=num(z.costEma,0,big,0);
 const st=obj(z.stats);x.stats={};for(const k of ['contracts','incidents','stars','rounds','breakthroughs','ransoms','lost'])x.stats[k]=int(st[k],0,1e9,0);
 return x;
}
