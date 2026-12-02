/* Icônes du menu : un trait de 1,7 px, mêmes proportions, couleur héritée du texte. */
const NAV_ICONS={
 home:'<path d="M4 11 12 4l8 7"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
 dashboard:'<rect x="4" y="4" width="7" height="8" rx="1"/><rect x="13" y="4" width="7" height="5" rx="1"/><rect x="13" y="11" width="7" height="9" rx="1"/><rect x="4" y="14" width="7" height="6" rx="1"/>',
 empire:'<path d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16 9 4.5 9-4.5"/>',
 alerts:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 work:'<rect x="3.5" y="8" width="17" height="11.5" rx="1.5"/><path d="M9 8V6.2c0-.9.7-1.7 1.7-1.7h2.6c1 0 1.7.8 1.7 1.7V8"/><path d="M3.5 13.5h17"/>',
 sidehustle:'<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
 flip:'<path d="M4 12 12 5l8 7"/><path d="M6 11v8h5"/><path d="M16.5 14v6M13.5 17h6"/>',
 business:'<rect x="5" y="4" width="10" height="16.5" rx="1"/><path d="M15 9.5h4v11h-4"/><path d="M8 8.5h4M8 12.5h4M8 16.5h4"/>',
 owned:'<rect x="4" y="5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16"/><path d="m9 14.8 2 2 4-4"/>',
 staff:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="10" r="2.3"/><path d="M16 14.5a4.5 4.5 0 0 1 5 4.5"/>',
 logistics:'<path d="M3 7h11v9.5H3z"/><path d="M14 10h4l3 3v3.5h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 stock:'<path d="M3.5 20h17"/><path d="m5 16 4-5 3 3 6-8"/><path d="M14.5 6H19v4.5"/>',
 crypto:'<path d="M12 3.5 19.5 8v8L12 20.5 4.5 16V8z"/><path d="M12 8.5v7M9 12h6"/>',
 angel:'<path d="M12 20.5v-8"/><path d="M12 12.5c0-4 3-6.5 7.5-6.5 0 4.2-2.5 6.5-7.5 6.5z"/><path d="M12 16c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
 estate:'<rect x="4" y="9" width="6" height="11.5"/><rect x="12" y="4" width="8" height="16.5"/><path d="M15 8h2M15 12h2M15 16h2M7 13v0"/>',
 bank:'<path d="M3.5 9 12 4l8.5 5z"/><path d="M6 11v6.5M10 11v6.5M14 11v6.5M18 11v6.5"/><path d="M4 20h16"/>',
 accounts:'<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
 world:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c3.2 3 3.2 14 0 17M12 3.5c-3.2 3-3.2 14 0 17"/>',
 holding:'<rect x="9" y="3.5" width="6" height="4" rx=".8"/><rect x="3.5" y="16.5" width="6" height="4" rx=".8"/><rect x="14.5" y="16.5" width="6" height="4" rx=".8"/><path d="M12 7.5v4.5M6.5 16.5V12h11v4.5"/>',
 research:'<path d="M9.5 3.5h5"/><path d="M10.5 3.5v6L5 19a1.3 1.3 0 0 0 1.1 2h11.8A1.3 1.3 0 0 0 19 19l-5.5-9.5v-6"/><path d="M8 15h8"/>',
 patents:'<path d="M6 3.5h9l3.5 3.5v10.5H6z"/><path d="M15 3.5V7h3.5"/><path d="M9 11h6M9 14h4"/><circle cx="17" cy="19" r="2.2"/>',
 luxury:'<path d="M6.5 4.5h11l3.5 5-9 10.5L3 9.5z"/><path d="M3 9.5h18M9.5 4.5 8 9.5l4 10.5M14.5 4.5 16 9.5 12 20"/>',
 rank:'<path d="M4 20.5h16"/><rect x="4.5" y="12" width="4.5" height="8.5"/><rect x="9.8" y="6" width="4.5" height="14.5"/><rect x="15.1" y="14" width="4.5" height="6.5"/>',
 news:'<path d="M4 6.5h13v13H6a2 2 0 0 1-2-2z"/><path d="M17 9.5h3v8a2 2 0 0 1-2 2"/><path d="M7.5 10h6M7.5 13.5h6"/>',
 achievements:'<path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8z"/>',
 settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
const svgIcon=(paths,size=18)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
const navIcon=(key,fallback='')=>NAV_ICONS[key]?svgIcon(NAV_ICONS[key]):esc(fallback);
const ICON_PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>';


