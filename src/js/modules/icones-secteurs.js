/* ===== Icônes par secteur (catalogue des entreprises) =====
   Même style que NAV_ICONS (trait fin de 1,7 px, couleur héritée). L'ordre suit `sectors` :
   Commerce, Services, Industrie, Technologie, Finance, Énergie, Transport, Santé. */
const SECTOR_ICONS=[
 '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
 '<path d="M3.5 19h17"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/><path d="M12 8.5v4"/><path d="M10.2 8.5h3.6"/>',
 '<path d="M3.5 20.5v-9l6 3.5v-3.5l6 3.5V5h5v15.5z"/><path d="M8 18h2M13.5 18h2"/>',
 '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="10" y="10" width="4" height="4"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
 '<path d="M3.5 9.5 12 4l8.5 5.5z"/><path d="M6 12v5.5M10 12v5.5M14 12v5.5M18 12v5.5"/><path d="M4 20.5h16"/>',
 '<path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z"/>',
 '<path d="M3 6.5h11v10H3z"/><path d="M14 10h4l3 3.2v3.3h-7"/><circle cx="7" cy="17.8" r="2"/><circle cx="17" cy="17.8" r="2"/>',
 '<path d="M12 20.5s-8-4.7-8-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.5-8 10.2-8 10.2z"/><path d="M12 11v4.4M9.8 13.2h4.4"/>'
];
/* Pastille ronde : icône du secteur `k` (indice dans `sectors`) ; chaîne vide si l'indice est inconnu. */
function sectorIco(k,size=22){
 const p=SECTOR_ICONS[k];
 return p?'<span class="sec-ico" data-sec="'+(k|0)+'" title="'+esc(sectors[k]||'')+'">'+svgIcon(p,size)+'</span>':'';
}
