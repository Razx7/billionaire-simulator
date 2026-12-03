/* ================= Multijoueur : salles d'amis (stats en direct) ================= */
const MP_URL='https://billionaire-rooms.alebouteillier.workers.dev';
const MP_KEY='billionaire-multi-v1';
let mp={id:'',room:'',name:'',players:[],status:'',err:'',last:0,busy:false,tick:0};
(function mpLoad(){
 try{const o=JSON.parse(localStorage.getItem(MP_KEY)||'{}');
  mp.id=/^[a-f0-9]{16}$/.test(o.id||'')?o.id:'';mp.room=/^[A-Za-z0-9-]{4,24}$/.test(o.room||'')?o.room.toUpperCase():'';mp.name=aiClean(o.name||'',24);}catch(e){}
 if(!mp.id){const a=new Uint8Array(8);crypto.getRandomValues(a);mp.id=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');mpSave();}
})();
function mpSave(){try{localStorage.setItem(MP_KEY,JSON.stringify({id:mp.id,room:mp.room,name:mp.name}));}catch(e){}}
function mpStats(){
 const e=s.v4&&s.v4.x5, live=e&&e.id.founded?aiLive(e):null, id=e&&e.id;
 return {id:mp.id,name:mp.name||s.profile.name||'Joueur',logo:id&&id.founded?[id.shape,id.sym,id.bg,id.fg,id.ring].map(n=>n.toString(36)).join(''):'',worth:Math.round(worth()),aiName:id&&id.founded?id.name:'',aiQ:live?Math.round(live.q*10)/10:0,aiRev:e&&e.id.founded?Math.round(e.fin.rev):0,year:Math.round(s.t/(DAY*360)*10)/10};
}
async function mpSync(post){
 if(!mp.room||mp.busy)return;
 mp.busy=true;
 try{
  const r=await fetch(MP_URL+'/room/'+mp.room,post?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mpStats())}:{});
  const d=await r.json();
  if(!r.ok)throw Error(d.error||'Erreur du serveur.');
  mp.players=Array.isArray(d.players)?d.players.slice(0,12):[];mp.err='';mp.last=Date.now();
 }catch(err){mp.err=String(err.message||err).slice(0,120);}
 mp.busy=false;
 if(tab==='friends')render(true);
}
setInterval(()=>{
 if(!mp.room||document.hidden)return;
 mp.tick++;
 const onPage=tab==='friends';
 if(mp.tick%3===0)mpSync(true);else if(onPage)mpSync(false);
},20000);
const mpOthers=()=>mp.players.filter(p=>p&&p.id!==mp.id);
const mpLogo=p=>{const d=String(p.logo||'');if(!/^[0-9a-z]{5}$/.test(d))return {shape:0,sym:0,bg:7,fg:0,ring:0};const v=[...d].map(c=>parseInt(c,36));return {shape:clip(v[0],0,5),sym:clip(v[1],0,12),bg:clip(v[2],0,15),fg:clip(v[3],0,15),ring:clip(v[4],0,15)};};
Object.assign(actions,{
 mpCreate:()=>{
  const nm=aiClean((byId('mpName')||{}).value||'',24)||s.profile.name||'Joueur';
  const a=new Uint8Array(4);crypto.getRandomValues(a);
  mp.name=nm;mp.room='BS-'+Array.from(a,x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');mp.players=[];mpSave();mpSync(true);
 },
 mpJoin:()=>{
  const code=String((byId('mpRoom')||{}).value||'').trim().toUpperCase();
  if(!/^[A-Z0-9-]{4,24}$/.test(code))throw Error('Code de salle invalide (4 à 24 lettres ou chiffres).');
  mp.name=aiClean((byId('mpName')||{}).value||'',24)||s.profile.name||'Joueur';mp.room=code;mp.players=[];mpSave();mpSync(true);
 },
 mpLeave:()=>{mp.room='';mp.players=[];mp.err='';mpSave();},
 mpRefresh:()=>{mpSync(true);}
});
function friendsPage(){
 if(!mp.room){
  return heading('Amis','Joue avec tes amis : une salle partagée affiche en direct la fortune, le laboratoire d’IA et le classement de chacun.')
   +'<section class="card section"><h2>Rejoindre ou créer une salle</h2><div class="form-row">'+entry('Ton pseudo','mpName',mp.name||s.profile.name||'','text','maxlength="24"')+entry('Code de la salle','mpRoom','','text','maxlength="24" placeholder="Ex. BS-K7M2"')+'</div>'
   +'<div class="actions">'+button('Rejoindre la salle','mpJoin',0,0,false,'primary')+button('Créer une nouvelle salle','mpCreate')+'</div>'
   +'<p class="muted">Seules des statistiques publiques sont envoyées (pseudo, logo, fortune, qualité de ton IA, année de jeu, rang de Dynastie et thème, nombre de trophées, tes investissements dans la Bourse des amis, tes duels et coentreprises), environ une fois par minute et seulement quand la page est ouverte. Ta sauvegarde reste dans ton navigateur.</p></section>';
 }
 const me=mpStats(), list=mp.players.filter(p=>p&&p.id!==mp.id).concat([{...me}]).sort((a,b)=>b.worth-a.worth);
 const rows=list.map((p,i)=>{const you=p.id===mp.id, lg=mpLogo(p);return '<tr'+(you?' class="you"':'')+'><td>'+(i+1)+'</td><td><span class="ai-row">'+(p.aiName?aiLogoSVG(lg,p.aiName,26):'')+'<strong>'+esc(p.name)+'</strong>'+(you?' <span class="pill">toi</span>':'')+'</span></td><td>'+compact(p.worth)+'</td><td>'+(p.aiName?esc(p.aiName)+(p.aiQ>0?' · qualité '+String(p.aiQ).replace('.',','):' · aucun modèle'):'—')+'</td><td>'+(p.aiRev>0?compact(p.aiRev)+' / j':'—')+'</td><td>'+String(p.year).replace('.',',')+' an</td><td>'+esc(typeof mpDynTxt==='function'?mpDynTxt(p):'—')+'</td><td>'+esc(typeof mpTrpTxt==='function'?mpTrpTxt(p):'—')+'</td><td>'+(you||!p.ts?'maintenant':mpAgo(p.ts))+'</td></tr>';}).join('');
 return heading('Amis','Salle '+esc(mp.room)+' : donne ce code à tes amis pour qu’ils te rejoignent.')
  +'<div class="tiles">'+tile('Salle',esc(mp.room))+tile('Joueurs',list.length+' / 12')+tile('Ta place','n° '+(list.findIndex(p=>p.id===mp.id)+1))+tile('Dernière mise à jour',mp.last?Math.max(0,Math.round((Date.now()-mp.last)/1000))+' s':'—',mp.err?'bad':'')+'</div>'
  +(mp.err?'<p class="bad">'+esc(mp.err)+' Le jeu continue normalement en solo.</p>':'')
  +'<section class="card section"><h2>Classement de la salle</h2><div class="table"><table><thead><tr><th>#</th><th>Joueur</th><th>Fortune</th><th>Laboratoire d’IA</th><th>Recettes IA</th><th>Année</th><th>Dynastie</th><th>Trophées</th><th>Vu</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
  +'<div class="actions">'+button('Actualiser','mpRefresh')+button('Quitter la salle','mpLeave')+'</div><p class="muted">Les stats se mettent à jour environ toutes les minutes. Un ami n’apparaît qu’après avoir ouvert le jeu et rejoint la salle.</p></section>';
}
NAV_ICONS.friends='<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14.2c3 0 6 1.6 6 4.8"/>';
tabs.push(['friends','Amis','☺']);pages.friends=friendsPage;
HUBS.splice(HUBS.length-1,0,['friends','Amis','friends',[['friends','Salle d’amis']]]);

const mpAgo=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'à l’instant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':'il y a '+Math.round(m/1440)+' j';};

