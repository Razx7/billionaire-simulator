/* ===== Ambiance sonore : effets enrichis + musique d'ambiance générative (Web Audio, aucun fichier audio) =====
   - sfx.play(type) est remplacé ici : click, cash, alert (comme avant) + tab, buy, win, error, fanfare.
   - Musique : nappes d'accords + notes pincées, qui changent selon le cycle économique (crise = sombre, croissance = clair)
     et l'heure du jour du jeu. Elle se coupe quand la page est masquée et s'adoucit en pause.
   - Réglages (musique oui/non, volumes) : localStorage `billionaire-audio-v1`, hors sauvegarde de partie. s.sound=false coupe tout.
   - Ne démarre qu'après un premier geste du joueur (règle des navigateurs) ; jamais en test automatisé sauf `?son=1`. */
const AMB=(()=>{
 const KEY='billionaire-audio-v1';
 const prefs={music:true,mv:.5,sv:.8};
 try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof o.music==='boolean')prefs.music=o.music;
  if(Number.isFinite(o.mv))prefs.mv=Math.min(1,Math.max(0,o.mv));if(Number.isFinite(o.sv))prefs.sv=Math.min(1,Math.max(0,o.sv));}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}};
 const f=m=>440*Math.pow(2,(m-69)/12);
 const PROG={
  neutral:{len:8,bright:0,notes:[[57,60,64,67,71],[53,57,60,64,67],[48,55,59,62,64],[55,59,62,64,69]]},
  bright:{len:7,bright:.5,notes:[[60,64,67,71,74],[55,62,67,71,74],[57,64,67,72,76],[53,60,64,69,72]]},
  dark:{len:10,bright:-.45,notes:[[50,57,62,65,69],[46,53,58,62,65],[43,50,55,58,62],[45,52,57,61,65]]}
 };
 let ctx=null,musicBus=null,sfxBus=null,master=null,next=0,ci=0,mood='neutral',started=false,timer=null,chords=0,plucks=0;
 const sndOn=()=>typeof s==='undefined'||!s||s.sound!==false;
 function ensure(){
  if(ctx)return ctx;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  ctx=new AC();
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;
  master=ctx.createGain();master.gain.value=.9;master.connect(comp);comp.connect(ctx.destination);
  musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);
  sfxBus=ctx.createGain();sfxBus.gain.value=prefs.sv;sfxBus.connect(master);
  // écho diffus (réverbération simple) pour la musique
  const dly=ctx.createDelay(1.5);dly.delayTime.value=.43;
  const fb=ctx.createGain();fb.gain.value=.44;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;
  const wet=ctx.createGain();wet.gain.value=.5;
  musicBus.connect(dly);dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(wet);wet.connect(master);
  return ctx;
 }
 function resume(){const c=ensure();if(c&&c.state==='suspended')c.resume().catch(()=>{});return c;}
 /* ---- effets ---- */
 const tone=(c,o)=>{
  const t0=c.currentTime+(o.at||0),osc=c.createOscillator(),g=c.createGain();
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f,t0);
  if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t0+o.d);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(o.v,t0+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t0+o.d);
  osc.connect(g);g.connect(sfxBus);osc.start(t0);osc.stop(t0+o.d+.03);
 };
 const FX={
  click:c=>tone(c,{f:520,to:280,d:.045,v:.05}),
  cash:c=>{tone(c,{f:660,d:.07,v:.07,type:'triangle'});tone(c,{f:880,d:.17,v:.07,type:'triangle',at:.06});},
  alert:c=>tone(c,{f:190,to:140,d:.24,v:.06,type:'sawtooth'}),
  tab:c=>{tone(c,{f:700,to:980,d:.07,v:.022});tone(c,{f:1400,d:.05,v:.01,at:.02});},
  buy:c=>{tone(c,{f:523,d:.1,v:.06,type:'triangle'});tone(c,{f:784,d:.2,v:.06,type:'triangle',at:.07});},
  win:c=>[523,659,784,1047].forEach((m,i)=>tone(c,{f:m,d:.26,v:.055,type:'triangle',at:i*.07})),
  error:c=>{tone(c,{f:150,d:.12,v:.06,type:'square'});tone(c,{f:120,d:.16,v:.06,type:'square',at:.12});},
  fanfare:c=>{[[262,0],[330,.1],[392,.2],[523,.3]].forEach(([m,at])=>tone(c,{f:m,d:1.1,v:.05,type:'triangle',at,a:.03}));
   [523,659,784,1047].forEach(m=>tone(c,{f:m,d:1.6,v:.035,at:.45,a:.04}));}
 };
 function sfxPlay(type){
  if(!sndOn()||!FX[type])return;
  try{const c=resume();if(!c)return;FX[type](c);}catch{}
 }
 /* ---- musique ---- */
 const dayK=()=>typeof s==='undefined'||!s?0.5:.5+.5*Math.sin((s.t%240)/240*6.2832-1.5708);
 function pickMood(){
  if(typeof s==='undefined'||!s)return 'neutral';
  return s.cycle===3||s.cycle===4?'dark':(s.cycle===1||s.cycle===2||s.cycle===5)?'bright':'neutral';
 }
 function chord(t,P){
  const notes=P.notes[ci%P.notes.length];ci++;chords++;
  const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.Q.value=.7;
  const cut=Math.max(380,700+700*dayK()+900*P.bright);
  flt.frequency.setValueAtTime(cut*.7,t);flt.frequency.linearRampToValueAtTime(cut,t+P.len*.55);flt.frequency.linearRampToValueAtTime(cut*.75,t+P.len+2);
  flt.connect(musicBus);
  notes.forEach(m=>[-7,7].forEach(det=>{
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=f(m);o.detune.value=det;
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.022,t+2.4);g.gain.setValueAtTime(.022,t+P.len-.4);g.gain.linearRampToValueAtTime(.0001,t+P.len+3);
   o.connect(g);g.connect(flt);o.start(t);o.stop(t+P.len+3.1);
  }));
  const b=ctx.createOscillator(),bg=ctx.createGain();b.type='sine';b.frequency.value=f(notes[0]-12);
  bg.gain.setValueAtTime(.0001,t);bg.gain.linearRampToValueAtTime(.11,t+1.6);bg.gain.setValueAtTime(.11,t+P.len-.6);bg.gain.linearRampToValueAtTime(.0001,t+P.len+1.6);
  b.connect(bg);bg.connect(musicBus);b.start(t);b.stop(t+P.len+1.7);
 }
 function pluck(t,P){
  const notes=P.notes[(ci+P.notes.length-1)%P.notes.length],m=notes[1+Math.floor(Math.random()*(notes.length-1))]+12+(Math.random()<.3?12:0);
  const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=f(m);plucks++;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);
  o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+2.7);
 }
 function tick(){
  if(!ctx)return;
  const want=prefs.music&&sndOn()&&!document.hidden;
  const calm=typeof s!=='undefined'&&s&&session&&s.paused?.45:1;
  musicBus.gain.setTargetAtTime(want?prefs.mv*.95*calm:0,ctx.currentTime,.8);
  sfxBus.gain.setTargetAtTime(prefs.sv,ctx.currentTime,.1);
  if(!want||ctx.state!=='running')return;
  mood=pickMood();const P=PROG[mood];
  if(next<ctx.currentTime)next=ctx.currentTime+.15;
  while(next<ctx.currentTime+2.5){chord(next,P);next+=P.len-1.2;}
  if(Math.random()<(mood==='dark'?.35:.6))pluck(ctx.currentTime+.1+Math.random()*.8,P);
 }
 function start(){
  if(started)return;started=true;
  resume();timer=setInterval(tick,1000);tick();
 }
 function toggleMusic(v){prefs.music=typeof v==='boolean'?v:!prefs.music;save();if(prefs.music)start();resume();tick();ui();return prefs.music;}
 function setVol(kind,v){const x=Math.min(1,Math.max(0,Number(v)||0));if(kind==='music')prefs.mv=x;else prefs.sv=x;save();tick();}
 const ICON_ON='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>';
 const ICON_OFF='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>';
 function ui(){
  const b=byId('musicBtn');
  if(b){b.innerHTML=svgIcon(prefs.music?ICON_ON:ICON_OFF,18);b.setAttribute('aria-pressed',prefs.music?'true':'false');b.title=prefs.music?'Couper la musique':'Activer la musique';}
  const t=byId('ambToggle');if(t)t.textContent=prefs.music?'Musique : activée':'Musique : coupée';
 }
 return {sfx:sfxPlay,start,toggleMusic,setVol,ui,prefs,
  state:()=>({started,running:!!ctx&&ctx.state==='running',ctxState:ctx?ctx.state:'none',music:prefs.music,mv:prefs.mv,sv:prefs.sv,mood,chords,plucks}),
  tick,ensure};
})();
/* remplace le synthétiseur d'effets d'origine (même interface sfx.play) */
sfx.play=AMB.sfx;

(function ambInit(){
 const clock=byId('speedTop')||byId('clock');
 if(clock&&!byId('musicBtn')){
  const b=document.createElement('button');b.id='musicBtn';b.type='button';b.setAttribute('aria-label','Musique d’ambiance');
  clock.after(b);
 }
 AMB.ui();
 const auto=!navigator.webdriver||/[?&]son=1/.test(location.search);
 const first=()=>{if(auto&&AMB.prefs.music)AMB.start();else AMB.ensure();};
 ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,first,{once:true,capture:true}));
 document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('#musicBtn,#ambToggle');if(!t)return;
  AMB.toggleMusic();
 });
 document.addEventListener('input',e=>{
  if(e.target.id==='ambMusicVol')AMB.setVol('music',e.target.value/100);
  else if(e.target.id==='ambSfxVol'){AMB.setVol('sfx',e.target.value/100);}
 });
 document.addEventListener('change',e=>{if(e.target.id==='ambSfxVol')AMB.sfx('cash');});
 document.addEventListener('visibilitychange',()=>AMB.tick());
 /* petit « tic » doux à chaque changement de page */
 let lastTab=null;
 setInterval(()=>{if(typeof session==='undefined'||!session)return;if(lastTab!==null&&tab!==lastTab)AMB.sfx('tab');lastTab=tab;},250);
})();

/* bloc de réglages dans la page Paramètres */
function ambBlock(){
 const p=AMB.prefs;
 return '<section class="card amb-card"><h2>Ambiance sonore</h2>'
  +'<p class="muted">Musique générée en direct : elle devient sombre en période de crise et plus claire en croissance. Aucun fichier audio. L’interrupteur « Audio génératif » ci-dessus coupe tout.</p>'
  +'<div class="actions"><button type="button" id="ambToggle">'+(p.music?'Musique : activée':'Musique : coupée')+'</button></div>'
  +'<div class="form-row section"><label>Volume de la musique<input type="range" id="ambMusicVol" min="0" max="100" value="'+Math.round(p.mv*100)+'"></label>'
  +'<label>Volume des effets<input type="range" id="ambSfxVol" min="0" max="100" value="'+Math.round(p.sv*100)+'"></label></div></section>';
}
{const _stP=pages.settings;pages.settings=()=>_stP()+ambBlock();}
