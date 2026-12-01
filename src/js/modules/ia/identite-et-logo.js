/* === V5.9 : LABORATOIRE D'IA ===
   Identité (nom + logo SVG, exportable en code), data centers par pays (puces de 5 générations, refroidissement, contrat d'énergie),
   données (qualité, droits), talents (chercheurs, ingénieurs, salaires, débauchages), entraînement de modèles longs et incertains,
   revenus face à 5 laboratoires concurrents, régulation, pannes, fuites. État dans s.v4.x5 (assaini par ensureX5()).
   Tout est une fonction pure de (graine, jour, rang) : rng() n'est jamais appelé, la simulation existante ne change pas. */
var x5Checked;
const AI_YEAR=DAY*360, AI_Q=DAY*90;
const aiSalt=()=>s.v4.ext.salt;
const aiH=(k,a,b)=>hash32(aiSalt()+k,a,b);
const AI_COLORS=['#e9c47d','#6ee5ae','#7fc9e6','#ff9c9c','#b79cff','#ff9f43','#f4f3ee','#1f2a44','#0b100f','#2d6a4f','#c4203d','#3b5bdb','#f06595','#20c997','#868e96','#ffd43b'];
const AI_SHAPES=['Cercle','Hexagone','Carré arrondi','Bouclier','Losange','Pointe'];
const AI_SHAPE_SVG=[
 '<circle cx="50" cy="50" r="45"/>','<polygon points="50,4 90,27 90,73 50,96 10,73 10,27"/>','<rect x="6" y="6" width="88" height="88" rx="22"/>',
 '<path d="M50 4 88 18v34c0 24-18 38-38 44C30 90 12 76 12 52V18z"/>','<polygon points="50,3 97,50 50,97 3,50"/>','<path d="M50 6 94 88H6z" stroke-linejoin="round"/>'];
const AI_SYMBOLS=['Neurone','Étincelle','Œil','Cube','Vague','Orbite','Éclair','Atome','Feuille','Infini','Montagne','Soleil','Initiales'];
const AI_SYM_SVG=[
 '<g stroke-width="4"><path d="M50 50 28 30M50 50 74 32M50 50 30 72M50 50 72 70" fill="none"/></g><circle cx="50" cy="50" r="8" fill="currentColor" stroke="none"/><circle cx="28" cy="30" r="6" fill="currentColor" stroke="none"/><circle cx="74" cy="32" r="6" fill="currentColor" stroke="none"/><circle cx="30" cy="72" r="6" fill="currentColor" stroke="none"/><circle cx="72" cy="70" r="6" fill="currentColor" stroke="none"/>',
 '<path d="M50 18 57 43 82 50 57 57 50 82 43 57 18 50 43 43Z" fill="currentColor"/>',
 '<path d="M14 50Q50 18 86 50Q50 82 14 50Z" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="10" fill="currentColor" stroke="none"/>',
 '<polygon points="50,20 76,35 76,65 50,80 24,65 24,35" fill="none" stroke-width="5"/><path d="M50 50V80M50 50 24 35M50 50 76 35" fill="none" stroke-width="4"/>',
 '<path d="M16 56Q27 34 38 56T60 56T84 56" fill="none" stroke-width="6"/>',
 '<ellipse cx="50" cy="50" rx="34" ry="14" transform="rotate(-28 50 50)" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="9" fill="currentColor" stroke="none"/>',
 '<polygon points="57,14 29,54 48,54 41,86 71,44 52,44" fill="currentColor" stroke="none"/>',
 '<g fill="none" stroke-width="4"><ellipse cx="50" cy="50" rx="32" ry="12"/><ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(120 50 50)"/></g><circle cx="50" cy="50" r="5" fill="currentColor" stroke="none"/>',
 '<path d="M24 74C24 40 44 24 78 24 78 58 58 76 24 74Z" fill="currentColor" stroke="none"/>',
 '<path d="M50 50C38 30 18 30 18 50 18 70 38 70 50 50 62 30 82 30 82 50 82 70 62 70 50 50Z" fill="none" stroke-width="6"/>',
 '<polygon points="14,78 40,34 56,58 66,44 86,78" fill="currentColor" stroke="none"/>',
 '<circle cx="50" cy="50" r="12" fill="currentColor" stroke="none"/><path d="M50 18V30M50 70V82M18 50H30M70 50H82M27 27 35 35M65 65 73 73M73 27 65 35M35 65 27 73" fill="none" stroke-width="5"/>'];
const aiClean=(x,n=24)=>String(x??'').replace(/[\u0000-\u001f<>&"'\\]/g,'').trim().slice(0,n);
function aiLogoSVG(l,name,size=48){
 const bg=AI_COLORS[l.bg%16], fg=AI_COLORS[l.fg%16], ring=AI_COLORS[l.ring%16];
 const ini=aiClean(name,24).split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase()||'IA';
 const sym=l.sym===12?'<text x="50" y="64" text-anchor="middle" font-size="40" font-weight="800" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">'+esc(ini)+'</text>':AI_SYM_SVG[l.sym%12];
 return '<svg class="ailogo" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" role="img" aria-label="Logo '+esc(name)+'"><g fill="'+bg+'" stroke="'+ring+'" stroke-width="4">'+AI_SHAPE_SVG[l.shape%6]+'</g><g style="color:'+fg+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+sym+'</g></svg>';
}
const aiCode=(id)=>'BSL1:'+[id.shape,id.sym,id.bg,id.fg,id.ring].map(n=>n.toString(36)).join('')+':'+encodeURIComponent(aiClean(id.name));
function aiParseCode(text){
 const m=/^BSL1:([0-9a-z])([0-9a-z])([0-9a-z])([0-9a-z])([0-9a-z]):([\w%.~*()!-]{1,120})$/.exec(String(text).trim());
 if(!m)return null;
 const v=[1,2,3,4,5].map(i=>parseInt(m[i],36));
 let name;try{name=aiClean(decodeURIComponent(m[6]));}catch{return null;}
 if(name.length<2||v[0]>5||v[1]>12||v[2]>15||v[3]>15||v[4]>15)return null;
 return {name,shape:v[0],sym:v[1],bg:v[2],fg:v[3],ring:v[4]};
}
