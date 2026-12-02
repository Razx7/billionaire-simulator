/* === FACTORIO-LITE VISUAL SUPPLY CHAIN === */

Object.assign(actions,{
 country:i=>{selectedCountry=i;render();},
});
function seriesData(){
 if(tab==='stock'||tab==='crypto'){
  const m=s.market[marketIndex], candles=m.candles.slice(-periodLength);
  if(s.candle&&candles.length)return {candles,format:money};
  return {points:m.history.slice(-periodLength).map((value,i)=>[i,value]),format:money};
 }
 const source=tab==='accounts'?s.samples:s.history;
 return {points:source.slice(-periodLength).map(row=>[row[0],row[financeMetric]??row[1]]),format:tab==='accounts'&&financeMetric===5?number.format:compact};
}
plot=function(){
 const canvas=$('view').querySelector('canvas');
 if(!canvas)return;
 const {points=[],candles,format}=seriesData();
 const dpr=Math.max(1,window.devicePixelRatio||1), width=Math.max(180,canvas.clientWidth), height=250;
 canvas.width=width*dpr;canvas.height=height*dpr;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
 const count=candles?candles.length:points.length;
 if(count<2)return;
 const low0=candles?Math.min(...candles.map(c=>c[2])):Math.min(...points.map(p=>p[1]));
 const high0=candles?Math.max(...candles.map(c=>c[1])):Math.max(...points.map(p=>p[1]));
 const sp0=high0-low0||Math.abs(high0)*.02||1, low=low0-sp0*.07, high=high0+sp0*.07, span=high-low;
 const volH=candles?30:0, left=10, right=width-58, top=14, bottom=height-22-volH;
 const x=i=>left+i/(count-1)*(right-left), y=v=>bottom-(v-low)/span*(bottom-top);
 const style=getComputedStyle(document.body);
 const css=(k,d)=>style.getPropertyValue(k).trim()||d;
 const lineCol=css('--line','#283c35'), accent=css('--gold','#4da3ff'), greenCol=css('--green','#6ee5ae'), redCol=css('--red','#ff9c9c'), mutedCol=css('--muted','#9eb2a9');
 const tag=(txt,py,col,fg)=>{ /* étiquette de prix sur l'axe de droite */
  ctx.font='600 11px system-ui';const w=Math.max(44,ctx.measureText(txt).width+12), tx=width-w-2, ty=clip(py-9,2,height-22-volH-2);
  ctx.fillStyle=col;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(tx,ty,w,18,6);else ctx.rect(tx,ty,w,18);ctx.fill();
  ctx.fillStyle=fg||'#04101f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,tx+w/2,ty+9.5);ctx.textAlign='left';ctx.textBaseline='alphabetic';
 };
 /* grille en pointillés + repères de prix à droite */
 ctx.save();ctx.strokeStyle=lineCol;ctx.globalAlpha=.75;ctx.lineWidth=1;ctx.setLineDash([2,6]);
 for(let g=0;g<4;g++){const py=top+g*(bottom-top)/3;ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(right+4,py);ctx.stroke();}
 ctx.restore();
 ctx.fillStyle=mutedCol;ctx.font='11px system-ui';ctx.textBaseline='middle';
 for(let g=0;g<4;g++){const py=top+g*(bottom-top)/3;ctx.fillText(format(high-g*span/3),right+10,py);}
 ctx.textBaseline='alphabetic';
 let lastVal, lastCol;
 if(candles){
  const step=(right-left)/count, w=Math.max(3,step*.62), vmax=Math.max(1,...candles.map(c=>c[4]||0)), vBase=height-20, vTop=bottom+12;
  candles.forEach(([o,hi,lo,c,v],i)=>{
   const px=x(i), up=c>=o, col=up?greenCol:redCol;
   ctx.globalAlpha=.26;ctx.fillStyle=col;const vh=Math.max(1,(v||0)/vmax*(vBase-vTop));ctx.fillRect(px-w/2,vBase-vh,w,vh);ctx.globalAlpha=1;
   ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(px,y(lo));ctx.lineTo(px,y(hi));ctx.stroke();
   ctx.fillStyle=col;const by=y(Math.max(o,c)), bh=Math.max(2,Math.abs(y(o)-y(c)));
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(px-w/2,by,w,bh,Math.min(2.5,w/2));else ctx.rect(px-w/2,by,w,bh);ctx.fill();
  });
  lastVal=candles.at(-1)[3];lastCol=candles.at(-1)[3]>=candles.at(-1)[0]?greenCol:redCol;
 }else{
  const up=points.at(-1)[1]>=points[0][1], col=up?greenCol:redCol, pts=points.map((p,i)=>[x(i),y(p[1])]);
  const grad=ctx.createLinearGradient(0,top,0,bottom);grad.addColorStop(0,col+'55');grad.addColorStop(1,col+'00');
  if(/^#[0-9a-f]{6}$/i.test(col)){ctx.beginPath();chCanvas(ctx,pts);ctx.lineTo(pts.at(-1)[0],bottom);ctx.lineTo(pts[0][0],bottom);ctx.closePath();ctx.fillStyle=grad;ctx.fill();}
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2.6;ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;
  ctx.beginPath();chCanvas(ctx,pts);ctx.stroke();ctx.restore();
  /* sommet et creux de la période */
  const vals=points.map(p=>p[1]), imax=vals.indexOf(Math.max(...vals)), imin=vals.indexOf(Math.min(...vals));
  ctx.font='10.5px system-ui';ctx.fillStyle=mutedCol;ctx.textAlign='center';
  [[imax,-9,'top'],[imin,15,'bottom']].forEach(([i,dy])=>{const px=x(i),py=y(vals[i]);ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,2.8,0,Math.PI*2);ctx.fill();ctx.fillStyle=mutedCol;ctx.fillText(format(vals[i]),clip(px,40,right-30),clip(py+dy,11,bottom+8));});
  ctx.textAlign='left';
  lastVal=points.at(-1)[1];lastCol=col;
 }
 /* dernier cours : point lumineux + étiquette */
 {const px=x(count-1),py=y(lastVal);
  ctx.fillStyle=lastCol+'44';ctx.beginPath();ctx.arc(px,py,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=lastCol;ctx.beginPath();ctx.arc(px,py,3.8,0,Math.PI*2);ctx.fill();
  tag(format(lastVal),py,lastCol);}
 const hint=$('view').querySelector('.hint');
 if(chartCursor===null){hint.hidden=true;return;}
 const index=clip(chartCursor,0,count-1), px=x(index), val=candles?candles[index][3]:points[index][1], py=y(val);
 ctx.save();ctx.strokeStyle=accent;ctx.globalAlpha=.8;ctx.lineWidth=1;ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.moveTo(px,top);ctx.lineTo(px,bottom+volH);ctx.stroke();ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(right+4,py);ctx.stroke();ctx.restore();
 ctx.fillStyle=accent+'44';ctx.beginPath();ctx.arc(px,py,9,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=accent;ctx.beginPath();ctx.arc(px,py,4.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();
 tag(format(val),py,accent,'#04101f');
 hint.hidden=false;hint.textContent=candles?'O '+format(candles[index][0])+' · H '+format(candles[index][1])+' · B '+format(candles[index][2])+' · C '+format(val)+' · V '+number.format(candles[index][4]):format(val);
 hint.style.left=Math.max(6,Math.min(px+14,width-hint.offsetWidth-70))+'px';
};
