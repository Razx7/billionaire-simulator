/* === COPIE INDEXEDDB ===
   localStorage reste la source principale (lecture synchrone, garde multi-onglets). IndexedDB en garde une copie : elle sert de
   repli si localStorage est vidé ou saturé (une grosse partie fait ~270 Ko compressés, x2 pour la copie de secours, x4 emplacements).
   Au démarrage on charge les copies en mémoire, puis load() retient la plus récente. */
const idbCache={};let idbDB=null,idbOK=false,idbFlushing=false,lsFullWarned=false;const idbPending=new Map();
function idbOpen(){
 return new Promise(res=>{
  try{
   const rq=indexedDB.open('billionaire-simulator',1);
   rq.onupgradeneeded=()=>rq.result.createObjectStore('saves');
   rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null);rq.onblocked=()=>res(null);
  }catch{res(null);}
 });
}
async function idbInit(){
 idbDB=await idbOpen();
 if(!idbDB)return;
 idbDB.onclose=()=>{idbOK=false;};
 try{
  await new Promise((ok,ko)=>{
   const tx=idbDB.transaction('saves'),st=tx.objectStore('saves');
   for(const id of SLOTS)for(const suffix of ['',':backup']){
    const key=SAVE_GROUP+':'+id+suffix,g=st.get(key);
    g.onsuccess=()=>{if(typeof g.result==='string'&&!(key in idbCache))idbCache[key]=g.result;};
   }
   tx.oncomplete=ok;tx.onerror=tx.onabort=()=>ko(tx.error);
  });
  idbOK=true;
 }catch{idbOK=false;}
}
let idbSettled=false,userActed=false,bootT=0;
function reconcileIdb(){
 const first=!idbSettled;idbSettled=true;
 if(!first||!idbOK||userActed||!idbCache[KEY])return;
 if(s.t>bootT+3&&session)return;
 const better=newerSave(editToken,idbCache[KEY]);
 if(!better||better===editToken)return;
 session=false;s=fresh();load();
 if(session){lastTick=Date.now();lastSavedTick=s.t;navigate(tabs.findIndex(x=>x[0]==='home'));}
 else render();
}
function idbFlush(){
 idbFlushing=true;
 const batch=[...idbPending];idbPending.clear();
 try{
  const tx=idbDB.transaction('saves','readwrite'),st=tx.objectStore('saves');
  for(const [k,v] of batch)st.put(v,k);
  tx.oncomplete=()=>{idbFlushing=false;if(idbPending.size)idbFlush();};
  tx.onerror=tx.onabort=()=>{idbFlushing=false;idbOK=false;};
 }catch{idbFlushing=false;idbOK=false;}
}
function idbPut(key,val){
 idbCache[key]=val;
 if(!idbDB||!idbOK)return;
 idbPending.set(key,val);
 if(!idbFlushing)idbFlush();
}
const newerSave=(a,b)=>{
 if(!a)return b||null;
 if(!b||a===b)return a;
 const stamp=x=>{try{return Number(decodeSave(x)?.stamp)||0;}catch{return -1;}};
 return stamp(b)>stamp(a)?b:a;
};
function currentRaw(){
 if(!storageOK)return null;
 try{return localStorage.getItem(KEY);}catch{return null;}
}
function canWrite(){
 if(blocked)return false;
 if(storageOK&&currentRaw()!==editToken){
  blocked=true;notice('Cette sauvegarde a changé dans un autre onglet. Recharge la page pour continuer.','bad');return false;
 }
 return true;
}
function save(){
 if(!session||catchUp||!idbSettled||!canWrite())return false;
 s.stamp=Date.now();s.revision++;
 if(storageOK){
  try{if(s.revision%9===0||manualBackup||s.revision===1)keep(s.saveHistory,[s.revision,s.stamp],12);
   const raw=encodeSave(s);
   const old=editToken;
   let lsOK=true;
   try{localStorage.setItem(KEY,raw);}
   catch{try{localStorage.removeItem(KEY+':recovery');localStorage.setItem(KEY,raw);}catch{lsOK=false;}}
   if(lsOK)editToken=raw;
   else if(!idbOK)throw Error('quota');
   else if(!lsFullWarned){lsFullWarned=true;notice('Stockage du navigateur saturé : la partie est enregistrée dans IndexedDB.','info');}
   idbPut(KEY,raw);
   if(old&&(s.revision%9===0||manualBackup)&&!skipDamagedBackup){
    idbPut(KEY+':backup',old);
    if(lsOK){try{localStorage.setItem(KEY+':backup',old);}catch{if(!idbOK)notice('Partie enregistrée. Espace insuffisant pour la copie de secours.','info');}}
   }
   manualBackup=false;skipDamagedBackup=false;}
  catch{storageOK=false;notice('Sauvegarde automatique indisponible. Exporte ta partie dans Paramètres.','bad');}
 }
 return storageOK;
}
