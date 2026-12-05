const currency = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:2});
const number = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:4});
const money = n => Math.abs(n)>=1e6?compact(n):currency.format(n);
const COMPACT_UNITS=[[1e21,'Sx'],[1e18,'Qi'],[1e15,'Qa'],[1e12,'T'],[1e9,'Md'],[1e6,'M'],[1e3,'k']];
const compact = n => {
 for(let u=0;u<COMPACT_UNITS.length;u++){
  const [unit,label]=COMPACT_UNITS[u];
  if(Math.abs(n)>=unit){
   let v=Math.round(n/unit*100)/100, k=u;
   /* 999,999 M arrondi à 1 000 M → passer à l'unité du dessus (1 Md) */
   while(Math.abs(v)>=1000&&k>0){k--;v=Math.round(n/COMPACT_UNITS[k][0]*100)/100;}
   return number.format(v)+' '+COMPACT_UNITS[k][1]+' €';
  }
 }
 return money(n);
};
const percent = n => { const v=n*100; return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:Math.abs(v)<10?2:1}).format(Number.isFinite(v)?v:0)+' %'; };
const round = n => Math.abs(n)>=9e13?Math.round(n*8)/8:Math.round(n*100)/100;
const clip = (n,a,b)=>Math.max(a,Math.min(b,n));
const sum = (list,fn)=>list.reduce((total,item,i)=>total+fn(item,i),0);
const keep = (list,item,max)=>{list.push(item);if(list.length>max) list.shift();};
