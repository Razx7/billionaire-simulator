/* Laboratoires concurrents : courbes déterministes */
const AI_RIV=['Nébula AI','Quantis','Vertex Mind','Orion Labs','Helix Systems'];
let aiRivCache={d:-1,q:[]};
function aiRivalQ(i,t){
 let q=22+i*2, steps=Math.floor(t/(DAY*140));
 for(let k=1;k<=steps;k++)q=Math.min(97,q+(1.2+3.6*aiH(500+i,k,3))*Math.pow(1-q/100,.55)*(i%2?1:1.1));
 return Math.min(97,q);
}
function aiRivals(){
 const d=Math.floor(s.t/DAY);
 if(aiRivCache.d!==d||aiRivCache.salt!==aiSalt()){aiRivCache={d,salt:aiSalt(),q:AI_RIV.map((_,i)=>aiRivalQ(i,s.t))};}
 return aiRivCache.q;
}
const aiFront=()=>Math.max(...aiRivals())+aiBoost();
function aiRivalLogo(i){return {shape:Math.floor(aiH(800+i,1,1)*6),sym:Math.floor(aiH(800+i,2,1)*12),bg:[7,8,9,11,10,14][i%6],fg:[0,1,2,6,15][i%5],ring:[1,0,2,3,4][i%5]};}
