const LEGACY='billionaire-ultimate-v1', SLOTS=['1','2','3','sandbox'];
let slot='1', KEY='billionaire-global-v2:1', session=false, offlineReport=null;
const SAVE_GROUP='billionaire-global-v2', LIMIT=1e15, DAY=30, MARKET=15, OFFLINE=14400;
const THEME_KEY='billionaire-global-theme-v1';
const VALID_THEMES=['original','slate','emerald','terminal','neon','empire','prestige'], THEME_MIG='billionaire-theme-migr58', THEME_MIG2='billionaire-theme-migr74', THEME_MIG3='billionaire-theme-migr75';
function readThemePreference(){
 try{
  let value=localStorage.getItem(THEME_KEY);
  /* une seule fois : l'ancien thème par défaut (Galerie) cède la place à la palette d'origine ; un choix ultérieur de Galerie est respecté */
  if(!localStorage.getItem(THEME_MIG)){localStorage.setItem(THEME_MIG,'1');if(value==='slate'){value='original';localStorage.setItem(THEME_KEY,value);}}
  /* une seule fois : le thème d'origine cède la place à « Empire » (nouvelle interface) ; le choix reste modifiable dans Partie */
  if(!localStorage.getItem(THEME_MIG2)){localStorage.setItem(THEME_MIG2,'1');if(!value||value==='original'){value='empire';localStorage.setItem(THEME_KEY,value);}}
  /* une seule fois : « Empire » (ancien thème par défaut) cède la place à « Prestige », le noir et or du menu principal ; un choix ultérieur est respecté */
  if(!localStorage.getItem(THEME_MIG3)){localStorage.setItem(THEME_MIG3,'1');if(!value||value==='empire'||value==='original'){value='prestige';localStorage.setItem(THEME_KEY,value);}}
  return VALID_THEMES.includes(value)?value:null;
 }catch{return null;}
}
function writeThemePreference(theme){
 if(!VALID_THEMES.includes(theme))return false;
 try{localStorage.setItem(THEME_KEY,theme);return true;}catch{return false;}
}
function applyTheme(theme){
 if(!VALID_THEMES.includes(theme))theme='original';
 s.theme=theme;
 document.body.dataset.theme=theme;
 const picker=byId('themeSelect');
 if(picker&&picker.value!==theme)picker.value=theme;
 return theme;
}
