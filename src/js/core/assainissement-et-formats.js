/* Utilitaires partagés (une seule copie, au lieu d'une par module).
   SAN : assainissement tolérant des sauvegardes (ensureXn) — bornes, entiers, objets, tableaux d'objets, texte sans caractères dangereux.
   fmtFr : nombre à virgule décimale française (« 3,5 »). */
const SAN={
 num:(x,a,b,def)=>typeof x==='number'&&Number.isFinite(x)?clip(x,a,b):def,
 int:(x,a,b,def)=>Math.round(SAN.num(x,a,b,def)),
 obj:x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},
 arr:(x,n)=>Array.isArray(x)?x.slice(0,n).filter(o=>o&&typeof o==='object'):[],
 txt:(x,n,def)=>String(typeof x==='string'||typeof x==='number'?x:(def??'')).replace(/[\u0000-\u001f<>&"']/g,'').slice(0,n)||def
};
const fmtFr=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
/* Logos de groupe autorisés (validate, création de partie, écran titre). Les 6 premiers sont les logos historiques : ne jamais en retirer. */
const LOGOS=['◆','✦','△','◈','⬡','●','★','✪','✶','❖','♛','♞','♜','♠','♦','▲','■','⬢','⬟','◉','☾','✺','⌘','⚑'];
