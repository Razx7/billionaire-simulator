const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let button=(label,action,i=0,j=0,disabled=false,cls='')=>
 '<button class="'+cls+'" data-action="'+action+'" data-i="'+i+'" data-j="'+j+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const heading=(title,description)=>'<div class="heading'+(typeof banCls==='function'?banCls():'')+'"><h1>'+(typeof tabIco==='function'&&session&&tabIco(tab)?'<span class="h-ico">'+tabIco(tab)+'</span>':'')+title+'</h1><p class="muted">'+description+'</p></div>';
const metrics=items=>'<div class="detail">'+items.map(([k,v])=>'<span>'+k+'</span><span>'+v+'</span>').join('')+'</div>';
const tile=(k,v,cls='')=>'<div class="card"><small>'+k+'</small><strong class="metric '+cls+'">'+v+'</strong></div>';
const cards=items=>'<div class="grid">'+items.join('')+'</div>';
const chart=()=>'<div class="chart"><canvas tabindex="0" aria-label="Graphique interactif. Utilisez les flèches gauche et droite pour explorer les valeurs."></canvas><span class="hint" hidden></span></div>';
const jobDuration=()=>s.job?.duration??duration(s.job.i);
const jobStatus=()=>s.job?'<div class="card section"><strong>'+jobs[s.job.i].name+'</strong> · '+(s.job.end-s.t)+' s restantes<progress max="'+jobDuration()+'" value="'+(jobDuration()-(s.job.end-s.t))+'"></progress></div>':'';
const nextGoal=()=>goals.findIndex((g,i)=>!s.claimed.includes(i));
const renoCost=(p,i)=>round(properties[i][1]*(.12+p.level*.064));

