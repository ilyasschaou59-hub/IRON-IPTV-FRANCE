// Jeu d’icônes SVG original (trait 1.8px, hérite de currentColor)
const s = (d, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const icons = {
  arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  hd: s('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M7 9v6M7 12h3.5M10.5 9v6M14 9v6h1.8a3 3 0 000-6H14z"/>'),
  devices: s('<rect x="2" y="4" width="14" height="10" rx="1.5"/><path d="M6 18h6M9 14v4"/><rect x="17" y="8" width="5" height="12" rx="1.2"/>'),
  support: s('<path d="M4 13v-1a8 8 0 0116 0v1"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/><path d="M19.5 19a3 3 0 01-3 3H13"/>'),
  guide: s('<path d="M4 4.5A1.5 1.5 0 015.5 3H18v15H5.5A1.5 1.5 0 004 19.5v-15z"/><path d="M4 19.5A1.5 1.5 0 005.5 21H20V6"/><path d="M8 7.5h6M8 11h4"/>'),
  tv: s('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  box: s('<rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 13h.01M10.5 13h3"/><path d="M8 5l4 4 4-4"/>'),
  phone: s('<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M11 18.5h2"/>'),
  tablet: s('<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  laptop: s('<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>'),
  player: s('<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>'),
  ball: s('<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5l4 3-1.5 4.5h-5L8 10.5z"/><path d="M12 2.5v5M16 10.5l5-1.5M14.5 15l3 4M9.5 15l-3 4M8 10.5L3 9"/>'),
  film: s('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>'),
  series: s('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 2.5l4 3.5 4-3.5"/><path d="M10 10.5l4.5 2.5-4.5 2.5z"/>'),
  kids: s('<circle cx="12" cy="12" r="9.5"/><path d="M8.5 14.5a4 4 0 007 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),
  mail: s('<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6l9 7 9-7"/>'),
  clock: s('<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/>'),
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.2a9.7 9.7 0 00-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1012 2.2zm0 17.7a8 8 0 01-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1112 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1 4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 001.7-1.2 2.1 2.1 0 00.1-1.2c0-.2-.2-.2-.5-.4z"/></svg>`,
};
