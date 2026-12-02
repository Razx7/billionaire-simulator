function refreshLive(){
 const values=liveValues();
 for(const el of $('view').querySelectorAll('[data-live]')){
  const key=el.dataset.live;
  if(key in values){
   updateCounter(el,values[key]);
   el.classList.toggle('bad',values[key]<0);
  }
 }
 const quote=$('live-quote');if(quote)updateCounter(quote,s.market[marketIndex].price,money);
 const work=$('view').querySelector('[data-work]');if(work)work.textContent=s.xp+' missions terminées';
 const live=$('job-live');if(live&&((s.job?.end??null)!==renderedJob||s.job)){renderedJob=s.job?.end??null;live.innerHTML=jobStatus();}
 if(['dashboard','stock','crypto','accounts'].includes(tab))plot();
 if(tab==='dashboard')dzLive();
}
function handleChange(target){
 if(runChange(target))return;
 if(target.id==='catalogSearch'){catalogFilter=target.value;listingPage=0;render(true);}
 else if(target.id==='listingMode'){listingMode=target.value;listingPage=0;render();}
 else if(target.id==='newSlot'){gotoSlot(SLOTS.indexOf(target.value),false);}
 else if(target.id==='mineCoin'){s.mineCoin=target.value==='auto'?'auto':Number(target.value);render();if(session)save();}
 else if(target.id==='themeSelect'){
  applyTheme(target.value);
  writeThemePreference(s.theme);
  header();
  if(session)save();
 }
 else if(target.id==='newMode'){$('sandboxCash').closest('label').hidden=target.value!=='sandbox';}
 else if(target.id==='newCountry'||target.id==='firmCountry'||target.id==='estateCountry'||target.id==='worldCountry'){selectedCountry=Number(target.value);render();}
 else if(target.id==='financeMetric'){financeMetric=Number(target.value);render();}
 else if(target.id==='speed'&&canWrite()){s.speed=Number(target.value);save();}
 else if(['motion','compactUI','notifications','sound'].includes(target.id)&&canWrite()){s[target.id]=target.checked;save();render();}
 else if(target.id==='tradeQty'||target.id==='tradeTarget')updateOrderCost();
}
function updateOrderCost(){
 const target=$('order-cost');if(!target)return;
 const qty=Number(val('tradeQty')), price=Number(val('tradeTarget'))||s.market[marketIndex].price;
 target.textContent=qty>0?'Coût d’achat estimé : '+exact(marketOrderCost(marketIndex,qty,price)):'';
}
function wireV2(){
 const chartIndex=(canvas,clientX)=>{
  const {points=[],candles}=seriesData(), count=candles?candles.length:points.length, rect=canvas.getBoundingClientRect();
  return count>1?Math.round(clip((clientX-rect.left)/rect.width,0,1)*(count-1)):null;
 };
 $('view').addEventListener('input',e=>{if(['catalogSearch','tradeQty','tradeTarget'].includes(e.target.id))handleChange(e.target);});
 $('view').addEventListener('pointermove',e=>{
  const canvas=e.target.closest('canvas');if(!canvas)return;
  chartHover=true;chartCursor=chartIndex(canvas,e.clientX);plot();
 });
 $('view').addEventListener('pointerout',e=>{if(e.target.closest('canvas')){chartHover=false;chartCursor=null;plot();}});
 $('view').addEventListener('keydown',e=>{
  if(e.target.matches('circle[data-country]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectedCountry=Number(e.target.dataset.country);render();}
  const canvas=e.target.closest('canvas');if(!canvas)return;
  const {points=[],candles}=seriesData(), count=candles?candles.length:points.length;if(count<2)return;
  if(e.key==='ArrowLeft'){e.preventDefault();chartCursor=Math.max(0,(chartCursor??count-1)-1);plot();}
  if(e.key==='ArrowRight'){e.preventDefault();chartCursor=Math.min(count-1,(chartCursor??0)+1);plot();}
 });
 $('view').addEventListener('click',e=>{const c=e.target.closest('circle[data-country]');if(c){selectedCountry=Number(c.dataset.country);render();}});
 window.addEventListener('keydown',e=>{
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  if(e.key===' '&&session){e.preventDefault();syncTime(false);dispatch('pause');}
  if(e.altKey&&e.key==='1'){e.preventDefault();navigate(tabIndex('dashboard'));}
  if(e.altKey&&e.key==='2'){e.preventDefault();navigate(tabIndex('work'));}
  if(e.altKey&&e.key.toLowerCase()==='r'){e.preventDefault();navigate(tabIndex('research'));}
 });
}
