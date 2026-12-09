/* ===== Tableau de bord « salle de pilotage » =====
   Le centre de commande tient sur un écran, en trois colonnes :
   - gauche : fortune (nombre vivant, gain par seconde, barre vers le palier suivant, courbe), puis sa composition ;
   - centre : la scène d'empire (emScene), puis le portefeuille d'entreprises (pvBiz) ;
   - droite : UNE carte de décision claire (décision rapide en attente, sinon prochaine étape du parcours, sinon le meilleur conseil),
     puis le fil « En direct » (pvNews) et le défi du moment (questCard).
   Tout le reste (amis, duels, co-entreprises, effets en cours, indicateurs, courbes, univers, conseils, accès rapides) suit sous le pli,
   dans « Ton empire en détail ». Aucune donnée nouvelle : seule la mise en page change ; la vue classique reste accessible.
   Rafraîchissement : tpLive (appelé par dzLive) n'écrit dans le DOM que si la valeur a changé. */
function tpSpark(){
 const hs=s.history.slice(-60).map(r=>r[1]).filter(v=>v>0);
 if(hs.length<2)return '<div class="tp-spark tp-spark-empty muted">La courbe apparaîtra avec tes premiers relevés.</div>';
 const lo=Math.min(...hs),hi=Math.max(...hs),W=260,H=54,n=hs.length-1,y=v=>hi>lo?H-4-(v-lo)/(hi-lo)*(H-8):H/2;
 const pts=hs.map((v,i)=>(i/n*W).toFixed(1)+' '+y(v).toFixed(1));
 return '<svg class="tp-spark" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path class="tp-sa" d="M'+pts.join('L')+'V'+H+'H0Z"/><path class="tp-sl" d="M'+pts.join('L')+'"/></svg>';
}
function tpParts(){
 const v=liveValues(),known=v.cash+v.business+v.property+v.market;
 return [['Liquidités',v.cash,'c0'],['Entreprises',v.business,'c1'],['Immobilier',v.property,'c2'],['Marchés',v.market,'c3'],['Autres actifs',Math.max(0,v.net+v.debt-known),'c4']];
}
function tpCompo(){
 const P=tpParts(),gross=P.reduce((a,p)=>a+Math.max(0,p[1]),0),tot=gross||1,debt=tpDebtAll();
 return '<section class="card tp-compo"><div class="row"><h2>Composition</h2><small class="muted">Patrimoine brut <b id="tpGross">'+compact(gross)+'</b></small></div>'
  +'<div class="tp-stack" aria-hidden="true">'+P.map((p,i)=>'<i class="'+p[2]+'" id="tpSeg'+i+'" style="flex-grow:'+(Math.max(0,p[1])/tot*1000).toFixed(0)+'"></i>').join('')+'</div>'
  +'<dl class="tp-kv">'+P.map((p,i)=>'<dt><i class="tp-sw '+p[2]+'"></i>'+p[0]+'</dt><dd id="tpV'+i+'">'+compact(p[1])+'</dd>').join('')
  +'<dt class="tp-debt">Dettes</dt><dd class="tp-debt'+(debt>0?' bad':'')+'" id="tpDebt">'+(debt>0?'−'+compact(debt):'Aucune')+'</dd></dl></section>';
}
function tpHero(){
 const v=liveValues(),f=operating(),ms=dzMile(v.net),eta=f.net>0&&ms.p<1?(ms.next-v.net)/f.net:0;
 return '<section class="dz-hero tp-hero"><div class="dz-aurora" aria-hidden="true"></div>'
  +'<div class="row tp-id"><span class="hero-mark">'+esc(s.profile.logo)+'</span><strong>'+esc(s.profile.group)+'</strong><span class="pill">'+level()+'</span></div>'
  +'<div class="muted dz-lbl">Fortune nette</div><div class="dz-net'+(v.net<0?' bad':'')+'" data-live="net">'+compact(v.net)+'</div>'
  +'<div class="tp-rate '+(incomeRate()>=0?'good':'bad')+'"><b data-live="income">'+compact(incomeRate())+'</b> / s<span class="muted"> · rang '+s.lastRank+' / '+(s.rivals.length+1)+'</span></div>'
  +'<div class="tp-bar" title="Progression vers le prochain palier"><i id="tpBar" style="width:'+(ms.p*100).toFixed(1)+'%"></i></div>'
  +'<div class="tp-goal"><span id="tpGoal">'+Math.round(ms.p*100)+' % vers '+esc(ms.name)+' · '+compact(ms.next)+'</span>'+(eta>0&&eta/10800<=60?'<span class="muted">≈ '+aiDays(eta)+'</span>':'')+'</div>'
  +tpSpark()+pvHeroLine()+'</section>';
}
/* carte de décision (style clair) : la plus urgente des trois sources */
/* trésorerie qui s'épuise sans contrat en cours ni société : la priorité est de reprendre un contrat */
/* dettes affichées : crédits + dette de vie (frais de vie impayés) */
function tpDebtAll(){let a=0;try{a=x6Legacy?0:Math.max(0,x6().arrears||0);}catch(e){}return totalDebt()+a;}
function tpCashAlert(){
 if(x6Legacy||!s.stats.jobs||s.businesses.some(Boolean))return '';
 let x,cost;try{x=x6();cost=x6LifeCost();}catch(e){return '';}
 if(!x||x.active.length||!(x.arrears>0||s.cash<cost*5))return '';
 return '<section class="card tp-next tp-cash"><small>Priorité</small><h3>'+(x.arrears>0?'Rembourse ta dette de vie':'Ta trésorerie s’épuise')+'</h3><p>Aucun contrat en cours : tes frais de vie ('+compact(cost)+' par jour) tombent chaque jour'+(x.arrears>0?' et ta dette ('+compact(x.arrears)+') coûte des intérêts':'')+'. Accepte un nouveau contrat dans Revenus › Carrière.</p><div class="actions">'+jump('Voir les contrats','work',true)+'</div></section>';
}
/* trésorerie qui dort (≥ 10 M€ de fortune, liquidités ≥ 30 % et ≥ 5 M€) : propose des achats de grande taille */
function tpIdleCash(){
 if(x6Legacy)return '';
 const net=worth(),c=s.cash;if(net<1e7||c<5e6||c<.3*net)return '';
 let best=-1;try{properties.forEach((p,i)=>{if(i<estateCatalog.length&&estatePrice(i)<=c*.6&&(best<0||estatePrice(i)>estatePrice(best)))best=i;});}catch(e){best=-1;}
 const est=best>=0?' Par exemple : '+esc(properties[best][0])+' pour '+compact(estatePrice(best))+'.':'';
 return '<section class="card tp-next tp-idle"><small>Ton argent dort</small><h3>'+compact(c)+' de liquidités inutilisées</h3><p>Elles ne rapportent rien. Investis-les dans un bien qui verse des loyers, le rachat d’un groupe établi, une centrale qui réduit tes frais ou de nouvelles sociétés.'+est+'</p><div class="actions">'+jump('Immobilier','estate',true)+(typeof rvCan==='function'&&rvCan()?button('Réinvestir','reinvest',0,0,false):'')+(typeof acqPage==='function'?jump('Grands rachats','acq'):'')+jump('Énergie','energy')+jump('Sociétés','business')+'</div></section>';
}
function tpDecision(){
 const q=qdCard();if(q)return {html:q,from:'qd'};
 const w=tpCashAlert();if(w)return {html:w,from:'cash'};
 const g=gdCard();if(g)return {html:g,from:'gd'};
 const z=tpIdleCash();if(z)return {html:z,from:'idle'};
 const a=dzAdvice()[0];
 if(a)return {html:'<section class="card tp-next"><small>Prochaine étape</small><h3>'+esc(a[1])+'</h3><p>'+esc(a[2])+'</p><div class="actions">'+jump(a[3],a[4],true)+'</div></section>',from:'adv'};
 return {html:'<section class="card tp-next"><small>Prochaine étape</small><h3>Tout est sous contrôle</h3><p>Ton empire tourne seul. Profites-en pour viser le palier suivant.</p></section>',from:'none'};
}
/* « Ton empire » (colonne du milieu, à la place de l'ancienne scène 3D) : ce que tu possèdes et ce que ça rapporte par jour de jeu */
function tpEmpCounts(){
 const B=s.businesses.filter(Boolean),E=s.estates.filter(Boolean);
 const c=new Set(B.map(b=>b.office&&b.office.country).concat(E.map(e=>e.country)).filter(Number.isInteger));
 return {biz:B.length,est:E.length,lux:(s.lux||[]).filter(Boolean).length,ctry:c.size};
}
function tpEmpire(){
 const n=tpEmpCounts(),day=operating().net*DAY;
 const k=(id,ico,v,l,go)=>'<div class="tp-emp-k"><span class="tp-emp-i" aria-hidden="true">'+((typeof tabIco==='function'&&tabIco(ico==='◎'?'world':go,20))||ico)+'</span><b id="'+id+'">'+v+'</b><small>'+l+'</small></div>';
 return '<section class="card tp-emp"><div class="row"><h2>Ton empire</h2>'+jump('Vue Empire →','empire')+'</div>'
  +'<div class="tp-emp-grid">'+k('tpN0','▦',n.biz,n.biz>1?'sociétés':'société','owned')+k('tpN1','⌂',n.est,n.est>1?'biens':'bien','estate')
  +k('tpN2','◆',n.lux,'luxe','luxury')+k('tpN3','◎',n.ctry,'pays','owned')+'</div>'
  +'<div class="tp-emp-day"><span class="muted">Résultat net par jour de jeu</span><b id="tpDay" class="'+(day<0?'bad':'good')+'">'+(day>0?'+':'')+compact(day)+'</b></div></section>';
}
/* largeur de la courbe : colonne du milieu (3 colonnes au-delà de 1080 px de contenu), sinon toute la largeur */
const tpChartW=()=>{const w=(byId('view')&&byId('view').clientWidth)||900;return w>1080?w*.34-40:w-60;};
function tpPage(){
 ensureV4();
 const d=tpDecision(),adv=dzAdvice().slice(d.from==='adv'?1:0),cats=dzCats();
 const more=(d.from==='gd'?'':gdCard())+mpRankCard()+(typeof duelCard==='function'?duelCard():'')+(typeof jvCard==='function'?jvCard():'')+qdFxCard()+evtFxCard()+dynThemeHint();
 return '<div class="dz tp">'
  +'<div class="tp-grid">'
  +'<div class="tp-col tp-left">'+tpHero()+tpCompo()+'</div>'
  +'<div class="tp-col tp-center">'+tpEmpire()+pvChart(tpChartW())+'<div class="pv-split2 tp-biz">'+pvBiz()+'</div></div>'
  +'<div class="tp-col tp-right"><div class="tp-dec">'+d.html+'</div>'+pvNews()+questCard()+'</div>'
  +'</div>'
  +'<div class="dz-ticker" id="dzTicker" aria-label="Marchés et actualité">'+dzTicker()+'</div>'
  +'<h2 class="section tp-h">Ton empire en détail</h2>'
  +(more?'<div class="tp-more">'+more+'</div>':'')
  +pvKpis()+pvActions()
  +fiscalCards()
  +'<div class="dz-split"><section class="card dz-card"><div class="row"><h2>Ton univers</h2><small class="muted">Patrimoine brut '+compact(liveValues().gross)+'</small></div><div class="dz-gal">'+dzGalaxy(cats)+'<div id="dzDetail" class="dz-detail" aria-live="polite">'+dzDetail(cats,dz.sel)+'</div></div></section></div>'
  +(adv.length?'<h2 class="section">Ce que tu peux faire aussi</h2><div class="dz-adv">'+adv.map(a=>'<article class="card dz-a p'+a[0]+'"><h3>'+esc(a[1])+'</h3><p class="muted">'+esc(a[2])+'</p><div class="actions">'+jump(a[3],a[4],a[0]<=1)+'</div></article>').join('')+'</div>':'')
  +'<h2 class="section">Accès rapide</h2>'+dzTiles()
  +'<div class="actions section">'+button('Vue classique du tableau de bord','dzClassic')+(gd.hidden&&!gdDone().every(Boolean)?button('Réafficher le parcours de démarrage','gdShow'):'')+'</div></div>';
}
pages.dashboard=function(){
 if(dz.classic)return dashboardV2()+'<div class="actions section">'+button('Revenir au centre de commande','dzClassic')+'</div>';
 return tpPage();
};
function tpLive(){
 if(tab!=='dashboard'||dz.classic||!byId('tpBar'))return;
 const set=(id,x)=>{const e=byId(id);if(e&&e.textContent!==x)e.textContent=x;};
 const v=liveValues(),ms=dzMile(v.net),w=(ms.p*100).toFixed(1)+'%',b=byId('tpBar');
 if(b.style.width!==w)b.style.width=w;
 set('tpGoal',Math.round(ms.p*100)+' % vers '+ms.name+' · '+compact(ms.next));
 const P=tpParts(),gross=P.reduce((a,p)=>a+Math.max(0,p[1]),0),tot=gross||1;
 P.forEach((p,i)=>{set('tpV'+i,compact(p[1]));const e=byId('tpSeg'+i),g=(Math.max(0,p[1])/tot*1000).toFixed(0);if(e&&e.style.flexGrow!==g)e.style.flexGrow=g;});
 set('tpGross',compact(gross));
 const n=tpEmpCounts();['biz','est','lux','ctry'].forEach((x,i)=>set('tpN'+i,String(n[x])));
 const day=operating().net*DAY,d=byId('tpDay');if(d){set('tpDay',(day>0?'+':'')+compact(day));const c=day<0?'bad':'good';if(d.className!==c)d.className=c;}
}
{const _dzLive=dzLive;dzLive=function(){_dzLive();tpLive();};}
