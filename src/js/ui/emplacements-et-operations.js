let offlineRunning=false, skipDamagedBackup=false, renderedJob=null, lastSavedTick=0, manualBackup=false, activeCompany=0, selectedCountry=0, periodLength=30;
let newSlot='1', catalogFilter='', listingPage=0, listingMode='all', lastFullDay=-1, financeMetric=1, workCategory='all';
const slotKey=value=>SAVE_GROUP+':'+value;
const readSlot=key=>{let v=null;try{v=localStorage.getItem(key);}catch{}return v||idbCache[key]||null;};
function gotoSlot(value,confirmChange=true){
 const target=SLOTS[value];
 if(!target)return;
 if(session&&target!==slot&&confirmChange&&!confirmOp('Ouvrir l’emplacement '+target+' ? La partie actuelle sera enregistrée.'))return;
 if(session&&target!==slot&&!blocked)save();
 slot=target;newSlot=target;KEY=slotKey(slot);blocked=false;session=false;s=fresh();load();
 lastTick=Date.now();lastSavedTick=s.t;
 navigate(tabs.findIndex(t=>t[0]==='home'));
}
function importSave(data){
 const desired=data.profile.mode==='sandbox'?'sandbox':slot==='sandbox'?'1':slot;
 if(!confirmOp('Importer dans l’emplacement '+desired+' ? Une copie de secours de la partie actuelle sera conservée.'))return;
 if(desired!==slot){if(!blocked&&session)save();slot=desired;KEY=slotKey(slot);editToken=currentRaw();blocked=false;}
 if(!canWrite())return;
 s=data;ensureV4();session=true;offlineReport=null;offlineMessage='';lastTick=Date.now();lastSavedTick=s.t;
 refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;save();navigate(0);notice('Sauvegarde importée.','good');
}
const val=id=>byId(id)?.value??'';
const numericInput=(id,min,max)=>{
 const n=Number(val(id));
 if(!val(id).trim()||!Number.isFinite(n)||n<min||n>max)throw Error('Valeur attendue entre '+min+' et '+max+'.');
 return n;
};
const clean=(v,max)=>v.trim().replace(/[\u0000-\u001f]/g,'').slice(0,max);
const countryInput=id=>Math.floor(numericInput(id,0,countries.length-1));
const getBusiness=i=>s.businesses[i]??(()=>{throw Error('Entreprise indisponible.');})();
const getEstate=i=>s.estates[i]??(()=>{throw Error('Bien indisponible.');})();
const reservedUnits=i=>sum(s.orders,o=>o.i===i&&o.kind!=='limitBuy'?o.qty:0);
function activateSlot(target){
 if(target!==slot&&session&&!blocked)save();
 slot=target;KEY=slotKey(slot);editToken=currentRaw();blocked=false;
}
function startNew(){
 const mode=val('newMode');
 if(!difficulty[mode])throw Error('Choisis une difficulté.');
 const desired=mode==='sandbox'?'sandbox':newSlot==='sandbox'?'1':newSlot;
 if((readSlot(slotKey(desired))||(desired===slot&&session))&&!confirmOp('Remplacer la partie de l’emplacement '+desired+' ?'))return;
 const allowance=mode==='sandbox'?round(numericInput('sandboxCash',0,1e13)):0;
 const profile={name:clean(val('newName'),32),group:clean(val('newGroup'),45)||'Groupe Horizon',logo:val('newLogo'),
  country:countryInput('newCountry'),mode};
 if(!LOGOS.includes(profile.logo))throw Error('Logo invalide.');
 const selectedTheme=readThemePreference()||s.theme||'original';
 activateSlot(desired);s=fresh();s.theme=selectedTheme;s.profile=profile;s.cash=allowance;session=true;lastTick=Date.now();lastSavedTick=s.t;
 offlineReport=null;offlineMessage='';selectedCountry=profile.country;refreshLuxury();technologyBonuses();riskPressure();manualBackup=true;save();navigate(0);
}
const originalHire=actions.hire, originalSale=actions.sellEstate;
const closeOffice=(i,forced=false)=>{
 const b=getBusiness(i), office=b.office;
 const net=round(office.capital+businessProceeds(b,i)-office.loan);
 if(!forced&&net<0&&s.cash<-net)throw Error('La trésorerie est insuffisante pour solder le prêt professionnel.');
 if(!forced&&!confirmOp('Vendre '+businessName(b,i)+' et mettre fin aux contrats ? Impact '+compact(net)+'.'))return;
 if(net>=0)transferIn(net);
 else if(!spend(-net))s.taxDue=Math.min(LIMIT,s.taxDue-net);
 s.businesses[i]=null;
};
function order(i,kind){
 if(!projectAvailable(i)||s.orders.length>=32)throw Error('Marché indisponible ou carnet plein.');
 const quantity=numericInput('tradeQty',.000001,Math.min(1e10,assets[i].supply));
 const qty=assets[i].crypto?Math.round(quantity*1e6)/1e6:quantity;
 if(qty<=0||(!assets[i].crypto&&!Number.isInteger(qty)))throw Error('Quantité invalide.');
 const target=numericInput('tradeTarget',assets[i].base*.008,assets[i].base*500);
 if(qty*target<.1)throw Error('Ordre inférieur à 0,10 €.');
 let reserve=0;
 if(kind==='limitBuy'){
  reserve=marketOrderCost(i,qty,target);
  requireCash(reserve);
 }else if(qty>s.hold[i].qty-reservedUnits(i)+1e-10){
  throw Error('Quantité non réservée insuffisante.');
 }
 s.orders.push({i,kind,qty,target,reserve});
 notice('Ordre enregistré pour la prochaine séance.','info');
}
function setOwnership(i){
 if(i>=listedCount||s.hold[i].qty<assets[i].supply*.5)throw Error('Au moins 50 % du capital est requis.');
 const eligible=companyCatalog.findIndex((def,j)=>def[2]===assets[i].sector&&freeCompany(j)!==undefined&&(def[3]===undefined||s.tech[def[3]]));
 if(eligible===-1)throw Error('Aucun emplacement de filiale disponible.');
 if(s.businesses.some(b=>b?.office.name===assetName(i)+' Exploitation'))throw Error('Cette participation est déjà structurée.');
 const qty=Math.ceil(assets[i].supply*.5);
 if(s.hold[i].qty-reservedUnits(i)<qty)throw Error('Des titres sont réservés par un ordre.');
 const before=s.hold[i].qty+s.hold[i].stake;
 s.hold[i].qty-=qty;s.hold[i].basis*=1-qty/before;
 const index=freeCompany(eligible);
 s.businesses[index]={level:Math.min(12,Math.max(1,Math.floor(Math.log10(assets[i].supply)))),rep:22,stress:0,staff:[],automation:false,
  office:{...newOffice(s.profile.country),cost:qty*s.market[i].price,name:assetName(i)+' Exploitation'}};
 log('Contrôle majoritaire',assetName(i)+' a été convertie en filiale opérationnelle contre un bloc majoritaire de titres.','good');
}
function createEstate(i,mode){
 const target=freeEstate(i);
 if(target===undefined)throw Error('Quatre biens de cette catégorie sont déjà détenus.');
 const country=countryInput('estateCountry');
 if(mode===1){mortgage(target,country);return;}
 const cost=propertyCost(target,country);
 requireCash(mode===2?cost*.79:cost);
 s.estates[target]={level:0,factor:1,lease:false,empty:0,...newProperty(country),
  ready:mode===2?s.t+Math.round(65+Math.log2(cost)*7):0};
}
const companyDecision=[
 ['Accroître la production','production',.12,8],['Campagne marketing','marketing',.085,6],
 ['Développer un produit','product',.21,8],['Ouvrir un établissement','branches',.48,12]
];
function signedTransfer(i,direction){
 const o=getBusiness(i).office, n=round(numericInput('officeAmount',.01,LIMIT));
 if(direction===1){
  if(n+o.capital>LIMIT||n>s.cash)throw Error('Trésorerie insuffisante ou plafond atteint.');
  s.cash=round(s.cash-n);o.capital=round(o.capital+n);
 }else{
  if(n>o.capital||n+s.cash>LIMIT)throw Error('Trésorerie insuffisante ou plafond atteint.');
  o.capital=round(o.capital-n);transferIn(n);
 }
 journal('Transfert interne',direction===1?-n:n,businessName(s.businesses[i],i));
}
const periodObjectives=[
 {key:'daily',window:DAY*30,target:8,reward:38,label:'Effectuer 8 opérations de carrière, de marché ou de gestion'},
 {key:'weekly',window:DAY*210,target:35,reward:450,label:'Effectuer 35 opérations de carrière, de marché ou de gestion'}
];
function periodProgress(i){
 const goal=periodObjectives[i], period=Math.floor(s.t/goal.window);
 if(!s.periodBase[i]||s.periodBase[i][0]!==period)s.periodBase[i]=[period,progressCount()];
 return Math.max(0,progressCount()-s.periodBase[i][1]);
}
const progressCount=()=>s.stats.jobs+s.stats.trades+s.tech.filter(Boolean).length+s.businesses.filter(Boolean).length+s.estates.filter(Boolean).length;
