/* ===== Fluidité : les animations décoratives infinies sont mises en pause tant que leur zone est hors de l'écran =====
   (galaxie du tableau de bord, aurore du bandeau, carte du monde). Rien ne change à l'écran : seules les zones invisibles
   sont figées, et elles reprennent exactement où elles en étaient. Le drapeau est posé sur <body> (data-fl-<clé>) et non
   sur l'élément, que morphInto() réécrit à chaque rendu. Style : css/99-fluidite.css. */
const FL_TARGETS=[['galaxy','#dzGalaxy'],['aurora','.dz-aurora'],['map','.world-map.wm'],['scene','.em-scene']];
const flKey=new WeakMap(), flWatched=new Map();
const flIO=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const e of entries){const k=flKey.get(e.target);if(k&&flWatched.get(k)===e.target)document.body.toggleAttribute('data-fl-'+k,!e.isIntersecting);}
}):null;
function flScan(){
 if(!flIO)return;
 for(const [k,sel] of FL_TARGETS){
  const el=document.querySelector(sel), old=flWatched.get(k);
  if(el===old)continue;
  if(old)flIO.unobserve(old);
  if(el){flKey.set(el,k);flWatched.set(k,el);flIO.observe(el);}
  else{flWatched.delete(k);document.body.removeAttribute('data-fl-'+k);}
 }
}
{const _render=render;render=function(...a){const r=_render.apply(this,a);try{flScan();}catch(e){}return r;};}
setInterval(flScan,1000);
