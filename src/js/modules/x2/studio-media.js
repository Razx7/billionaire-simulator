/* ---------- Studio média ---------- */
const mediaTypes=[['Podcast',1,1,60],['Magazine',1.6,.95,110],['Chaîne vidéo',2.5,.9,180],['Réseau social',4,.8,260]];
const mediaSponsors=[['Marque locale',1.25,20,35],['Marque nationale',1.6,100,50],['Groupe international',2.1,400,65]];
const mediaContentLabels=['Aucun programme','Programmes simples','Programmes soignés','Production premium'];
const MEDIA_MAX=4, SPONSOR_TERM=1500;
const mediaLaunchCost=t=>round(s.v4.x2.media.cap*mediaTypes[t][1]*3);
const mediaUpgradeCost=c=>round(s.v4.x2.media.cap*mediaTypes[c.type][1]*3*c.level*.8);
function groupRep(){
 const own=s.businesses.map((b,i)=>b?reputation(b):null).filter(v=>v!==null);
 return own.length?sum(own,v=>v)/own.length:35;
}
function mediaRevenueDay(c,rep=groupRep()){
 const sponsorOn=c.sponsor>=0&&c.sponsorEnd>s.t&&c.sponsorBad===0&&c.audience>=mediaSponsors[c.sponsor][2]&&rep>=mediaSponsors[c.sponsor][3];
 return round(c.audience*s.v4.x2.media.cap*.00016*mediaTypes[c.type][2]*(1+.15*(c.level-1))*(.7+rep/150)*macro()[1]*(sponsorOn?mediaSponsors[c.sponsor][1]:1));
}
function mediaDaily(){
 const e=s.v4.x2.media;
 e.cap=Math.max(300,round(worth()*.0015));
 const rep=groupRep(), d=day();
 e.channels.forEach((c,i)=>{
  if(c.content>0){
   const pay=round(c.content*e.cap*.003);
   if(!spend(pay)){c.content=0;log('Programmes suspendus',mediaTypes[c.type][0]+' : fonds insuffisants.','bad');}
  }
  const room=mediaTypes[c.type][3]*c.level;
  c.audience=Math.max(.5,c.audience*(1+.025*(1+c.content)*(.4+rep/100)*Math.max(0,1-c.audience/room))+.05*c.level);
  if(c.sponsor>=0){
   const sp=mediaSponsors[c.sponsor];
   if(c.sponsorEnd<=s.t){log('Contrat de sponsoring terminé',sp[0]+' · '+mediaTypes[c.type][0]+'.','info');c.sponsor=-1;}
   else if(c.audience<sp[2]||rep<sp[3]){c.sponsorBad++;if(c.sponsorBad>=3){log('Sponsor parti',sp[0]+' quitte '+mediaTypes[c.type][0]+' (audience ou réputation trop basses).','bad');c.sponsor=-1;c.sponsorBad=0;}}
   else c.sponsorBad=0;
  }
  const rev=mediaRevenueDay(c,rep);
  give(rev);journal('Revenus médias',rev,mediaTypes[c.type][0]);
  if(c.audience>=20&&hash32(x2Salt()+71,d,i)<.006){
   e.scandals++;
   e.crisis={until:s.t+240,channel:i,before:c.audience,cost:round(e.cap*.5)};
   c.audience*=.75;
   s.businesses.forEach(b=>{if(b)b.rep=Math.max(0,b.rep-4);});
   rivalLog('Polémique',mediaTypes[c.type][0]+' fait scandale : audience −25 %. Un communiqué de crise limite les dégâts.','bad');
  }
 });
 if(e.crisis&&e.crisis.until<=s.t)e.crisis=null;
}

function extrasDay2(){
 ensureX2();
 rivalDaily();tendersDaily();marginDaily();mediaDaily();
}

onDay(extrasDay2);
