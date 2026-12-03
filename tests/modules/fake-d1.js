/* Imitation locale de Cloudflare D1 (prepare/bind/first/all/run/batch) sur le SQLite intégré à Node (≥ 22.13), et d'un KV en mémoire.
   batch() s'exécute dans une transaction, comme D1. Sert aux tests du serveur des salles (worker-unit, mpempiretest, dutest, jvtest). */
const fs=require('fs'),path=require('path');
process.removeAllListeners('warning');process.on('warning',w=>{if(w.name!=='ExperimentalWarning')console.warn(w);});
const {DatabaseSync}=require('node:sqlite');
function fakeD1(){
 const db=new DatabaseSync(':memory:');
 const exec1=(sql,args)=>{const st=db.prepare(sql);if(/^\s*select/i.test(sql))return {results:st.all(...args).map(r=>({...r})),success:true,meta:{changes:0}};
  const r=st.run(...args);return {results:[],success:true,meta:{changes:Number(r.changes),last_row_id:Number(r.lastInsertRowid)}};};
 const stmt=sql=>{const o={sql,args:[],bind(...a){o.args=a;return o;},
  async first(){const r=db.prepare(sql).get(...o.args);return r?{...r}:null;},async all(){return exec1(sql,o.args);},async run(){return exec1(sql,o.args);}};return o;};
 return {raw:db,prepare:stmt,async batch(list){db.exec('BEGIN');try{const out=list.map(s=>exec1(s.sql,s.args));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}},
  async exec(sql){db.exec(sql);}};
}
function fakeKV(){const store={};return {store,get:async k=>store[k]??null,put:async(k,v)=>{store[k]=v;}};}
/* charge un fichier de Worker (export default) comme module CommonJS ; une nouvelle instance à chaque appel */
function loadWorker(file){
 const src=fs.readFileSync(file,'utf8').replace('export default','module.exports=');const mod={};new Function('module',src)(mod);return mod.exports;
}
const WORKER=path.resolve(__dirname,'..','..','server','worker.js');
module.exports={fakeD1,fakeKV,loadWorker,WORKER};
