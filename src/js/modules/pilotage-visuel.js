/* ---------- Pilotage visuel : scène vectorielle du bandeau, chiffres clés, portefeuille, actualités, actions rapides ----------
   Tout est dessiné en SVG/CSS (aucune image). Injecté dans dashboardWow() par une seule ligne : +pvBlocks() et pvScene(). */
const PV_MONTH=DAY*30;
const pvH=(a,b)=>hash32(311,a,b);
function pvScene(){
 let st='',bl='',win='';
 for(let i=0;i<46;i++)st+='<circle cx="'+Math.round(pvH(1,i)*900)+'" cy="'+Math.round(pvH(2,i)*120)+'" r="'+(.5+pvH(3,i)*1.1).toFixed(1)+'" style="fill:#fff;opacity:'+(.25+pvH(4,i)*.6).toFixed(2)+'"/>';
 let x=18;
 for(let i=0;x<900;i++){
  const w=22+Math.round(pvH(5,i)*26), h=70+Math.round(pvH(6,i)*(i%7===3?150:100)), y=260-h, tone=pvH(7,i)<.5?'#071230':'#0a1a42';
  bl+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" style="fill:'+tone+'"/>';
  if(i%7===3)bl+='<rect x="'+(x+w/2-1)+'" y="'+(y-26)+'" width="2" height="26" style="fill:#2d4f93"/><circle cx="'+(x+w/2)+'" cy="'+(y-27)+'" r="2.4" style="fill:#ff5a5a"/>';
  for(let wy=y+8;wy<250;wy+=9)for(let wx=x+5;wx<x+w-4;wx+=7)if(pvH(8+wy,wx)<.34)win+='<rect x="'+wx+'" y="'+wy+'" width="3" height="4" style="fill:'+(pvH(wx,wy)<.8?'#ffd479':'#9fd4ff')+';opacity:'+(.55+pvH(wy,wx)*.4).toFixed(2)+'"/>';
  x+=w+2+Math.round(pvH(9,i)*4);
 }
 const palm=(px,s)=>'<path d="M'+px+' 214 Q'+(px+3*s)+' 190 '+(px+2*s)+' 168" style="fill:none;stroke:#0a1733;stroke-width:3"/>'
  +[-60,-25,15,50,90].map(a=>'<path d="M'+(px+2*s)+' 168 q'+(18*s*Math.cos(a*Math.PI/180)+4)+' '+(-14+Math.abs(a)/6)+' '+(30*s*Math.cos(a*Math.PI/180))+' '+(8+Math.abs(a)/5)+'" style="fill:none;stroke:#0d2a4d;stroke-width:4;stroke-linecap:round"/>').join('');
 return '<svg class="pv-scene" viewBox="0 0 900 260" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">'
  +'<defs><linearGradient id="pvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b1f"/><stop offset=".55" stop-color="#1c3f8f"/><stop offset="1" stop-color="#4f86e0"/></linearGradient>'
  +'<linearGradient id="pvPool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb6ff"/><stop offset="1" stop-color="#0b4f93"/></linearGradient>'
  +'<radialGradient id="pvMoon"><stop offset="0" stop-color="#cfe4ff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></radialGradient></defs>'
  +'<rect width="900" height="260" style="fill:url(#pvSky)"/>'+st
  +'<circle cx="640" cy="52" r="46" style="fill:url(#pvMoon)"/><circle cx="640" cy="52" r="11" style="fill:#e8f1ff"/>'
  +bl+win
  +'<rect x="0" y="236" width="900" height="24" style="fill:#050d22"/>'
  +'<g><rect x="560" y="176" width="190" height="34" rx="2" style="fill:#0a1733"/><rect x="590" y="150" width="150" height="30" rx="2" style="fill:#0d1d44"/>'
  +'<rect x="548" y="172" width="214" height="5" style="fill:#e6eefc;opacity:.9"/><rect x="580" y="146" width="170" height="5" style="fill:#e6eefc;opacity:.9"/>'
  +[0,1,2,3,4,5].map(k=>'<rect x="'+(566+k*30)+'" y="184" width="24" height="24" style="fill:#ffcf70;opacity:'+(.7+pvH(12,k)*.3).toFixed(2)+'"/>').join('')
  +[0,1,2,3,4].map(k=>'<rect x="'+(598+k*28)+'" y="156" width="22" height="20" style="fill:#ffd98a;opacity:'+(.65+pvH(13,k)*.3).toFixed(2)+'"/>').join('')
  +'<rect x="770" y="206" width="100" height="22" rx="3" style="fill:url(#pvPool)"/><rect x="776" y="210" width="40" height="2" style="fill:#fff;opacity:.35"/><rect x="800" y="216" width="50" height="2" style="fill:#fff;opacity:.25"/></g>'
  +palm(540,1)+palm(790,-1)+palm(880,1)
  +'<g class="pv-heli"><ellipse cx="0" cy="0" rx="17" ry="7" style="fill:#0b1733"/><rect x="-34" y="-3" width="22" height="3" style="fill:#0b1733"/><rect x="-24" y="-3" width="3" height="9" style="fill:#0b1733"/><rect x="-20" y="-11" width="40" height="2" style="fill:#2d4f93"/><circle cx="-34" cy="-1" r="2" style="fill:#ff5a5a"/><circle cx="8" cy="-1" r="2.2" style="fill:#ffe9a8"/></g>'
  +'</svg>';
}
function pvSpark(vals,col){
 if(vals.length<2)return '';
 let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo)hi=lo+1;
 const W=96,H=34,d=vals.map((v,i)=>(i?'L':'M')+(i/(vals.length-1)*W).toFixed(1)+' '+(H-3-(H-6)*(v-lo)/(hi-lo)).toFixed(1)).join('');
 return '<svg class="pv-spark" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="'+d+'L'+W+' '+H+'L0 '+H+'Z" style="fill:'+col+';opacity:.16"/><path d="'+d+'" style="fill:none;stroke:'+col+';stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/></svg>';
}
const PV_ICO={
 gem:'<path d="M6 4h12l4 5-10 12L2 9z"/><path d="M2 9h20M9 4l-2 5 5 12 5-12-2-5"/>',
 coins:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
 wallet:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l3-3h11v3M16 13h5"/>',
 city:'<path d="M4 21V8l6-3v16M10 21V3l10 4v14M2 21h20M13 9h3M13 13h3M13 17h3M6 11h2M6 15h2"/>'
};
const pvIco=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+PV_ICO[k]+'</svg>';
function pvKpiData(){
 const v=liveValues(), h=s.history.map(r=>r[1]), prev=h.length>30?h.at(-31):(h[0]||0), cur=h.at(-1)||v.net;
 return {v,h,ch:prev>1e3?(cur-prev)/prev:null};
}
function pvKpis(){
 const {v,h,ch}=pvKpiData();
 const K=[['gem','Fortune nette',v.net,'pvK0'],['coins','Revenus mensuels',v.revenue*PV_MONTH,'pvK1'],['wallet','Dépenses mensuelles',v.expense*PV_MONTH,'pvK2'],['city','Valorisation des entreprises',v.business,'pvK3']];
 const sub=[
  ch==null?'<small class="muted">en construction</small>':'<small class="'+(ch>=0?'good':'bad')+'">'+(ch>=0?'▲ ':'▼ ')+dzPct(ch).replace(/^[+−]\s?/,'')+' sur 30 jours</small>',
  '<small class="muted">'+compact(v.revenue)+' / s</small>',
  '<small class="muted">'+compact(v.expense)+' / s</small>',
  '<small class="muted">'+s.businesses.filter(Boolean).length+' société'+(s.businesses.filter(Boolean).length>1?'s':'')+'</small>'];
 const col=['var(--cyan)','var(--green)','#c77dff','var(--gold)'];
 return '<div class="pv-kpis">'+K.map((k,i)=>'<article class="pv-kpi" style="--c:'+col[i]+'"><span class="pv-ico">'+pvIco(k[0])+'</span><div><small class="muted">'+k[1]+'</small><b id="'+k[3]+'">'+compact(k[2])+'</b>'+sub[i]+'</div>'+(i===0?pvSpark(h.slice(-60),col[0]):'')+'</article>').join('')+'</div>';
}
const PV_SECT=[
 [32,'<path d="M3 10l2-6h14l2 6M4 10v10h16V10M9 20v-6h6v6"/>'],
 [190,'<path d="M5 21V6l7-3v18M12 9l7 3v9M3 21h18M8 9h1M8 13h1M8 17h1"/>'],
 [215,'<path d="M3 21V11l6 4v-4l6 4V6h3v15zM6 21v-3M12 21v-3M18 9V4"/>'],
 [265,'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'],
 [150,'<path d="M4 20V10M10 20V5M16 20v-8M22 20H2M13 5l4-2 3 3"/>'],
 [120,'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>'],
 [8,'<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7M6 19a1.6 1.6 0 1 0 0-.01M17 19a1.6 1.6 0 1 0 0-.01"/>'],
 [340,'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11zM12 9v5M9.5 11.5h5"/>']
];
function pvSceneArt(k){
 const r=(x,y,w,h,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(o?' style="'+o+'"':'')+'/>';
 const win=(x0,y0,cols,rows,dx,dy)=>{let o='';for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)o+=r(x0+i*dx,y0+j*dy,3,4,'fill:#ffe29a;opacity:'+(.4+pvH(k*9+i,j)*.55).toFixed(2));return o;};
 switch(k){
  case 0:return r(14,34,40,46)+r(58,26,42,54)+r(104,38,44,42)+[0,1,2,3].map(i=>r(14+i*10,28,5,8,'fill:#ff7a5a')+r(58+i*10.5,20,5,8,'fill:#ffd479')).join('')+win(20,48,3,3,11,10)+win(64,40,3,3,12,10)+win(110,52,3,2,13,10);
  case 1:return r(12,24,32,56)+r(48,8,34,72)+r(86,30,28,50)+r(118,18,30,62)+win(17,30,3,5,9,10)+win(53,14,3,6,10,10)+win(91,36,2,4,10,10)+win(123,24,3,5,9,10);
  case 2:return r(10,44,110,36)+r(18,24,10,22)+r(40,18,10,28)+r(62,28,10,18)+'<circle cx="24" cy="18" r="7" style="fill:#fff;opacity:.18"/><circle cx="46" cy="10" r="8" style="fill:#fff;opacity:.15"/>'+r(126,52,26,28)+win(20,54,8,2,12,10);
  case 3:return [0,1,2,3].map(i=>r(14+i*36,14,28,64)+[0,1,2,3,4].map(j=>r(18+i*36,20+j*11,20,6,'fill:#0a1a3c')+r(34+i*36,22+j*11,3,3,'fill:'+((i+j)%3?'#36e0a0':'#4da3ff'))).join('')).join('');
  case 4:return [0,1,2,3,4,5].map(i=>r(16+i*22,66-(10+i*8+pvH(i,k)*8),14,10+i*8+pvH(i,k)*8)).join('')+'<circle cx="30" cy="24" r="13" style="fill:#ffd479;opacity:.9"/><text x="30" y="29" text-anchor="middle" style="fill:#7a5a10;font:700 14px sans-serif">€</text>';
  case 5:return [[34,64],[84,52],[132,70]].map(([x,h])=>'<path d="M'+(x-1.5)+' 80L'+x+' '+(80-h)+'L'+(x+1.5)+' 80z" style="fill:#e9f0ff"/><g style="fill:#e9f0ff"><path d="M'+x+' '+(80-h)+'l-4 -22 4 -2z"/><path d="M'+x+' '+(80-h)+'l17 12 -2 3z"/><path d="M'+x+' '+(80-h)+'l-14 11 -3 -2z"/></g>').join('')+'<path d="M0 78Q40 66 80 76T160 72V80H0z" style="fill:#0a2a1e;opacity:.8"/>';
  case 6:return r(0,66,160,14,'fill:#0a1a3c')+r(10,69,16,2,'fill:#ffd479')+r(46,69,16,2,'fill:#ffd479')+r(82,69,16,2,'fill:#ffd479')+r(30,38,62,28,'fill:#e9f0ff;opacity:.92')+r(92,48,26,18,'fill:#c5d6ff')+'<circle cx="44" cy="68" r="6" style="fill:#0a1a3c"/><circle cx="102" cy="68" r="6" style="fill:#0a1a3c"/>';
  default:return r(30,22,100,58)+r(74,30,12,36,'fill:#fff;opacity:.9')+r(62,42,36,12,'fill:#fff;opacity:.9')+win(36,28,3,1,14,0)+win(104,28,2,1,12,0);
 }
}
function pvBiz(){
 const all=s.businesses.map((b,i)=>b?[b,i,businessValue(b,i)]:null).filter(Boolean).sort((a,c)=>c[2]-a[2]), list=all.slice(0,4);
 const head='<div class="row"><h2>Ton portefeuille d’entreprises</h2>'+jump('Voir toutes mes entreprises →','owned')+'</div>';
 if(!list.length)return '<section class="card pv-card">'+head+'<p class="muted">Aucune société pour l’instant. Achète la première dans le catalogue : elle te versera des revenus passifs.</p><div class="actions">'+jump('Voir le catalogue','business',true)+'</div></section>';
 return '<section class="card pv-card">'+head+'<div class="pv-biz-grid">'
  +list.map(([b,i,val])=>{
   const f=businessFinance(b,i), sec=companies[i][2]%8, [hue,ico]=PV_SECT[sec], profit=(f.revenue-f.payroll-f.fixed-f.tax)*PV_MONTH, hp=Math.round(clip(100-(b.stress||0),0,100));
   const ret=f.revenue>0?(f.revenue-f.payroll-f.fixed-f.tax)/f.revenue:0;
   return '<button class="pv-biz" data-action="focusFirm" data-i="'+i+'" style="--h:'+hue+'"><span class="pv-biz-art" aria-hidden="true"><svg viewBox="0 0 160 80" preserveAspectRatio="xMidYMax slice">'+pvSceneArt(sec)+'</svg><em>Niv. '+(b.level||1)+'</em></span>'
    +'<span class="pv-biz-id"><i class="pv-logo"><svg viewBox="0 0 24 24" aria-hidden="true">'+ico+'</svg></i><strong>'+esc(businessName(b,i))+'</strong></span>'
    +'<small class="muted">Profit mensuel</small><span class="pv-biz-profit"><b class="'+(profit>=0?'good':'bad')+'">'+compact(profit)+'</b><small class="'+(ret>=0?'good':'bad')+'" title="Marge : profit rapporté au chiffre d’affaires">'+(ret>=0?'▲ ':'▼ ')+fmtFr(Math.abs(ret)*100,1)+' % de marge</small></span>'
    +'<span class="pv-biz-health"><span class="pv-bar" title="État de la société (100 − stress)"><i style="width:'+hp+'%"></i></span><small>'+hp+' %</small></span></button>';
  }).join('')+'</div>'+(all.length>4?'<p class="muted pv-more">+ '+(all.length-4)+' autre'+(all.length>5?'s':'')+' société'+(all.length>5?'s':'')+' dans « Mes entreprises ».</p>':'')+'</section>';
}
function pvNews(){
 const items=s.log.slice(-4).reverse(), dots=['#4da3ff','#3ddc97','#ffcf70','#c77dff'];
 return '<section class="card pv-card"><div class="row"><h2>Actualités récentes</h2>'+jump('Voir tout','news')+'</div>'
  +(items.length?'<ul class="pv-news">'+items.map((e,i)=>'<li><span class="pv-dot" style="background:'+dots[i%4]+'"></span><div><small class="muted">Jour '+Math.floor(e[0]/DAY)+'</small><p>'+esc(e[1])+(e[2]?' <span class="muted">'+esc(e[2])+'</span>':'')+'</p></div></li>').join('')+'</ul>':'<p class="muted">Rien à signaler pour le moment.</p>')+'</section>';
}
function pvActions(){
 return '<section class="card pv-card"><h2>Actions rapides</h2><div class="pv-quick">'
  +jump('Investir en Bourse','stock',true)+jump('Créer une entreprise','business')+jump('Recruter du personnel','staff')+jump('Emprunter à la banque','bank')+jump('Lancer une recherche','research')+'</div></section>';
}
function pvBlocks(){return pvKpis()+pvBiz()+'<div class="pv-split">'+pvNews()+pvActions()+'</div>';}
function pvLive(){
 const {v}=pvKpiData(), set=(id,x)=>{const e=byId(id);if(e&&e.textContent!==x)e.textContent=x;};
 set('pvK0',compact(v.net));set('pvK1',compact(v.revenue*PV_MONTH));set('pvK2',compact(v.expense*PV_MONTH));set('pvK3',compact(v.business));
}
