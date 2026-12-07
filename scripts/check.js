// Vérifications après build : `npm run check`
// - liens internes et ressources (href, src, url() CSS) existants dans dist/
// - prix identiques à site.config.js sur l’accueil et la page Abonnements
// - chaque bannière hero utilisée uniquement sur sa page
import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { plans, site } from "../site.config.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const errors = [];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    out.push(...(e.isDirectory() ? await walk(p) : [p]));
  }
  return out;
}

async function exists(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const target = path.join(dist, clean);
  try {
    await access(clean.endsWith("/") ? path.join(target, "index.html") : target);
    return true;
  } catch {
    return false;
  }
}

const files = await walk(dist);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const cssFiles = files.filter((f) => f.endsWith(".css"));
let checked = 0;

for (const file of [...htmlFiles, ...cssFiles]) {
  const text = await readFile(file, "utf8");
  const refs = [
    ...[...text.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]),
  ].filter((u) => u.startsWith("/") && !u.startsWith("//"));
  for (const ref of new Set(refs)) {
    checked++;
    if (!(await exists(ref))) errors.push(`${path.relative(dist, file)} → lien cassé : ${ref}`);
  }
}

const page = (route) => readFile(path.join(dist, route, "index.html"), "utf8");
const home = await page("/");
const pricing = await page("/abonnements/");
for (const p of plans) {
  const re = new RegExp(`<h3 class="plan-name">${p.label}</h3>[\\s\\S]*?<p class="price">${p.price}<span>€</span>`);
  if (!re.test(home)) errors.push(`Accueil : carte ${p.label} ≠ ${p.price} €`);
  if (!re.test(pricing)) errors.push(`Abonnements : carte ${p.label} ≠ ${p.price} €`);
}
const recommended = plans.filter((p) => p.recommended).map((p) => p.label);

// Boutons « Commander » : lien WhatsApp avec le message exact de chaque formule
const waNumber = site.contact.whatsappNumber.replace(/\D/g, "");
if (waNumber) {
  const expected = (p) =>
    `Bonjour, je souhaite souscrire à un abonnement de ${p.months} mois au prix de ${p.price} €. Merci de m'indiquer les modalités de paiement et d'activation.`;
  for (const [name, html] of [["Accueil", home], ["Abonnements", pricing]]) {
    for (const p of plans) {
      const card = html.match(new RegExp(`<h3 class="plan-name">${p.label}</h3>[\\s\\S]*?<a class="button" href="([^"]+)"`));
      if (!card) { errors.push(`${name} : bouton Commander ${p.label} introuvable`); continue; }
      // décodage des entités HTML de l’attribut, comme le ferait le navigateur
      const href = card[1].replace(/&(amp|quot|lt|gt|#39);/g, (_, e) => ({ amp: "&", quot: '"', lt: "<", gt: ">", "#39": "'" })[e]);
      const url = new URL(href);
      if (url.host !== "wa.me" || url.pathname !== `/${waNumber}`) errors.push(`${name} : ${p.label} → mauvais numéro WhatsApp (${url.href})`);
      if (url.searchParams.get("text") !== expected(p)) errors.push(`${name} : ${p.label} → message WhatsApp incorrect : « ${url.searchParams.get("text")} »`);
    }
  }
}

if (!home.includes('class="hero hero-home"')) errors.push("Accueil : section hero-home absente");
if (!pricing.includes('class="pricing-hero-bg"')) errors.push("Abonnements : bannière pricing-hero absente");
if (!home.includes("iron-homepage-hero.webp") || home.includes("iron-pricing-hero")) errors.push("Accueil : mauvaise image hero préchargée");
if (!pricing.includes("iron-pricing-hero.webp") || pricing.includes("iron-homepage-hero")) errors.push("Abonnements : mauvaise image hero préchargée");
for (const f of htmlFiles) {
  const rel = path.relative(dist, f).replace(/\\/g, "/");
  if (rel === "index.html" || rel === "abonnements/index.html") continue;
  const t = await readFile(f, "utf8");
  if (/iron-(homepage|pricing)-hero/.test(t)) errors.push(`${rel} : utilise une bannière hero réservée`);
}

// Contact : aucune adresse e-mail ni formulaire ; WhatsApp seul moyen de contact direct
const decode = (s) => s.replace(/&(amp|quot|lt|gt|#39);/g, (_, e) => ({ amp: "&", quot: '"', lt: "<", gt: ">", "#39": "'" })[e]);
let waLinks = 0;
for (const f of htmlFiles) {
  const t = await readFile(f, "utf8");
  const rel = path.relative(dist, f).replace(/\\/g, "/");
  const text = t.replace(/<script[\s\S]*?<\/script>/g, "");
  if (/mailto:/i.test(t)) errors.push(`${rel} : lien mailto présent`);
  if (/e-?mail|courriel/i.test(text)) errors.push(`${rel} : mention d’e-mail présente`);
  if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(text)) errors.push(`${rel} : adresse e-mail présente`);
  if (/<form\b|formspree/i.test(t)) errors.push(`${rel} : formulaire présent`);
  if (/formulaire/i.test(text)) errors.push(`${rel} : mention de formulaire présente`);
  for (const m of t.matchAll(/href="(https:\/\/wa\.me\/[^"]*)"/g)) {
    waLinks++;
    const u = new URL(decode(m[1]));
    if (u.pathname !== `/${site.contact.whatsappNumber}`) errors.push(`${rel} : lien WhatsApp vers un autre numéro (${u.pathname})`);
    if (!u.searchParams.get("text")) errors.push(`${rel} : lien WhatsApp sans message`);
  }
}
const contactHtml = await page("/contact/");
if (!/class="button button-whatsapp button-block" href="https:\/\/wa\.me\//.test(contactHtml)) errors.push("Contact : bouton WhatsApp principal absent");

// Logo : présent dans l’en-tête et le pied de page de chaque page
const warnings = [];
const logoPath = `/assets/${site.logo.file}`;
let placeholderPages = 0;
for (const f of htmlFiles) {
  const t = await readFile(f, "utf8");
  const rel = path.relative(dist, f).replace(/\\/g, "/");
  const logos = (t.match(/<img class="logo" src="([^"]+)"/g) || []).length;
  if (logos < 2) errors.push(`${rel} : logo absent de l’en-tête ou du pied de page`);
  if (!t.includes(`src="${logoPath}"`)) placeholderPages++;
  if (/logo-placeholder|\/favicon\.svg/.test(t)) errors.push(`${rel} : logo ou favicon provisoire encore présent`);
  if (!/rel="icon" href="\/favicon-32\.png"/.test(t) || !t.includes('rel="apple-touch-icon"')) errors.push(`${rel} : favicons du logo officiel absents`);
}
// SEO technique : titres, Open Graph, hiérarchie des titres, fils d’Ariane, données structurées
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const canonicals = [];
for (const f of htmlFiles) {
  const t = await readFile(f, "utf8");
  const rel = path.relative(dist, f).replace(/\\/g, "/");
  const title = decode(t.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  if (!title || title.length > 60) errors.push(`${rel} : balise title absente ou trop longue (${title.length} car.)`);
  if (!/<meta property="og:image:alt" content="[^"]+">/.test(t)) errors.push(`${rel} : og:image:alt absent`);
  if (!/<meta name="twitter:image:alt" content="[^"]+">/.test(t)) errors.push(`${rel} : twitter:image:alt absent`);
  if (/rel="preload" href="\/assets\/styles\.css"/.test(t)) errors.push(`${rel} : préchargement CSS redondant`);
  const levels = [...t.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  if (levels.filter((l) => l === 1).length !== 1) errors.push(`${rel} : nombre de H1 ≠ 1`);
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) errors.push(`${rel} : saut de niveau H${levels[i - 1]} → H${l}`); });
  const graph = [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])["@graph"]);
  if (graph.some((n) => n["@type"] === "FAQPage") !== (rel === "faq/index.html")) errors.push(`${rel} : FAQPage doit figurer uniquement sur /faq/`);
  const crumbLd = graph.find((n) => n["@type"] === "BreadcrumbList");
  const crumbHtml = t.match(/<nav class="breadcrumb"[\s\S]*?<span aria-current="page">([^<]*)<\/span><\/nav>/)?.[1];
  if (crumbLd && crumbHtml !== undefined && decode(crumbHtml) !== crumbLd.itemListElement.at(-1).name) errors.push(`${rel} : fil d’Ariane visible ≠ BreadcrumbList (« ${decode(crumbHtml)} »)`);
  const canonical = t.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (canonical) canonicals.push(canonical);
  else if (!/<meta name="robots" content="noindex">/.test(t)) errors.push(`${rel} : ni canonical ni noindex`);
}
if (sitemapUrls.length !== canonicals.length || sitemapUrls.some((u) => !canonicals.includes(u))) errors.push(`sitemap.xml (${sitemapUrls.length} URL) ≠ pages indexables (${canonicals.length})`);

// Ressources publiées : chaque fichier de dist/assets doit être référencé par une page, le CSS ou une balise meta
const allText = (await Promise.all([...htmlFiles, ...cssFiles].map((f) => readFile(f, "utf8")))).join("\n");
for (const f of files.filter((f) => path.relative(dist, f).startsWith("assets"))) {
  const url = "/" + path.relative(dist, f).replace(/\\/g, "/");
  if (!allText.includes(url)) errors.push(`${url} : ressource publiée mais jamais utilisée`);
}

if (placeholderPages) warnings.push(`Logo officiel non utilisé sur ${placeholderPages} page(s) : assets/${site.logo.file} introuvable, visuel provisoire affiché.`);

console.log(`${htmlFiles.length} pages HTML, ${checked} liens/ressources internes vérifiés.`);
console.log(`SEO : ${canonicals.length} URL indexables = ${sitemapUrls.length} URL du sitemap, titles ≤ 60 car., og/twitter:image:alt, hiérarchie Hn, fils d’Ariane, FAQPage sur /faq/ uniquement.`);
console.log(`WhatsApp : ${waLinks} liens vérifiés vers +${site.contact.whatsappNumber}, aucun e-mail ni formulaire.`);
console.log(`Prix : ${plans.map((p) => `${p.label} ${p.price} €`).join(" · ")} · recommandé : ${recommended.join(", ")}`);
warnings.forEach((w) => console.log(`⚠ ${w}`));
if (errors.length) {
  console.error(`\n✖ ${errors.length} problème(s) :`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exitCode = 1;
} else {
  console.log("✔ Aucun lien cassé, prix cohérents, bannières hero correctement attribuées.");
}
