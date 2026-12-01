/* === CATALOGUES: Achat-revente, Digital Assets & Projets Personnels === */
const resaleCatalog = [
 ['Lot de vêtements vintage (Vinted)', 45, 78, 'Vêtements chinés à trier et revendre à l’unité.'],
 ['Console rétro & jeux d’occasion', 120, 215, 'Matériel testé, nettoyé et revendu avec marge.'],
 ['Smartphone reconditionné', 280, 460, 'Achat local avec écran rayé, remise à neuf rapide.'],
 ['Vélo de route d’occasion', 390, 640, 'Révision complète des freins et pneus avant revente.'],
 ['PC Gamer assemblé d’occasion', 750, 1220, 'Composants achetés séparément puis assemblés.']
];
const digitalAssetCatalog = [
 ['Pack de templates Notion & CV', 90, 1.4, 'Produit numérique vendu en continu sans coût marginal.'],
 ['Pack d’icônes & UI Kit Figma', 260, 4.2, 'Bibliothèque graphique pour développeurs et designers.'],
 ['Scripts & extensions navigateur', 650, 11.5, 'Outils de productivité vendus sur des marketplaces.'],
 ['Assets 3D & textures PBR', 1500, 28, 'Modèles 3D prêts à l’emploi pour créateurs de jeux.'],
 ['Formation vidéo & e-book technique', 3400, 68, 'Contenu éducatif evergreen générant des ventes passives.']
];
const personalProjectCatalog = [
 ['Site web de niche (Affiliation & Pub)', 420, 7.5, 'Blog spécialisé monétisé par la publicité et l’affiliation.'],
 ['Petit jeu mobile / web HTML5', 1100, 21, 'Jeu indépendant monétisé par bannières et achats intégrés.'],
 ['Extension SaaS / Micro-outil web', 2900, 58, 'Outil en ligne par abonnement mensuel récurrent.'],
 ['Application mobile utilitaire', 7200, 155, 'Application grand public avec abonnements premium.']
];
const rentalAssetCatalog = [
 ['Distributeur automatique', 850, 1.25, 'Installe des distributeurs dans des lieux fréquentés et encaisse les ventes.'],
 ['Borne de recharge électrique', 4200, 5.8, 'Loue des points de recharge aux automobilistes et aux flottes.'],
 ['Laverie automatique', 12500, 18.5, 'Exploite une laverie en libre-service avec des revenus réguliers.'],
 ['Installation solaire', 28500, 43, 'Revends l’électricité produite grâce à des panneaux photovoltaïques.']
];

const currency = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:2});
const number = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:4});
const money = n => Math.abs(n)>=1e6?compact(n):currency.format(n);
const compact = n => {
 for(const [unit,label] of [[1e12,'T'],[1e9,'Md'],[1e6,'M'],[1e3,'k']]){
  if(Math.abs(n)>=unit) return number.format(Math.round(n/unit*100)/100)+' '+label+' €';
 }
 return money(n);
};
const percent = n => { const v=n*100; return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:Math.abs(v)<10?2:1}).format(Number.isFinite(v)?v:0)+' %'; };
const round = n => Math.abs(n)>=9e13?Math.round(n*8)/8:Math.round(n*100)/100;
const clip = (n,a,b)=>Math.max(a,Math.min(b,n));
const sum = (list,fn)=>list.reduce((total,item,i)=>total+fn(item,i),0);
const keep = (list,item,max)=>{list.push(item);if(list.length>max) list.shift();};
const initMarket = definitions => definitions.map(d=>({
 price:d.base,fund:d.base,pressure:0,history:[d.base],alert:0,candles:[],tradeVolume:0
}));
const defaultProfile=()=>({name:'',group:'Groupe Horizon',logo:'◆',country:0,mode:'normal'});
const newOffice=country=>({name:'',country,capital:0,cost:0,price:1,production:0,marketing:0,product:0,branches:0,
 inventory:0,supplier:-1,exportTo:-1,efficient:false,green:false,division:'Production',autoHR:false,loan:0});
const newProperty=country=>({country,insured:false,manager:false,ready:0,tenant:100});
const presets=['Ressources humaines','Marketing','Finance','Production','Recherche','Logistique','Direction générale'];
const modes=()=>difficulty[s.profile.mode];
const licensed=i=>jobs[i].diploma===undefined||jobs[i].diploma<0||s.diplomas[jobs[i].diploma];
const salary=i=>round(jobs[i].pay*modes().pay*(1+s.skills[1]*.08+s.prestige*.025)*(s.contract===i?.11+1:1));
const branchFee=b=>b.office.branches*.045;
const businessName=(b,i)=>b?.office?.name||companies[i].name;
const regionOfCountry=c=>regions.findIndex(([,idx])=>idx.includes(c));
const lobbyBonus=c=>s.v4?.lobby?.[c]>s.t?.06:0;
const effectiveTax=c=>{
 const idx=countries.indexOf(c);
 return clip(c.tax+(activeEvent()?.[7]??.18)-.18+(s.profile.mode==='hardcore'?.06:0)-lobbyBonus(idx),.05,.46);
};
const minePower=()=>1+s.farms*.45;
const miningDifficulty=()=>1+s.t/72000+s.rig*.025;
const mineableCoins=()=>assets.map((d,i)=>i).filter(i=>assets[i].crypto&&assets[i].ticker!=='IPOCO');
const frCount=i=>s.v4?.franchise?.[i]||0;
const franchiseCost=(b,n)=>round(20000*b.level*(1+n));
const franchiseRoyalty=(b,i,f)=>{const n=frCount(i);return n?f.revenue*.06*n*(1-clip(b.stress/100,0,.5)):0;};
const saasCap=b=>30+12*b.level;
const saasIncome=(b,i,f)=>b.saas&&b.subs?f.revenue*.25*clip(b.subs/saasCap(b),0,1):0;
const updateSubs=b=>{const cap=saasCap(b),subs=b.subs||0;b.subs=clip(subs+(cap-subs)*.004*(1+clip(b.rep,0,75)/100)-subs*.0008,0,cap);};
const coinHash=i=>.7+((i*37)%100)/100*.9;
const bestMineCoin=()=>{let best=stocks.length,score=-1;mineableCoins().forEach(i=>{if(s.market[i].alert!==0)return;const v=s.market[i].price/coinHash(i);if(v>score){score=v;best=i;}});return best;};
const mineTarget=()=>{const i=s.mineCoin;if(i==='auto')return bestMineCoin();return Number.isInteger(i)&&mineableCoins().includes(i)?i:stocks.length;};
const projectAvailable=i=>i!==customAsset||!!s.coinName;
const assetName=i=>i===customAsset?s.coinName:assets[i].name;

