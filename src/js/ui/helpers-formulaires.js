const $=byId;
const entry=(label,id,value='',type='text',attrs='')=>'<label>'+label+'<input type="'+type+'" id="'+id+'" value="'+esc(value)+'" '+attrs+'></label>';
const opts=(list,selected)=>list.map(([i,label])=>'<option value="'+esc(i)+'"'+(String(i)===String(selected)?' selected':'')+'>'+esc(label)+'</option>').join('');
const select=(label,id,list,selected)=>'<label>'+label+'<select id="'+id+'">'+opts(list,selected)+'</select></label>';
const positionOptions=countries.map((c,i)=>[i,c.name]);
const chooseCountry=(id,selected=s.profile.country,label='Pays')=>select(label,id,positionOptions,selected);
const countryLabel=i=>esc(place(i).name);
const logoOptions=LOGOS.map(x=>[x,x]);
const tabIndex=k=>tabs.findIndex(t=>t[0]===k);
const jump=(label,k,main=false)=>button(label,'go',tabIndex(k),0,false,main?'primary':'');
const checkLabel=(label,id,value)=>'<label><input id="'+id+'" type="checkbox"'+(value?' checked':'')+'>'+label+'</label>';
const newsStamp=()=>s.log.at(-1);
function filterList(rows,format,size=12){
 const q=catalogFilter.trim().toLocaleLowerCase('fr');
 let filtered=rows.filter(x=>!q||format(x).toLocaleLowerCase('fr').includes(q));
 if(listingMode==='asc')filtered=filtered.sort((a,b)=>format(a).localeCompare(format(b),'fr'));
 if(listingMode==='desc')filtered=filtered.sort((a,b)=>format(b).localeCompare(format(a),'fr'));
 const pages=Math.max(1,Math.ceil(filtered.length/size));listingPage=clip(listingPage,0,pages-1);
 const nav='<div class="filterbar">'+button('Précédent','filterPrev',0,0,listingPage===0)+'<small>Page '+(listingPage+1)+' / '+pages+' · '+filtered.length+' résultats</small>'+button('Suivant','filterNext',0,0,listingPage+1>=pages)+'</div>';
 return [filtered.slice(listingPage*size,(listingPage+1)*size),nav];
}
function filters(extra=[]){
 return '<div class="filterbar">'+entry('Rechercher','catalogSearch',catalogFilter,'search','placeholder="Nom, secteur ou catégorie"')
  +select('Afficher','listingMode',[['all','Catalogue'],...extra,['asc','Tri A à Z'],['desc','Tri Z à A']],listingMode)+'</div>';
}
