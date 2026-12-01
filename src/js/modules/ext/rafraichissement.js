/* Les pages de ces trois systèmes se rafraîchissent toutes les ~5 s simulées (fin de chantier, nouvelles annonces, brevets délivrés) */
let lastExtPaint=-99;
const _refreshLive=refreshLive;
refreshLive=function(){
 if(['flip','angel','patents','rivalry','tenders','margin','auction','media','distress','trade','studio'].includes(tab)&&s.t-lastExtPaint>=5){lastExtPaint=s.t;render(true);return;}
 _refreshLive();
};

