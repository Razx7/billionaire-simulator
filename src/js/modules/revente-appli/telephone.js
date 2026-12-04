/* ===== Revendo : le téléphone (bouton flottant + écran par-dessus la page) =====
   Bouton #lbcFab en bas à droite (pastille = messages non lus), téléphone #lbcPhone hors de #view : onglets Annonces (acheter),
   Vendre (publier un lot à ton prix, retirer une annonce), Messages (conversations : accepter, refuser, contre-offre).
   Rafraîchi toutes les secondes : n'écrit dans le DOM que si le contenu change, jamais pendant une saisie dans le téléphone.
   La section « Achat-revente d'occasion » de la page Revente & projets devient une carte qui ouvre l'appli ; les anciennes actions
   buyResale/sellResale sont refusées hors x6Legacy. Rien d'autre que s.v4.lbc et s.v4.resaleStock n'est modifié. */
/* app : 0 écran d'accueil, sinon l'identifiant d'une appli de PHONE_APPS (1 Revendo, 2 Immo, 3 Alertes) */
const lbcView={open:false,app:0,tab:0,ad:0,k:-1};
/* applis du téléphone : {id, name, cls (icône), badge() → nombre à traiter, html() → contenu de .lbc-app (en-tête, corps .lbc-body, onglets)} */
const PHONE_APPS=[];
const phBadge=()=>PHONE_APPS.reduce((n,a)=>{try{return n+(a.badge()|0);}catch(e){return n;}},0);
const phHead=title=>'<div class="lbc-head"><button class="lbc-hm" data-action="phHome" data-i="0" data-j="0" aria-label="Écran d’accueil"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="6.5" height="6.5" rx="1.8"/><rect x="11.5" y="2" width="6.5" height="6.5" rx="1.8"/><rect x="2" y="11.5" width="6.5" height="6.5" rx="1.8"/><rect x="11.5" y="11.5" width="6.5" height="6.5" rx="1.8"/></svg></button>'
 +'<b>'+title+'</b><span class="lbc-cash">'+compact(s.cash)+'</span>'+button('×','lbcToggle',0,0,false,'lbc-x')+'</div>';
const lbcDraft={};
let lbcLast='',lbcFabLast='';
const lbcEsc=x=>typeof esc==='function'?esc(x):String(x);
function lbcStatus(a){
 const live=a.cv.filter(c=>c.st<2).length,left=a.nb-a.cv.length;
 if(a.st===1)return '<span class="lbc-tag ok">Vendu</span>';
 if(a.st===2)return '<span class="lbc-tag">Retirée</span>';
 if(live)return '<span class="lbc-tag hot">'+live+' acheteur'+(live>1?'s':'')+' en discussion</span>';
 if(left>0)return '<span class="lbc-tag">En ligne · en attente d’acheteurs</span>';
 return '<span class="lbc-tag warn">Personne ne se manifeste : baisse ton prix ?</span>';
}
function lbcDealTag(p,f){const r=p/f;return r<.65?'<span class="lbc-tag ok">Bonne affaire</span>':r<.8?'<span class="lbc-tag">Prix correct</span>':'<span class="lbc-tag warn">Cher</span>';}
function lbcScreen(){
 const L=s.v4.lbc,full=lbcStockCount()>=LBC_MAX;
 if(lbcView.tab===2&&lbcView.k>=0){
  const a=L.ads.find(x=>x.id===lbcView.ad),c=a&&a.cv.find(x=>x.k===lbcView.k);
  if(!a||!c){lbcView.k=-1;return lbcScreen();}
  const P=LBC_PS[c.ps],name=resaleCatalog[a.i][0];
  const bub=c.m.map(m=>'<div class="lbc-b lbc-w'+m[0]+'">'+lbcEsc(lbcText(m,a))+'</div>').join('');
  const id='lbcCtr-'+a.id+'-'+c.k,dv=lbcDraft[id]!=null?lbcDraft[id]:String(Math.round((c.off+a.ask)/2));
  const act=c.st===0&&a.st===0?'<div class="lbc-act">'
    +'<div class="lbc-row">'+button('Accepter '+compact(c.off),'lbcAccept',a.id,c.k,false,'primary')+button('Refuser','lbcRefuse',a.id,c.k)+'</div>'
    +'<div class="lbc-row"><input id="'+id+'" class="lbc-in" type="number" min="1" step="1" inputmode="numeric" value="'+lbcEsc(dv)+'" aria-label="Contre-offre en euros">'
    +button('Contre-offre','lbcCounter',a.id,c.k)+'</div></div>'
   :c.st===1?'<div class="lbc-wait">'+LBC_NAMES[c.nm]+' réfléchit<span class="ph-dots"><i></i><i></i><i></i></span></div>':'';
  return '<div class="lbc-top">'+button('‹','lbcBack',0,0,false,'lbc-back')+'<div><b>'+LBC_NAMES[c.nm]+'</b><small>'+P[0]+' · '+lbcEsc(name)+' · affiché '+compact(a.ask)+'</small></div></div>'
   +'<div class="lbc-chat" data-ck="r'+a.id+'-'+c.k+'">'+bub+'</div>'+act;
 }
 if(lbcView.tab===0){
  const ds=L.deals;
  return '<p class="lbc-hint">Nouvelles annonces chaque jour. La cote est le prix de revente moyen.</p>'
   +(ds.length?ds.map(d=>{const f=lbcFair(d.i),n=resaleCatalog[d.i];
    return '<div class="lbc-card"><div class="lbc-ph lbc-ph'+d.i+'"></div><div class="lbc-c"><b>'+lbcEsc(n[0])+'</b><span class="lbc-p">'+compact(d.p)+'</span>'
     +'<small>Cote ≈ '+compact(f)+' · '+(d.d===L.day?'aujourd’hui':'hier')+'</small>'+lbcDealTag(d.p,f)
     +button('Acheter','lbcBuy',d.id,0,s.cash<d.p||full,'primary')+'</div></div>';}).join('')
    :'<p class="lbc-empty">Plus d’annonces aujourd’hui. Reviens demain !</p>')
   +(full?'<p class="lbc-hint warn">Stock plein ('+LBC_MAX+' lots) : vends avant d’acheter.</p>':'');
 }
 if(lbcView.tab===1){
  const st=s.v4.resaleStock,ads=L.ads.filter(a=>a.st===0);
  return '<p class="lbc-hint">Fixe ton prix : plus il dépasse la cote, moins il y aura d’acheteurs.</p>'
   +(st.length?'<h4>À mettre en vente</h4>'+st.map((it,k)=>{const f=lbcFair(it.i),id='lbcAsk-'+k,dv=lbcDraft[id]!=null?lbcDraft[id]:String(f);
    return '<div class="lbc-card"><div class="lbc-ph lbc-ph'+it.i+'"></div><div class="lbc-c"><b>'+lbcEsc(it.name)+'</b><small>Acheté '+compact(it.buyPrice)+' · cote ≈ '+compact(f)+'</small>'
     +'<div class="lbc-row"><input id="'+id+'" class="lbc-in" type="number" min="1" step="1" inputmode="numeric" value="'+lbcEsc(dv)+'" aria-label="Prix de vente en euros">'
     +button('Publier','lbcList',k,0,false,'primary')+'</div></div></div>';}).join(''):'')
   +'<h4>Mes annonces en ligne</h4>'+(ads.length?ads.map(a=>'<div class="lbc-card"><div class="lbc-ph lbc-ph'+a.i+'"></div><div class="lbc-c"><b>'+lbcEsc(resaleCatalog[a.i][0])+'</b><span class="lbc-p">'+compact(a.ask)+'</span>'
     +'<small>Acheté '+compact(a.b)+' · cote ≈ '+compact(a.f)+'</small>'+lbcStatus(a)+button('Retirer','lbcWithdraw',a.id,0)+'</div></div>').join('')
    :'<p class="lbc-empty">Aucune annonce en ligne.'+(st.length?'':' Achète d’abord un lot dans « Annonces ».')+'</p>')
   +'<p class="lbc-hint">Ventes : '+L.sold+' · bénéfice total '+(L.gain>=0?'+':'')+compact(L.gain)+'</p>';
 }
 const list=[];L.ads.forEach(a=>a.cv.forEach(c=>list.push([a,c])));
 list.sort((x,y)=>(x[1].st===0?0:x[1].st===1?1:2)-(y[1].st===0?0:y[1].st===1?1:2)||y[1].ts-x[1].ts);
 return list.length?list.map(([a,c])=>{const last=c.m[c.m.length-1];
  return '<button class="lbc-conv'+(c.st===0&&a.st===0?' due':'')+'" data-action="lbcConv" data-i="'+a.id+'" data-j="'+c.k+'"><b>'+LBC_NAMES[c.nm]+'</b><small>'+lbcEsc(resaleCatalog[a.i][0])+'</small>'
   +'<span>'+lbcEsc(last?lbcText(last,a):'')+'</span>'+(c.st===0&&a.st===0?'<i>Offre '+compact(c.off)+'</i>':'')+'</button>';}).join('')
  :'<p class="lbc-empty">Pas encore de message. Publie une annonce dans « Vendre ».</p>';
}
/* barre d'état : vraie heure et vraie date de l'appareil (pas l'horloge du jeu), comme un vrai téléphone */
const LBC_SB_ICONS='<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".6"/><rect x="5" y="5.5" width="3" height="6.5" rx=".6"/><rect x="10" y="3" width="3" height="9" rx=".6"/><rect x="15" y="0" width="3" height="12" rx=".6"/></svg>'
 +'<svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.6"/><rect x="24" y="4" width="2" height="4" rx="1" opacity=".5"/></svg>';
function lbcClock(){
 const d=new Date();let dt='';
 try{dt=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});}catch(e){}
 return '<b>'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'</b> <small>'+dt+'</small>';
}
let lbcClkLast='';
function lbcPhoneHtml(){
 const app=lbcView.app?PHONE_APPS.find(a=>a.id===lbcView.app):null;
 if(lbcView.app&&!app)lbcView.app=0;
 return '<div class="lbc-frame"><div class="lbc-notch"></div><div class="lbc-sb"><span class="lbc-clk">'+lbcClock()+'</span><span class="lbc-ic">'+LBC_SB_ICONS+'</span></div>'
  +'<div class="lbc-app'+(app?' app-'+app.id:' lbc-homeapp')+'">'+(app?app.html():phHome())+'</div>'
  +'<button class="lbc-homebar" data-action="phHome" data-i="0" data-j="0" aria-label="Écran d’accueil"><span></span></button>'+'</div>';
}
function lbcRevendoHtml(){
 const L=s.v4.lbc,due=L.ads.reduce((n,a)=>n+(a.st===0?a.cv.filter(c=>c.st===0).length:0),0);
 const tabs=['Annonces','Vendre','Messages'].map((t,i)=>'<button class="lbc-tab'+(lbcView.tab===i?' on':'')+'" data-action="lbcTab" data-i="'+i+'">'+t+(i===2&&due?'<em>'+due+'</em>':'')+'</button>').join('');
 return phHead('Revendo')+'<div class="lbc-body">'+lbcScreen()+'</div><nav class="lbc-tabs">'+tabs+'</nav>';
}
/* écran d'accueil : grande horloge (vraie heure), applis avec pastilles, résumé de ce qui attend */
function phHome(){
 const d=new Date();let dt='';try{dt=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});}catch(e){}
 const todo=PHONE_APPS.map(a=>{let n=0;try{n=a.badge()|0;}catch(e){}return [a,n];});
 return '<div class="lbc-body ph-home">'+button('×','lbcToggle',0,0,false,'lbc-x ph-x')+'<div class="ph-widget"><b class="ph-time">'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'</b><small>'+dt+'</small></div>'
  +'<div class="ph-grid">'+todo.map(([a,n],q)=>'<button class="ph-app" style="--i:'+q+'" data-action="phOpen" data-i="'+a.id+'" data-j="0" aria-label="'+a.name+(n?' ('+n+')':'')+'"><span class="ph-ico ph-'+a.cls+'">'+(n?'<em>'+Math.min(n,99)+'</em>':'')+'</span><small>'+a.name+'</small></button>').join('')+'</div>'
  +'<div class="ph-sum">'+(todo.some(x=>x[1])?todo.filter(x=>x[1]).map(([a,n])=>'<button class="ph-line" data-action="phOpen" data-i="'+a.id+'" data-j="0"><b>'+a.name+'</b><span>'+n+' à traiter</span></button>').join(''):'<p class="lbc-empty">Rien à traiter pour l’instant.</p>')+'</div></div>';
}
function lbcPaint(){
 if(!lbcOn()||typeof session==='undefined')return;
 let fab=byId('lbcFab');
 const show=!!session&&!(typeof tiOpen!=='undefined'&&tiOpen)&&!!s&&!!s.v4&&!!s.v4.lbc;
 if(!fab){
  if(!show)return;
  fab=document.createElement('button');fab.id='lbcFab';fab.type='button';fab.setAttribute('data-action','lbcToggle');fab.setAttribute('aria-label','Ouvrir le téléphone');
  fab.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg><em></em>';
  document.body.appendChild(fab);
  const ph=document.createElement('div');ph.id='lbcPhone';ph.setAttribute('role','dialog');ph.setAttribute('aria-label','Téléphone');ph.hidden=true;
  ph.innerHTML='<div id="phMain"></div><div id="phNotif" hidden></div>';document.body.appendChild(ph);
  ph.addEventListener('input',e=>{if(e.target.id)lbcDraft[e.target.id]=e.target.value;});
 }
 const u=show?phBadge():0;
 const fk=(show?1:0)+'|'+u+'|'+lbcView.open;
 if(fk!==lbcFabLast){lbcFabLast=fk;fab.hidden=!show;fab.querySelector('em').textContent=u?String(Math.min(u,99)):'';fab.classList.toggle('has',u>0);fab.classList.toggle('on',lbcView.open);
  if(u>phFabU&&show)phRestart(fab,'bump');phFabU=u;}
 const ph=byId('lbcPhone'),main=byId('phMain');
 const open=show&&lbcView.open;
 /* ouverture : animation d'entrée ; fermeture : glissement vers le bas, puis masqué */
 if(open){if(ph.hidden||ph.classList.contains('ph-out')){clearTimeout(phOutT);ph.classList.remove('ph-out');ph.hidden=false;phRestart(ph,'ph-in');setTimeout(()=>ph.classList.remove('ph-in'),800);}}
 else if(!ph.hidden&&!ph.classList.contains('ph-out')){ph.classList.add('ph-out');phOutT=setTimeout(()=>{ph.classList.remove('ph-out');if(!(lbcView.open&&show))ph.hidden=true;},220);}
 if(!open)return;
 {const c=ph.querySelector('.lbc-clk'),v=lbcClock();if(c&&v!==lbcClkLast){lbcClkLast=v;c.innerHTML=v;}}
 if(ph.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
 const h=lbcPhoneHtml(),hk=h.replace(/<span class="lbc-clk">[\s\S]*?<\/span>/,'').replace(/<b class="ph-time">[\s\S]*?<\/small>/,'');
 if(hk!==lbcLast){lbcLast=hk;lbcClkLast=lbcClock();const sc=main.querySelector('.lbc-body');const top=phAnim?0:sc?sc.scrollTop:0;main.innerHTML=h;
  const app=main.querySelector('.lbc-app');if(app&&phAnim)app.classList.add('ph-a-'+phAnim);phAnim='';
  /* nouveaux messages d'une conversation déjà ouverte : seules les nouvelles bulles apparaissent */
  const ch=main.querySelector('.lbc-chat');
  if(ch){const k=ch.dataset.ck,bs=ch.querySelectorAll('.lbc-b'),was=phSeen.get(k);if(was!=null&&bs.length>was)for(let i=was;i<bs.length;i++)bs[i].classList.add('lbc-pop');phSeen.set(k,bs.length);}
  const nb=main.querySelector('.lbc-body');if(nb){nb.scrollTop=lbcView.k>=0||(lbcView.app===2&&typeof imoView!=='undefined'&&imoView.k>=0)?nb.scrollHeight:top;}}
}
/* ---------- animations d'ensemble (transform/opacity seulement ; coupées par prefers-reduced-motion) ----------
   phAnim : transition à jouer au prochain affichage (app : appli ouverte depuis l'accueil, home : retour à l'accueil, fwd : conversation,
   back : retour, tab : onglet). phNotify : bannière en haut du téléphone (nouveau message, vente). */
let phAnim='',phOutT=0,phFabU=0,phNotifT=0;
const phSeen=new Map();
function phRestart(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
function phNotify(title,text,app,tone){
 const n=byId('phNotif');if(!n||!lbcView.open||offlineRunning)return;
 n.innerHTML='<button class="ph-nt'+(tone==='ok'?' ok':'')+'" data-action="phOpen" data-i="'+(app|0)+'" data-j="0"><span class="ph-ico ph-'+({1:'rv',2:'im',3:'al'}[app]||'al')+'"></span><span><b>'+lbcEsc(title)+'</b><small>'+lbcEsc(text)+'</small></span></button>';
 n.hidden=false;phRestart(n,'on');clearTimeout(phNotifT);
 phNotifT=setTimeout(()=>{n.classList.remove('on');n.classList.add('off');setTimeout(()=>{n.classList.remove('off');if(!n.classList.contains('on'))n.hidden=true;},260);},3200);
}
/* lecture : ouvrir une conversation ou l'onglet Messages remet les non-lus à zéro */
function lbcRead(){if(s.v4.lbc&&lbcView.open&&lbcView.app===1&&lbcView.tab===2)s.v4.lbc.u=0;PHONE_APPS.forEach(a=>{if(a.read&&lbcView.open&&lbcView.app===a.id)try{a.read();}catch(e){}});}
const lbcVal=id=>{const el=byId(id);const v=Math.round(Number(el?el.value:lbcDraft[id]));if(!Number.isFinite(v)||v<1)throw Error('Saisis un prix valide.');return v;};
Object.assign(actions,{
 lbcToggle:()=>{lbcView.open=!lbcView.open;if(lbcView.open){lbcSync();if(lbcView.app===1&&s.v4.lbc.u&&lbcView.tab!==2){lbcView.tab=2;lbcView.k=-1;}lbcRead();}lbcLast='';lbcPaint();},
 phHome:()=>{if(lbcView.app)phAnim='home';lbcView.app=0;lbcView.k=-1;lbcLast='';lbcPaint();},
 phOpen:(i,j)=>{const a=PHONE_APPS.find(x=>x.id===(i|0));phAnim=lbcView.open&&lbcView.app!==(a?a.id:0)?'app':'';lbcView.open=true;lbcView.app=a?a.id:0;lbcView.tab=0;lbcView.k=-1;
  if(a&&a.open)a.open(j|0);else if(a&&a.id===1){lbcSync();if(s.v4.lbc.u){lbcView.tab=2;}}
  lbcRead();lbcLast='';lbcPaint();},
 lbcTab:i=>{if((i|0)!==lbcView.tab||lbcView.k>=0)phAnim='tab';lbcView.tab=clip(i|0,0,2);lbcView.k=-1;lbcRead();lbcLast='';lbcPaint();},
 lbcConv:(i,j)=>{phAnim='fwd';lbcView.app=1;lbcView.tab=2;lbcView.ad=i;lbcView.k=j;lbcRead();lbcLast='';lbcPaint();},
 lbcBack:()=>{phAnim='back';lbcView.k=-1;lbcLast='';lbcPaint();},
 lbcBuy:i=>{
  lbcSync();const L=s.v4.lbc,d=L.deals.find(x=>x.id===i);
  if(!d)throw Error('Cette annonce n’est plus disponible.');
  if(lbcStockCount()>=LBC_MAX)throw Error('Stock plein ('+LBC_MAX+' lots) : vends avant d’acheter.');
  requireCash(d.p);
  const n=resaleCatalog[d.i];s.v4.resaleStock.push({i:d.i,name:n[0],buyPrice:d.p,baseSell:n[2],boughtAt:s.t});
  L.deals=L.deals.filter(x=>x!==d);
  notice('Acheté sur Revendo : '+n[0]+' pour '+compact(d.p)+'. Mets-le en vente dans « Vendre ».','good');
  lbcLast='';
 },
 lbcList:k=>{
  lbcSync();const it=s.v4.resaleStock[k];if(!it)throw Error('Ce lot n’est plus en stock.');
  const id='lbcAsk-'+k,ask=lbcVal(id),f=lbcFair(it.i);
  if(ask>f*3)throw Error('Prix trop élevé : au plus '+compact(f*3)+'.');
  const L=s.v4.lbc,a={id:L.n++,i:it.i,b:it.buyPrice,bs:it.baseSell,f,ask,t0:s.t,nb:0,st:0,cv:[]};a.nb=lbcCount(ask,f,a.id);
  L.ads.push(a);s.v4.resaleStock.splice(k,1);Object.keys(lbcDraft).forEach(x=>{if(x.startsWith('lbcAsk-'))delete lbcDraft[x];});
  notice('Annonce publiée à '+compact(ask)+'. Les acheteurs vont te contacter.','info');lbcLast='';
 },
 lbcWithdraw:i=>{
  const L=s.v4.lbc,a=L.ads.find(x=>x.id===i&&x.st===0);if(!a)return;
  if(s.v4.resaleStock.length>=LBC_MAX)throw Error('Stock plein.');
  a.st=2;a.cv.forEach(c=>{if(c.st<2){c.st=4;lbcMsg(c,2,2,0);}});
  s.v4.resaleStock.push({i:a.i,name:resaleCatalog[a.i][0],buyPrice:a.b,baseSell:a.bs,boughtAt:a.t0});
  L.ads=L.ads.filter(x=>x!==a);lbcLast='';
 },
 lbcAccept:(i,j)=>{
  lbcSync();const a=s.v4.lbc.ads.find(x=>x.id===i&&x.st===0),c=a&&a.cv.find(x=>x.k===j&&x.st===0);
  if(!c)throw Error('Cette offre n’est plus valable.');
  lbcMsg(c,1,30,c.off);lbcSell(a,c,c.off);lbcLast='';
 },
 lbcRefuse:(i,j)=>{
  lbcSync();const a=s.v4.lbc.ads.find(x=>x.id===i&&x.st===0),c=a&&a.cv.find(x=>x.k===j&&x.st===0);if(!c)return;
  lbcMsg(c,1,31,0);c.st=2;lbcMsg(c,0,22+(c.k&1),0);lbcLast='';
 },
 lbcCounter:(i,j)=>{
  lbcSync();const a=s.v4.lbc.ads.find(x=>x.id===i&&x.st===0),c=a&&a.cv.find(x=>x.k===j&&x.st===0);
  if(!c)throw Error('Cette offre n’est plus valable.');
  const id='lbcCtr-'+i+'-'+j,v=lbcVal(id);
  if(v<=c.off)throw Error('C’est moins que son offre : accepte-la plutôt.');
  if(v>a.ask)throw Error('C’est plus que ton prix affiché ('+compact(a.ask)+').');
  lbcMsg(c,1,32,v);c.c=v;c.st=1;c.ts=s.t+Math.max(1,Math.round(LBC_PS[c.ps][4]*DAY));delete lbcDraft[id];lbcLast='';
 }
});
uiActions('lbcToggle','lbcTab','lbcConv','lbcBack','phHome','phOpen');
PHONE_APPS.push({id:1,name:'Revendo',cls:'rv',badge:()=>s.v4.lbc?s.v4.lbc.u:0,html:lbcRevendoHtml});
/* ancienne revente instantanée : remplacée par l'appli (sauf x6Legacy) */
{const b=actions.buyResale,se=actions.sellResale;
 actions.buyResale=function(){if(lbcOn())throw Error('Les lots s’achètent maintenant sur Revendo (bouton téléphone en bas à droite).');return b.apply(this,arguments);};
 actions.sellResale=function(){if(lbcOn())throw Error('Les lots se vendent maintenant sur Revendo : publie une annonce et négocie avec les acheteurs.');return se.apply(this,arguments);};}
/* page Revente & projets : la section d'achat-revente devient la carte de l'appli */
function lbcCard(){
 lbcSync();const L=s.v4.lbc,ads=L.ads.filter(a=>a.st===0).length,due=L.ads.reduce((n,a)=>n+(a.st===0?a.cv.filter(c=>c.st===0).length:0),0);
 return '<h2 class="section">Achat-revente d’occasion : appli Revendo</h2><article class="card lbc-card-page"><div class="lbc-pic" aria-hidden="true"></div><div>'
  +'<p>Achète des lots dans les annonces du jour, publie-les au prix de ton choix et <b>négocie avec les acheteurs</b> sur ton téléphone. Trop cher, personne ne vient ; trop lent à répondre, ils partent.</p>'
  +metrics([['Annonces du jour',String(L.deals.length)],['Lots en stock',String(s.v4.resaleStock.length)],['Annonces en ligne',String(ads)],['Offres à traiter',String(due)],['Bénéfice Revendo',(L.gain>=0?'+':'')+compact(L.gain)]])
  +'<div class="actions">'+button('Ouvrir Revendo','phOpen',1,0,false,'primary')+'</div></div></article>';
}
{const _p=pages.sidehustle;pages.sidehustle=function(){
 const h=_p.apply(this,arguments);if(!lbcOn())return h;
 const a=h.indexOf('<h2 class="section">Achat-revente d’occasion'),b=h.indexOf('<h2 class="section">Création de produits numériques');
 return a>=0&&b>a?h.slice(0,a)+lbcCard()+h.slice(b):h+lbcCard();
};}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{lbcPaint();}catch(e){}return r;};}
setInterval(()=>{try{if(typeof session!=='undefined'&&session&&!offlineRunning&&lbcOn()){const n0=lbcNewMsgs;lbcSync();if(lbcNewMsgs>n0&&!lbcView.open&&s.notifications!==false)notice('Revendo : nouveau message d’un acheteur.','info');if(lbcNewMsgs>n0&&lbcView.open&&!(lbcView.app===1&&lbcView.tab===2))phNotify('Revendo','Nouveau message d’un acheteur',1);lbcRead();lbcPaint();}}catch(e){}},1000);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lbcView.open){lbcView.open=false;lbcPaint();}});
