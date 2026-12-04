/* Thème « Prestige » (css/99-theme-prestige.css), thème par défaut : noir laqué et or du menu principal.
   Nouveau joueur → prestige ; ancien thème par défaut (Empire, Original, rien) migré une seule fois ; un choix ultérieur est respecté ;
   présent dans les deux sélecteurs et l'écran titre ; couleurs du menu (fond, boutons principaux en or, titres à empattements, carte de décision sombre). */
const { chromium } = require('playwright');
(async()=>{
 const url='file://'+(process.argv[2]||require('path').resolve(__dirname,'..','..','index.html'));
 const b=await chromium.launch();const errs=[],R={};
 const open=async(ls)=>{const cx=await b.newContext({viewport:{width:1280,height:800}});const p=await cx.newPage();p.on('pageerror',e=>errs.push(e.message));
  if(ls)await p.addInitScript(o=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.clear();for(const k in o)localStorage.setItem(k,o[k]);}},ls);
  await p.goto(url);await p.waitForSelector('html[data-ready]');return [cx,p];};
 const th=p=>p.evaluate(()=>document.body.dataset.theme+'|'+localStorage.getItem(THEME_KEY));
 let [cx,p]=await open();R.fresh=await th(p)==='prestige|prestige';await cx.close();
 for(const [k,v] of [['empire',1],['original',1],['neon',0]]){
  [cx,p]=await open({'billionaire-global-theme-v1':k,'billionaire-theme-migr58':'1','billionaire-theme-migr74':'1'});
  R['mig_'+k]=await th(p)===(v?'prestige':k)+'|'+(v?'prestige':k);
  if(k==='empire'){/* après la migration, revenir à Empire est respecté au rechargement */
   await p.evaluate(()=>writeThemePreference('empire'));await p.reload();await p.waitForSelector('html[data-ready]');R.keepChoice=await th(p)==='empire|empire';}
  await cx.close();
 }
 [cx,p]=await open();
 const r=await p.evaluate(()=>{const R={};
  offlineRunning=true;s=fresh();s.seed=7;s.profile.mode='normal';s.cash=2e7;session=true;s.paused=true;ensureV4();applyTheme('prestige');offlineRunning=false;
  R.valid=VALID_THEMES.includes('prestige')&&TI_THEMES[0][0]==='prestige';
  navigate(tabIndex('settings'));render(true);const sel=byId('themeSelect');R.select=!!sel&&sel.options[0].value==='prestige'&&sel.value==='prestige';
  navigate(tabIndex('dashboard'));render(true);
  const cs=e=>getComputedStyle(e);
  R.bg=cs(document.body).getPropertyValue('--base').trim()==='#070605'&&cs(document.body).getPropertyValue('--gold').trim()==='#e3c27a';
  const pr=document.querySelector('#view .primary');R.primary=!!pr&&/247, 226, 166/.test(cs(pr).backgroundImage)&&cs(pr).color==='rgb(29, 20, 7)';
  const h=document.querySelector('.hubs button[aria-current]');R.hub=!!h&&/247, 226, 166/.test(cs(h).backgroundImage);
  const dec=document.querySelector('.tp-dec>section');R.decDark=!dec||/28, 24, 18/.test(cs(dec).backgroundImage);
  navigate(tabIndex('business'));render(true);const h1=document.querySelector('#view .heading h1');R.serif=!!h1&&/Bodoni|Didot|Playfair|Georgia/.test(cs(h1).fontFamily);
  R.other=(applyTheme('empire'),getComputedStyle(document.body).getPropertyValue('--base').trim()==='#050b1f');applyTheme('prestige');
  return R;});
 Object.assign(R,r);await cx.close();await b.close();
 console.log(JSON.stringify(R),JSON.stringify(errs));
 const ok=Object.values(R).every(Boolean)&&!errs.length;console.log(ok?'OK':'ECHEC');process.exit(ok?0:1);
})();
