function aiBuyData(k,qty){
 const e=aiLab();
 if(!e.id.founded)throw Error('Fonde d’abord ton laboratoire.');
 if(!(k>=0&&k<4))throw Error('Type de données inconnu.');
 qty=clip(Math.floor(qty),1,1e9);
 const cost=round(AI_DATA[k][1]*Math.pow(1.06,aiYears())*qty);
 requireCash(cost);e.data.vol[k]+=qty;e.data.spent=round(e.data.spent+cost);
}
function aiStarterCost(){
 const e=aiLab(), uc=Math.min(100,aiCloudCap()), cp=.7*aiPrice()*(1+.5*uc/aiCloudCap()), need=aiDuNeed(AI_CLASSES[0][1]);
 return round(60*(uc*cp+2*aiSalary('res'))+2*aiSalary('res')*360*.3+need*AI_DATA[1][1]*Math.pow(1.06,aiYears()));
}
function aiBuildCost(b){const w=countries[b.country].wage;return round(AI_TIERS[b.tier][2]*AI_COOL[b.cool][2]*Math.pow(w,.8));}

/* ---------- Pages ---------- */
const aiN=n=>compact(n).replace(/\s*€/,'').replace(/,00$/,'');
const aiDays=t=>{const d=Math.max(0,Math.ceil(t/DAY));return d>=360?(d/360).toFixed(1).replace('.',',')+' an'+(d>=720?'s':''):d+' j';};
const aiDraftSelects=(l,pre)=>{
 const sw=(id,label,cur)=>'<label>'+label+'<select id="'+id+'">'+AI_COLORS.map((c,i)=>'<option value="'+i+'"'+(i===cur?' selected':'')+'>'+['Or','Menthe','Ciel','Corail','Lilas','Orange','Crème','Nuit','Noir','Forêt','Rubis','Cobalt','Rose','Turquoise','Gris','Soleil'][i]+'</option>').join('')+'</select></label>';
 return '<div class="form-row">'+select('Forme','aiShape',AI_SHAPES.map((x,i)=>[i,x]),l.shape)+select('Symbole','aiSym',AI_SYMBOLS.map((x,i)=>[i,x]),l.sym)+sw('aiBg','Fond',l.bg)+sw('aiFg','Symbole (couleur)',l.fg)+sw('aiRing','Contour',l.ring)+'</div>';
};
function aiIdentityCard(){
 const e=aiLab(), l=aiIdent(), name=e.id.founded?e.id.name:(aiDraft.name||'Mon IA');
 return '<section class="card section"><h2>Identité'+(e.id.founded?'':' · à créer')+'</h2><div class="ai-ident">'+aiLogoSVG(l,name,112)
  +'<div>'+(e.id.founded?'<h3>'+esc(e.id.name)+'</h3>':entry('Nom de ton IA','aiName',aiDraft.name,'text','maxlength="24" placeholder="Ex. Prométhée Labs"'))
  +(e.id.founded?entry('Renommer','aiName',e.id.name,'text','maxlength="24"'):'')+'</div></div>'
  +aiDraftSelects(l)
  +'<div class="actions">'+button(aiShowCode?'Masquer le code':'Code de partage','aiCodeToggle')+'</div>'
  +(aiShowCode?'<p class="muted">Ce code décrit ton nom et ton logo. Tu pourras le donner à tes amis pour que ton IA apparaisse chez eux.</p><label>Ton code<input readonly id="aiCodeOut" value="'+esc(aiCode(l.name?l:{...l,name}))+'"></label>'
   +'<label>Importer un code<input id="aiCodeIn" placeholder="BSL1:…"></label><div class="actions">'+button('Importer','aiImport')+'</div>':'')
  +'</section>';
}
function aiLeague(){
 const e=aiLab(), live=aiLive(e), qs=aiRivals();
 const rows=AI_RIV.map((n,i)=>({name:n,q:qs[i],logo:aiRivalLogo(i),you:false}));
 if(e.id.founded)rows.push({name:e.id.name,q:live?live.q:0,logo:e.id,you:true,none:!live});
 for(const p of mpOthers())if(p.aiName&&p.aiQ>0)rows.push({name:p.aiName,q:p.aiQ,logo:mpLogo(p),you:false,friend:p.name});
 rows.sort((a,b)=>b.q-a.q);
 return '<section class="card section"><h2>Classement des laboratoires</h2><div class="table"><table><thead><tr><th>#</th><th>Laboratoire</th><th>Meilleur modèle (qualité)</th></tr></thead><tbody>'
  +rows.map((r,i)=>'<tr'+(r.you?' class="you"':'')+'><td>'+(i+1)+'</td><td><span class="ai-row">'+aiLogoSVG(r.logo,r.name,26)+'<strong>'+esc(r.name)+'</strong>'+(r.you?' <span class="pill">toi</span>':'')+(r.friend?' <span class="pill">'+esc(r.friend)+'</span>':'')+'</span></td><td>'+(r.none?'aucun modèle en ligne':r.q.toFixed(1).replace('.',','))+'</td></tr>').join('')+'</tbody></table></div>'
  +'<p class="muted">La qualité de référence du marché progresse avec le temps (aujourd’hui '+aiFront().toFixed(1).replace('.',',')+'). Un modèle qui n’est pas renouvelé perd des clients à mesure que les rivaux avancent.</p></section>';
}
function aiLogHtml(){
 const e=aiLab();
 return '<section class="card section"><h2>Journal du laboratoire</h2>'+(e.log.length?e.log.slice(0,10).map(([t,title,body,tone])=>'<article class="event"><small>Jour '+(Math.floor(t/DAY)+1)+'</small><h3 class="'+(tone==='bad'?'bad':tone==='good'?'good':'')+'">'+esc(title)+'</h3><p class="muted">'+esc(body)+'</p></article>').join(''):'<p class="muted">Rien à signaler.</p>')+'</section>';
}
/* ---------- Graphiques, alertes, parcours de démarrage ---------- */
function aiFutureFront(days){const e=s.v4.x5, b=e&&e.x.rivBoost.until>s.t+days*DAY?e.x.rivBoost.add:0;return Math.max(...AI_RIV.map((_,i)=>aiRivalQ(i,s.t+days*DAY)))+b;}
function aiMarketAt(cl,c,st,e){
 if(c.train<=0)return '—';
 const days=cl[1]/c.train, F=aiFutureFront(days), diff=aiBaseQ(cl[1],st.V,st.Q,e,aiSel.line)-F-AI_LINES[aiSel.line][3];
 return '≈ '+Math.round(F)+' <small class="'+(diff>=0?'good':'bad')+'">('+(diff>=0?'+':'−')+Math.abs(Math.round(diff))+' pour toi)</small>';
}
function aiChart(title,series,fmt){
 const e=aiLab(), n=e.hist.length;
 if(n<2)return '';
 const W=640,H=170,L=48,B=22,T=10,R=10;
 const vals=series.flatMap(sr=>sr.v.filter(x=>x!==null));
 let lo=Math.min(...vals), hi=Math.max(...vals);
 if(hi===lo)hi=lo+1;
 const pad=(hi-lo)*.08;lo=Math.max(0,lo-pad);hi+=pad;
 const X=i=>L+(W-L-R)*(i/(n-1)), Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 let g='';
 for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="var(--line)" stroke-width="1"/><text x="'+(L-6)+'" y="'+(y+4).toFixed(1)+'" text-anchor="end" font-size="10" fill="var(--muted)">'+fmt(v)+'</text>';}
 for(const k of [0,Math.floor((n-1)/2),n-1])g+='<text x="'+X(k).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="10" fill="var(--muted)">an '+(e.hist[k][0]/AI_YEAR).toFixed(1).replace('.',',')+'</text>';
 for(const sr of series){
  for(const run of chRuns(sr.v,X,Y)){
   g+='<path d="'+chArea(run,H-B)+'" style="fill:'+sr.color+';opacity:'+(series.length>1?.07:.14)+'"/><path d="'+chPath(run)+'" fill="none" stroke="'+sr.color+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" class="ailine"/>';
   const e=run.at(-1);g+='<circle cx="'+chF(e[0])+'" cy="'+chF(e[1])+'" r="3.2" style="fill:'+sr.color+'"/>';
  }
 }
 return '<section class="card"><h3>'+esc(title)+'</h3><svg class="aichart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(title)+'">'+g+'</svg><p class="muted">'+series.map(sr=>'<span class="x6key" style="background:'+sr.color+'"></span>'+esc(sr.name)).join(' ')+'</p></section>';
}
function aiChartsCard(){
 const e=aiLab();
 if(e.hist.length<2)return '<section class="card section"><h2>Graphiques</h2><p class="muted">Les courbes apparaissent après quelques semaines de jeu (un point tous les 15 jours).</p></section>';
 const q=e.hist.map(h=>h[1]>0?h[1]:null), F=e.hist.map(h=>h[2]), fm=v=>aiN(v);
 return '<div class="x6grid section">'+aiChart('Qualité de ton modèle face au marché',[{name:'Ton modèle en ligne',color:'var(--accent)',v:q},{name:'Meilleur laboratoire du marché',color:'var(--red)',v:F}],v=>Math.round(v))
  +aiChart('Recettes et coûts par jour',[{name:'Recettes',color:'var(--green)',v:e.hist.map(h=>h[3])},{name:'Coûts',color:'var(--red)',v:e.hist.map(h=>h[4])}],fm)+'</div>'
  +'<div class="x6grid">'+aiChart('Calcul disponible (UC / jour)',[{name:'Calcul total',color:'var(--cyan)',v:e.hist.map(h=>h[5])}],fm)
  +aiChart('Puces en service',[{name:'Puces',color:'var(--accent)',v:e.hist.map(h=>h[6])}],fm)+'</div>';
}
function aiAlerts(){
 const e=aiLab(), c=aiCompute(), live=aiLive(e), F=aiFront(), out=[], cost=aiDailyCost();
 const add=(sev,text)=>out.push([sev,text]);
 if(e.fin.arrears>0)add(0,'Dettes fournisseurs : '+compact(e.fin.arrears)+'. La puissance de calcul est réduite de moitié tant que tu ne rembourses pas.');
 const aut=cost>0?s.cash/cost:999;
 if(cost>0&&aut<45)add(aut<15?0:1,'Autonomie du laboratoire : '+Math.floor(aut)+' jours de coûts couverts par ta trésorerie.');
 const mEval=e.models.find(m=>m.status==='eval');
 if(mEval)add(1,'« '+mEval.name+' » est prêt (qualité estimée '+Math.round(mEval.est)+') : publie-le ou garde-le en recherche.');
 if(live){
  if(live.q<F-3)add(0,'Ton modèle a '+(F-live.q).toFixed(0)+' points de retard sur le marché : tes revenus fondent. Entraîne un successeur.');
  else{let k=0;for(let d=30;d<=720;d+=30){if(aiFutureFront(d)>live.q-3){k=d;break;}}
   if(k)add(k<=150?1:2,'Ton modèle sera rattrapé par le marché dans environ '+k+' jours : prévois un nouvel entraînement.');
   else add(3,'Ton modèle reste en tête du marché pendant plus de 2 ans.');}
 }else if(!mEval&&!e.run)add(1,'Aucun modèle en ligne ni en entraînement : tu ne gagnes rien. Lance un entraînement dans « Modèles & données ».');
 if(e.run){const m=e.models.find(x=>x.id===e.run);
  if(m&&c.train>0)add(2,'Entraînement de « '+m.name+' » : '+Math.round(m.prog*100)+' %, encore environ '+aiDays((1-m.prog)*m.C/c.train*DAY)+'.');
  else if(m)add(0,'L’entraînement de « '+m.name+' » est à l’arrêt : aucune puissance dédiée à l’entraînement.');}
 const down=e.dcs.filter(d=>aiReady(d)&&d.down>s.t).length;
 if(down)add(0,down+' data center'+(down>1?'s':'')+' en panne.');
 if(aiShortage()>1)add(2,'Pénurie de puces : prix ×'+aiShortage().toFixed(1).replace('.',',')+'. Attends si tu peux.');
 for(const r of e.regs.filter(r=>r.until>s.t))if((r.type===0||r.type===3)&&!r.complied)add(1,'Régulation « '+AI_REG[r.type][0]+' » : mise en conformité possible dans « Talents & conformité ».');
 if(e.talent.res>0&&e.talent.pay<1)add(1,'Tes salaires sont sous le marché : des chercheurs risquent de partir.');
 if(e.talent.res===0&&c.uc>0)add(1,'Aucun chercheur : la qualité de tes modèles restera faible.');
 if(c.chips>0&&c.eng<.6)add(1,'Il manque des ingénieurs : ton utilisation tombe à '+pct1(c.util)+' et les pannes augmentent.');
 const bill=aiCloudBill(e);
 if(bill>0&&e.fin.rev<bill&&!e.run)add(1,'Ta location de calcul coûte '+compact(bill)+' par jour pour '+compact(e.fin.rev)+' de recettes : réduis-la ou lance un entraînement.');
 const pen=aiESGPenalty();
 if(pen>=5)add(2,'Ton laboratoire retire '+pen.toFixed(1).replace('.',',')+' points à ton score ESG : passe à un contrat d’énergie renouvelable.');
 aiXAlerts(add);
 out.sort((a,b)=>a[0]-b[0]);return out;
}
function aiAlertsCard(){
 const a=aiAlerts();
 return '<section class="card section"><h2>Alertes et prévisions</h2>'+(a.length?'<ul class="x6alerts">'+a.slice(0,8).map(([sev,t])=>'<li class="'+(sev===0?'bad':sev===3?'good':'')+'">'+esc(t)+'</li>').join('')+'</ul>':'<p class="muted">Rien à signaler.</p>')+'</section>';
}
function aiGuideSteps(){
 const e=aiLab(), c=aiCompute(), live=aiLive(e), F=aiFront(), need=aiDuNeed(AI_CLASSES[0][1]);
 return [
  ['Fonder le laboratoire',e.id.founded?1:0,'ailab'],
  ['Disposer de puissance de calcul : loue-en ou construis un data center',c.uc>0?1:0,'aiinfra'],
  ['Recruter au moins 2 chercheurs',e.talent.res>=2?1:0,'aitalent'],
  ['Réunir les données d’un premier modèle (au moins '+aiN(need)+' unités)',aiDataStats(e).V>=need?1:0,'aimodels'],
  ['Entraîner un premier modèle',e.stats.trained>=1||e.run?1:0,'aimodels'],
  ['Publier un modèle',e.models.some(m=>m.launchT>0)?1:0,'aimodels'],
  ['Rejoindre le peloton : ton modèle à moins de 5 points du marché',live&&live.q>=F-5?1:0,'aimodels'],
  ['Passer à l’échelle : posséder ton premier data center',e.dcs.length>=1?1:0,'aiinfra']];
}
function aiGuideCard(){
 const st=aiGuideSteps(), done=st.filter(x=>x[1]).length;
 if(done===st.length)return '';
 const next=st.findIndex(x=>!x[1]);
 return '<section class="card section ai-guide"><h2>Parcours de démarrage · '+done+' / '+st.length+'</h2>'+x6Bar(done,st.length,'good')
  +'<ol class="ai-steps">'+st.map((x,i)=>'<li class="'+(x[1]?'done':i===next?'next':'')+'">'+(x[1]?'✓ ':'')+esc(x[0])+(i===next?' '+button('Y aller','go',tabIndex(x[2])):'')+'</li>').join('')+'</ol>'
  +'<div class="actions">'+button('Démarrage assisté · environ '+compact(aiStarterCost()),'aiStarter',0,0,false,'primary')+'</div>'
  +'<p class="muted">Le démarrage assisté loue un peu de calcul, recrute 2 chercheurs, achète les données d’un petit modèle et lance son entraînement, dans la limite de ta trésorerie. Un petit modèle ne rattrape pas le marché : c’est une première étape pour apprendre.</p></section>';
}
function aiSynergyCard(){
 const e=aiLab(), live=aiLive(e), k=aiSynS, pc=x=>'+'+(x*100).toFixed(1).replace('.',',')+' %';
 return '<section class="card section"><h2>Synergies avec ton groupe</h2>'+(live?'<p class="muted">Ton modèle « '+esc(live.name)+' » (qualité '+live.q.toFixed(0)+') améliore le reste de ton empire, d’autant plus qu’il reste proche du marché. Intensité : '+Math.round(k*100)+' %.</p>':'<p class="muted">Publie un modèle pour que ton IA profite à tes sociétés, tes productions et ta carrière.</p>')
  +metrics([['Sociétés du calcul (chiffre d’affaires)',pc(AI_SYN_SECTOR[3]*k)],['Gestion et biotechnologie',pc(AI_SYN_SECTOR[4]*k)],['Autres sociétés',pc(AI_SYN_SECTOR[0]*k)],['Réputation du groupe, studio média et production','+'+aiMediaBonus().toFixed(1).replace('.',',')+' point de bonus média'],['Carrière : capacité de travail',pc(aiCareerBoost())]])
  +'<p class="muted">En retour, tes sociétés alimentent ton laboratoire en données propres (collecte trimestrielle dans « Modèles & données »). Le calcul inutilisé est revendu à 30 % du prix du marché.</p></section>';
}
function aiCloudCard(){
 const e=aiLab(), cap=aiCloudCap(), cur=aiCloudUC(e), price=aiCloudPrice(e);
 const opts=[0,25,50,100,200,400,800,1600,3200,6400,12800,25600].filter(x=>x<=cap);
 if(!opts.includes(e.cloud.uc))opts.push(e.cloud.uc);
 opts.sort((a,b)=>a-b);
 return '<section class="card section"><h2>Calcul loué (cloud)</h2><p class="muted">Loue de la puissance à un fournisseur : aucune construction, aucun emplacement, disponible tout de suite. Plus cher à l’usage que ta propre infrastructure, plafonné, et sans effet sur ton score ESG.</p>'
  +'<div class="form-row">'+select('Puissance louée (UC / jour)','aiCloud',opts.map(x=>[x,x?aiN(x)+' UC / jour':'Aucune']),e.cloud.uc)+'</div>'
  +metrics([['Plafond actuel',aiN(cap)+' UC / jour (il augmente avec les années)'],['Prix par UC et par jour',exact(price)],['Facture par jour',compact(aiCloudBill(e))],['Équivalent en puces',cur?'≈ '+aiN(cur/10)+' puces Gamma':'—'],['Calcul que tu possèdes',aiN(aiCompute().own)+' UC / jour'],['Revente du calcul inutilisé / jour',compact(e.fin.resale)]])+'</section>';
}
