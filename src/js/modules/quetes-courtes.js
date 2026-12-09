/* ===== Défis courts : « Gagne +8 % de fortune en 10 jours de jeu » =====
   Un défi à la fois (s.v4.qst : n, won, lost, cur={k,startDay,base,target,days}). Évalué chaque jour de jeu (onDay).
   Tirage du défi = hash32(graine, n) : pas de rng(). Récompense visuelle (écran « Quête accomplie » + confettis). Inactif en x6Legacy. */
const QST_KINDS=[{pct:.08,days:10},{pct:.15,days:15},{pct:.25,days:20}];
const QST_MIN=1e3;
function ensureQst(){
 const q=s.v4.qst&&typeof s.v4.qst==='object'?s.v4.qst:(s.v4.qst={});   /* sur place : worth() rappelle ensureV4 */
 q.n=SAN.int(q.n,0,1e9,0);q.won=SAN.int(q.won,0,1e9,0);q.lost=SAN.int(q.lost,0,1e9,0);
 const c=q.cur;
 q.cur=c&&typeof c==='object'?{k:SAN.int(c.k,0,QST_KINDS.length-1,0),startDay:SAN.int(c.startDay,0,1e9,0),base:SAN.num(c.base,0,1e18,0),target:SAN.num(c.target,0,1e19,0),days:SAN.int(c.days,1,1000,10)}:null;
 if(q.cur&&!(q.cur.target>q.cur.base))q.cur=null;
}
function qstText(c){return 'Gagne +'+compact(c.target-c.base)+' (+'+Math.round((c.target/c.base-1)*100)+' %) de fortune en '+c.days+' jours de jeu.';}
function qstDay(){
 if(x6Legacy)return;
 ensureQst();const q=s.v4.qst,day=Math.floor(s.t/DAY),w=worth();
 const c=q.cur;
 if(c){
  if(w>=c.target){
   q.won++;q.cur=null;
   log('Défi accompli','+'+compact(c.target-c.base)+' de fortune en '+(day-c.startDay)+' jours.','good');
   if(q.won%10===0&&typeof moment==='function')moment({kind:'fortune',level:5,title:'Défi accompli',value:'+'+compact(c.target-c.base),num:c.target-c.base,text:q.won+' défi'+(q.won>1?'s':'')+' réussi'+(q.won>1?'s':'')+' au total.'});
  }else if(day>=c.startDay+c.days){q.lost++;q.cur=null;log('Défi manqué','Le délai est écoulé : un nouveau défi arrive.','bad');}
  else return;
 }
 if(w<QST_MIN)return;
 const k=Math.floor(hash32(s.v4.ext.salt+1600,q.n,1)*QST_KINDS.length),K=QST_KINDS[k];
 q.n++;q.cur={k,startDay:day,base:round(w),target:round(w*(1+K.pct)),days:K.days};
}
function qstProgress(){
 const q=s.v4.qst,c=q&&q.cur;if(!c)return null;
 const w=worth(),day=Math.floor(s.t/DAY);
 return {p:clip((w-c.base)/(c.target-c.base),0,1),left:Math.max(0,c.startDay+c.days-day),c};
}
function questCard(){
 if(x6Legacy||!s.v4||!s.v4.qst)return '';
 const r=qstProgress();if(!r)return '';
 return '<section class="card qst"><div class="row"><h3>Défi du moment</h3><small class="muted">'+s.v4.qst.won+' réussi'+(s.v4.qst.won>1?'s':'')+'</small></div>'
  +'<p>'+qstText(r.c)+'</p><div class="qst-bar"><i id="qstBar" style="width:'+Math.round(r.p*100)+'%"></i></div>'
  +'<small class="muted" id="qstTxt">'+Math.round(r.p*100)+' % · il reste '+r.left+' j</small></section>';
}
setInterval(()=>{
 const b=byId('qstBar');if(!b||typeof session==='undefined'||!session||!s.v4)return;
 const r=qstProgress();if(!r)return;
 const w=Math.round(r.p*100)+'%';if(b.style.width!==w)b.style.width=w;
 const t=byId('qstTxt'),x=w.replace('%',' %')+' · il reste '+r.left+' j';if(t&&t.textContent!==x)t.textContent=x;
},2000);
onEnsure(ensureQst);onDay(qstDay);
