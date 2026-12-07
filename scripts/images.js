// Générateur de visuels originaux : couvertures d’articles (SVG) et images Open Graph (SVG → PNG)
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const motifs = {
  Technologie: '<path d="M0 0h60v60H0z" fill="none"/><path d="M8 30h12l6-14 8 28 6-14h12" stroke="#20D957" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  Appareils: '<rect x="6" y="12" width="48" height="30" rx="4" stroke="#20D957" stroke-width="3" fill="none"/><path d="M22 50h16M30 42v8" stroke="#20D957" stroke-width="3" stroke-linecap="round"/>',
  Lecteurs: '<circle cx="30" cy="30" r="22" stroke="#20D957" stroke-width="3" fill="none"/><path d="M25 20l15 10-15 10z" fill="#20D957"/>',
  Réseau: '<path d="M8 24a32 32 0 0144 0M15 32a22 22 0 0130 0M22 40a12 12 0 0116 0" stroke="#20D957" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="47" r="3.5" fill="#20D957"/>',
  Accessibilité: '<rect x="6" y="12" width="48" height="36" rx="4" stroke="#20D957" stroke-width="3" fill="none"/><path d="M14 36h14M32 36h14M14 28h22" stroke="#20D957" stroke-width="3" stroke-linecap="round"/>',
  Confidentialité: '<rect x="14" y="26" width="32" height="24" rx="4" stroke="#20D957" stroke-width="3" fill="none"/><path d="M20 26v-6a10 10 0 0120 0v6" stroke="#20D957" stroke-width="3" fill="none"/><circle cx="30" cy="38" r="3" fill="#20D957"/>',
  Guide: '<rect x="12" y="8" width="36" height="44" rx="4" stroke="#20D957" stroke-width="3" fill="none"/><path d="M20 20h20M20 29h20M20 38h12" stroke="#20D957" stroke-width="3" stroke-linecap="round"/>',
  Installation: '<path d="M30 8v26M20 25l10 10 10-10" stroke="#20D957" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 36v10a4 4 0 004 4h32a4 4 0 004-4V36" stroke="#20D957" stroke-width="3" fill="none" stroke-linecap="round"/>',
  Conseils: '<path d="M30 6l20 8v14c0 12-8 22-20 26C18 50 10 40 10 28V14z" stroke="#20D957" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M21 29l6 6 12-12" stroke="#20D957" stroke-width="3" fill="none" stroke-linecap="round"/>',
};

const palettes = [
  ["#102A38", "#06120d"],
  ["#0d2b22", "#050a08"],
  ["#14273a", "#050807"],
  ["#0f3326", "#060908"],
];

function background(index, w, h) {
  const [a, b] = palettes[index % palettes.length];
  const cx = 70 + ((index * 37) % 25);
  return `<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <radialGradient id="glow" cx="${cx}%" cy="30%" r="60%"><stop offset="0" stop-color="#20D957" stop-opacity=".35"/><stop offset="1" stop-color="#20D957" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>`;
}

/** Couverture d’article (sans texte, motif selon la catégorie) */
export function coverSvg(article, index) {
  const motif = motifs[article.category] ?? motifs.Technologie;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  ${background(index, 1200, 630)}
  <g opacity=".12" transform="translate(-60 300) scale(6)">${motif}</g>
  <g transform="translate(760 170)">
    <circle cx="150" cy="150" r="150" fill="#20D957" opacity=".08"/>
    <circle cx="150" cy="150" r="110" fill="#050505" opacity=".6" stroke="#20D957" stroke-opacity=".5" stroke-width="2"/>
    <g transform="translate(90 90) scale(2)">${motif}</g>
  </g>
  <g fill="#20D957"><circle cx="120" cy="110" r="4" opacity=".7"/><circle cx="640" cy="520" r="3" opacity=".5"/><circle cx="1120" cy="80" r="5" opacity=".6"/></g>
  <rect x="80" y="470" width="220" height="6" rx="3" fill="#20D957"/>
  <rect x="80" y="490" width="140" height="6" rx="3" fill="#ffffff" opacity=".2"/>
</svg>`;
}

function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

/** Image Open Graph 1200×630 avec titre */
export function ogSvg({ title, kicker, brand, index }) {
  const lines = wrap(title, 26).slice(0, 4);
  const size = lines.length > 3 ? 58 : 66;
  const startY = 315 - ((lines.length - 1) * size * 1.15) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  ${background(index, 1200, 630)}
  <rect x="0" y="0" width="12" height="630" fill="#20D957"/>
  <text x="90" y="120" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="6" fill="#20D957">${esc(kicker.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="90" y="${startY + i * size * 1.15}" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="800" fill="#ffffff">${esc(l)}</text>`).join("\n  ")}
  <rect x="90" y="520" width="70" height="5" rx="2.5" fill="#20D957"/>
  <text x="180" y="531" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" letter-spacing="3" fill="#ffffff">${esc(brand)}</text>
</svg>`;
}
