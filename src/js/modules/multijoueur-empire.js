/* ===== Multijoueur dans l'empire : amis dans la scène, classement de salle, Dynastie et trophées partagés =====
   S'appuie sur la salle d'amis (multijoueur.js : mp, mpOthers, mpSync) sans changer son rythme d'envoi (≈ 1 fois par minute).
   - Scène d'empire : les amis de la salle se dressent en tours le long du bord gauche (hauteur = log de leur fortune, couleur de leur logo d'IA,
     pseudo au-dessus) — mpSceneTowers(N), appelée par emScene().
   - Dépassements : toutes les 5 s, comparaison de ta fortune avec celle de chaque ami ; « Tu dépasses Léa ! » (ou « Léa te dépasse »)
     en encart, au plus une fois par ami toutes les 10 minutes. Première observation silencieuse ; coupé si notifications désactivées.
   - Classement de salle : carte du tableau de bord (podium, ta place, écart avec le joueur devant) — mpRankCard().
   - Partage : rang de Dynastie, thème, nombre de trophées et de thèmes accomplis (champs dyn, theme, trp, thd ; le serveur doit être à jour,
     sinon ces colonnes affichent « — »). Trophée « Premier de la salle » (mpIsTop()).
   Rien n'est ajouté à la sauvegarde ; aucun rng() ; aucun effet économique. */
const MP_FRESH=15*60e3;   /* un ami vu il y a plus de 15 min ne compte pas pour les dépassements ni le trophée */
{const _st=mpStats;mpStats=function(){
 const o=_st.apply(this,arguments),t=s.v4&&s.v4.trp&&s.v4.trp.got,d=s.v4&&s.v4.dyn;
 o.dyn=s.prestige|0;o.theme=typeof dynThemeIdx==='function'?dynThemeIdx():-1;
 o.trp=t?Object.keys(t).length:0;o.thd=d?[0,1,2,3,4,5].filter(k=>d.done>>k&1).length:0;
 return o;
};}
/* lecture prudente des champs reçus (anciens clients ou ancien serveur : champs absents) */
const mpInt=(v,lo,hi)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,Math.floor(v))):null;
const mpDyn=p=>mpInt(p.dyn,0,12);
const mpTheme=p=>{const t=p.theme;return Number.isInteger(t)&&t>=0&&t<6&&typeof DYN_THEMES!=='undefined'?DYN_THEMES[t][0]:'';};   /* hors bornes : pas de thème */
const mpTrp=p=>mpInt(p.trp,0,999);
const mpDynTxt=p=>{const r=mpDyn(p);if(r==null)return '—';if(r===0)return 'Aucun rang';const th=mpTheme(p);return 'Rang '+r+(th?' · '+th:'');};
const mpTrpTxt=p=>{const n=mpTrp(p);return n==null?'—':n+' / '+TROPHEES.length;};
const mpFresh=p=>p&&(!p.ts||Date.now()-p.ts<MP_FRESH);
/* classement : toi + les autres, par fortune ; ta fortune est lue en direct */
function mpRanking(){
 if(!mp.room)return [];
 const me={...mpStats(),you:true};
 return mpOthers().map(p=>({...p,worth:+p.worth||0})).concat([me]).sort((a,b)=>b.worth-a.worth);
}
function mpIsTop(){
 if(!mp.room||!mp.last||Date.now()-mp.last>10*60e3)return false;
 const o=mpOthers().filter(mpFresh);if(o.length<2)return false;
 const w=mpNet();return o.every(p=>w>(+p.worth||0));
}
/* ---------- tours des amis dans la scène ---------- */
function mpSceneTowers(N){
 const o=typeof mp==='undefined'||!mp.room?[]:mpOthers().filter(p=>+p.worth>0).sort((a,b)=>b.worth-a.worth),max=Math.max(1,Math.floor((N-.2)/1.2)),L=o.slice(0,max);
 if(!L.length)return {key:'',svg:'',top:0,n:0};
 const hOf=w=>Math.round(Math.max(14,Math.min(90,(Math.log10(Math.max(1,w))-3)*7)));
 const col=p=>{const l=mpLogo(p);return typeof AI_COLORS!=='undefined'&&p.aiName?AI_COLORS[l.bg%AI_COLORS.length]:['#9aa7c7','#c79ab0','#9ac7b4','#c7b89a'][(parseInt(String(p.id).slice(0,6),16)||0)%4];};
 let svg='',top=0;
 L.forEach((p,k)=>{
  const gx=-1.45,gy=.25+k*1.2,h=hOf(p.worth),[x,y]=emP(gx+.5,gy+.5),c=col(p);top=Math.max(top,h+22);
  svg+='<g class="em-friend" data-mp="'+esc(String(p.id))+'"><title>'+esc(p.name)+' · '+compact(p.worth)+'</title>'+emBox(gx,gy,.7,h,c)
   +'<text x="'+emF(x)+'" y="'+emF(y-h-14)+'" class="em-fname">'+esc(String(p.name).slice(0,12))+'</text>'
   +'<text x="'+emF(x)+'" y="'+emF(y-h-4)+'" class="em-fworth">'+esc(compact(p.worth))+'</text></g>';
 });
 return {key:L.map(p=>p.id+':'+p.name+':'+hOf(p.worth)+':'+compact(p.worth)+':'+p.aiName+':'+p.logo).join(','),svg,top,n:o.length};
}
/* ---------- dépassements ---------- */
const mpAhead={},mpLastPing={};
function mpOvertakeCheck(){
 if(typeof session==='undefined'||!session||!mp.room||offlineRunning||document.hidden||!s)return;
 const w=mpNet();
 mpOthers().filter(p=>mpFresh(p)&&+p.worth>0).forEach(p=>{
  const ahead=+p.worth>w,prev=mpAhead[p.id];mpAhead[p.id]=ahead;
  if(prev===undefined||prev===ahead||s.notifications===false||x6Legacy)return;
  const now=Date.now();if(now-(mpLastPing[p.id]||0)<10*60e3)return;
  mpLastPing[p.id]=now;
  notice(ahead?p.name+' te dépasse dans la salle '+mp.room+' ('+compact(p.worth)+').':'Tu dépasses '+p.name+' dans la salle '+mp.room+' !',ahead?'info':'good');
  if(!ahead&&typeof sfx!=='undefined')try{sfx.play('win');}catch(e){}
 });
}
setInterval(mpOvertakeCheck,5000);
/* ---------- carte « Classement de salle » du tableau de bord ---------- */
function mpRankCard(){
 if(typeof mp==='undefined'||!mp.room)return '';
 const L=mpRanking();if(L.length<2)return '';
 const me=L.findIndex(p=>p.you),ahead=me>0?L[me-1]:null,next=me<L.length-1?L[me+1]:null;
 const pod=L.slice(0,3).map((p,i)=>'<li class="mpr-p'+(p.you?' you':'')+'"><b>'+(i+1)+'</b><span><strong>'+esc(p.name)+(p.you?' (toi)':'')+'</strong><small>'+compact(p.worth)+' · '+esc(mpDynTxt(p))+'</small></span></li>').join('');
 const gap=ahead?'Encore <strong>'+compact(Math.max(0,ahead.worth-L[me].worth))+'</strong> pour dépasser '+esc(ahead.name)+' (n° '+me+').'
  :'Tu mènes la salle'+(next?' avec <strong>'+compact(Math.max(0,L[0].worth-next.worth))+'</strong> d’avance sur '+esc(next.name):'')+'.';
 return '<section class="card mpr-card"><div class="row"><h3>Salle '+esc(mp.room)+'</h3><small class="muted">Ta place : n° '+(me+1)+' / '+L.length+'</small></div>'
  +'<ol class="mpr-pod">'+pod+'</ol><p class="mpr-gap">'+gap+'</p>'
  +(me>2?'<p class="muted mpr-me">Toi : '+compact(L[me].worth)+' · '+esc(mpDynTxt(L[me]))+'</p>':'')
  +'<div class="actions">'+jump('Voir la salle','friends')+(typeof boursePage==='function'?jump('Bourse des amis','bourse'):'')+'</div></section>';
}
