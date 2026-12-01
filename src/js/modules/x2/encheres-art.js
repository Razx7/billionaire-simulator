/* ---------- Salle des ventes ---------- */
const ART_BUCKET=1200, ART_LOTS=3, ART_PREMIUM=.08, ART_SELL_FEE=.10, ART_HOLD=300, ART_MAX=12;
const artArtists=['Élise Marchetti','Tomás Valdivia','Hana Kuroda','Lucien Aubrac','Mira Okonkwo','Jonas Berg','Inès Carvalho','Pavel Sokolov','Claire Deshaies','Amadou Keïta'];
const artTitles=['Nocturne rouge','La grande baigneuse','Étude pour un horizon','Les toits de Lisbonne','Silence bleu','Autoportrait au chapeau','Marée haute','Composition n°7','Le grand salon','Jardin d’hiver','Fragments d’un été','Port de nuit'];
const artMedia=['Huile sur toile','Acrylique sur toile','Sculpture en bronze','Photographie, tirage unique','Encre sur papier','Technique mixte'];
const artInterest=['Peu d’amateurs','Intérêt modéré','Très disputée'];
function artLot(k){
 const e=s.v4.x2.art, h=n=>hash32(x2Salt()+97,e.bucket,k*19+n);
 const est=round(e.cap*(.5+1.5*h(1))), v=est*Math.exp((h(2)-.5)*1.1);
 const cls=h(3)<.35?0:h(3)<.75?1:2;
 const lim=v*[.55+.25*h(4),.75+.25*h(4),.95+.2*h(4)][cls];
 const sig=clip(Math.round(3+Math.log(v/est)*3+(h(5)-.5)*2.4),1,5);
 const shown=h(6)<.7?cls:clip(cls+(h(7)<.5?-1:1),0,2);
 return {k,est,v,lim,cls,shown,sig,artist:artArtists[Math.floor(h(8)*artArtists.length)],title:artTitles[Math.floor(h(9)*artTitles.length)],media:artMedia[Math.floor(h(10)*artMedia.length)]};
}

