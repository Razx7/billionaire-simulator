/* ---------- Graphiques : outils communs ----------
   chPath/chArea/chCanvas : courbe lissée « monotone » (Fritsch-Carlson) — passe par tous les points et ne dépasse jamais (pas de fausse
   creux ni de faux sommet sur un cours). Résistante aux points confondus et aux séries plates. Aucun rng(), aucun état. */
function chSegs(p){
 const n=p.length;if(n<2)return [];
 const d=[],m=new Array(n);
 for(let i=0;i<n-1;i++){const dx=p[i+1][0]-p[i][0];d.push(dx?(p[i+1][1]-p[i][1])/dx:0);}
 m[0]=d[0];m[n-1]=d[n-2];
 for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){
  if(d[i]===0){m[i]=m[i+1]=0;continue;}
  const a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b;
  if(h>9){const t=3/Math.sqrt(h);m[i]=t*a*d[i];m[i+1]=t*b*d[i];}
 }
 const out=[];
 for(let i=0;i<n-1;i++){const dx=(p[i+1][0]-p[i][0])/3;out.push([p[i][0]+dx,p[i][1]+m[i]*dx,p[i+1][0]-dx,p[i+1][1]-m[i+1]*dx,p[i+1][0],p[i+1][1]]);}
 return out;
}
const chF=v=>(Math.round(v*10)/10);
function chPath(p){
 if(p.length<2)return '';
 return 'M'+chF(p[0][0])+' '+chF(p[0][1])+chSegs(p).map(c=>'C'+c.map(chF).join(' ')).join('');
}
function chArea(p,baseY){
 if(p.length<2)return '';
 return chPath(p)+'L'+chF(p.at(-1)[0])+' '+chF(baseY)+'L'+chF(p[0][0])+' '+chF(baseY)+'Z';
}
function chCanvas(ctx,p){
 ctx.moveTo(p[0][0],p[0][1]);
 chSegs(p).forEach(c=>ctx.bezierCurveTo(c[0],c[1],c[2],c[3],c[4],c[5]));
}
/* sous-séries sans trou : [[i,v],…] → liste de tronçons ≥ 2 points */
function chRuns(vals,X,Y){
 const runs=[];let cur=[];
 vals.forEach((v,i)=>{if(v===null||v===undefined||!Number.isFinite(v)){if(cur.length)runs.push(cur);cur=[];}else cur.push([X(i),Y(v)]);});
 if(cur.length)runs.push(cur);
 return runs.filter(r=>r.length>=2);
}
