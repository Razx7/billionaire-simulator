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
