// Générateur statique IRON IPTV FRANCE : `npm run build` → dossier dist/
import { cp, mkdir, rm, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { site, plans, planFeatures, currency } from "../site.config.js";
import { articles, faqs } from "./content.js";
import { icons } from "./icons.js";
import { coverSvg, ogSvg } from "./images.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const PUBLISHED = "2026-12-06";
const domain = site.domain.replace(/\/$/, "");
const pages = [];
const warnings = [];

// ------------------------------------------------------------------ helpers
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const abs = (route) => `${domain}${route}`;
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
const fmtPrice = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","));
const perMonth = (p) => (p.price / p.months).toFixed(2).replace(".", ",");
const bestPlan = () => [...plans].sort((a, b) => a.price / a.months - b.price / b.months)[0];
const frDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const todo = (label) => `<span class="todo">${esc(label)} : à compléter</span>`;
const wa = site.contact.whatsappNumber.replace(/\D/g, "");
const waDisplay = site.contact.whatsappDisplay || (wa ? `+${wa}` : "");
const orderMessage = (plan) =>
  site.contact.whatsappOrderMessage.replaceAll("{mois}", String(plan.months)).replaceAll("{prix}", fmtPrice(plan.price));
// encodeURIComponent laisse « ' » tel quel : on l’encode aussi (%27) pour que le lien
// reste identique une fois échappé dans l’attribut href.
const waLink = (message) => `https://wa.me/${wa}?text=${encodeURIComponent(message).replace(/'/g, "%27")}`;
// Logo : fichier officiel si présent, sinon visuel provisoire (avec avertissement).
// Les dimensions intrinsèques sont lues dans le fichier → proportions d’origine conservées.
const logoFileAbs = path.join(root, "assets", site.logo.file);
const isPlaceholderLogo = await access(logoFileAbs).then(() => false, () => true);
const logoFile = isPlaceholderLogo ? site.logo.fallback : site.logo.file;
const logoSrc = `/assets/${logoFile}`;
const logoMeta = await sharp(path.join(root, "assets", logoFile)).metadata();
const logoImg = (extra = "") =>
  `<img class="logo" src="${logoSrc}" alt="${esc(site.logo.alt)}" width="${logoMeta.width}" height="${logoMeta.height}" decoding="async"${extra}>`;

// Minification CSS prudente : supprime commentaires et espaces superflus sans jamais
// toucher au contenu des chaînes ("…", '…'), donc ni aux url("data:…") ni aux content: "".
// Les espaces significatifs (combinateur descendant, calc(a + b), « and » des media
// queries) sont conservés : seuls ceux qui entourent { } ; , > et qui suivent « : » sont retirés.
function minifyCss(css) {
  let out = "";
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") {
      const end = css.indexOf(c, i + 1);
      if (end < 0) throw new Error("minifyCss : chaîne CSS non fermée");
      out += css.slice(i, end + 1);
      i = end;
    } else if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      if (end < 0) throw new Error("minifyCss : commentaire CSS non fermé");
      i = end + 1;
    } else if (/\s/.test(c)) {
      if (!out.endsWith(" ")) out += " ";
    } else if ("{};,>".includes(c)) {
      out = out.replace(/ $/, "");
      if (c === "}" && out.endsWith(";")) out = out.slice(0, -1); // dernier « ; » d’un bloc
      out += c;
      while (/\s/.test(css[i + 1] ?? "")) i++;
    } else if (c === ":") {
      out += c;
      while (/\s/.test(css[i + 1] ?? "")) i++;
    } else {
      out += c;
    }
  }
  return out.trim() + "\n";
}

async function writePage(route, html, { sitemap = true, priority = "0.6" } = {}) {
  const file = route === "/404" ? path.join(dist, "404.html") : path.join(dist, route, "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  // Espace insécable entre un montant et « € » (évite « 15 » / « € » sur deux lignes)
  await writeFile(file, html.replace(/(\d) €/g, "$1 €"), "utf8");
  if (sitemap) pages.push({ route, priority });
}

// -------------------------------------------------------------------- shell
const heroImages = {
  "/": "iron-homepage-hero",
  "/abonnements/": "iron-pricing-hero",
};

// Image Open Graph par défaut : le même texte sert à la générer (buildImages) et à son attribut alt.
const ogDefault = {
  title: "Tout votre divertissement, sur tous vos écrans.",
  kicker: `Abonnements dès ${fmtPrice(Math.min(...plans.map((p) => p.price)))} €`,
};
const ogDefaultAlt = `${site.name} : ${ogDefault.title} ${ogDefault.kicker}`;

// Longueur maximale conseillée d’une balise <title> (au-delà, Google la tronque).
const TITLE_MAX = 60;

function shell({ title, description, route, body, schema = [], ogImage = "/assets/og/og-default.png", ogImageAlt = ogDefaultAlt, type = "website", fullTitle = false, noindex = false }) {
  const hero = heroImages[route];
  const heroPreload = hero
    ? `<link rel="preload" as="image" href="/assets/img/${hero}.webp" type="image/webp" fetchpriority="high">`
    : "";
  // Le suffixe « | IRON IPTV FRANCE » n’est ajouté que s’il tient dans la limite ;
  // sinon le titre seul est utilisé (le nom du site reste dans og:site_name).
  const suffixed = `${title} | ${site.name}`;
  const pageTitle = fullTitle || suffixed.length > TITLE_MAX ? title : suffixed;
  const canonical = abs(route);
  const graph = [organizationSchema(), ...schema];
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
  <meta name="theme-color" content="#050505">
  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="${site.locale}">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(pageTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(abs(ogImage))}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(pageTitle)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(abs(ogImage))}">
  <meta name="twitter:image:alt" content="${esc(ogImageAlt)}">
  ${isPlaceholderLogo
    ? '<link rel="icon" href="/favicon.svg" type="image/svg+xml">'
    : '<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">\n  <link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">'}
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  ${heroPreload}
  <link rel="stylesheet" href="/assets/styles.css">
  <script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": graph })}</script>
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  ${header(route)}
  <main id="contenu">${body}</main>
  ${footer()}
  ${wa ? `<a class="wa-float" href="${esc(waLink(site.contact.whatsappDefaultMessage))}" target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp">${icons.whatsapp}</a>` : ""}
  <script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

function organizationSchema() {
  const org = {
    "@type": "Organization",
    "@id": `${domain}/#organization`,
    name: site.name,
    url: `${domain}/`,
    logo: abs(logoSrc),
  };
  if (site.business.legalName) org.legalName = site.business.legalName;
  if (wa) org.contactPoint = { "@type": "ContactPoint", contactType: "customer service", telephone: `+${wa}`, availableLanguage: "French" };
  return org;
}

const breadcrumbSchema = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, route], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(route) })),
});

function header(route) {
  const links = [["/", "Accueil"], ["/abonnements/", "Abonnements"], ["/faq/", "FAQ"], ["/blog/", "Blog"], ["/contact/", "Contact"]];
  const current = (r) => (r === "/" ? route === "/" : route.startsWith(r));
  return `<header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="${esc(site.name)}, retour à l’accueil">
        ${logoImg()}
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation" aria-label="Ouvrir le menu"><span></span></button>
      <nav class="site-nav" id="navigation" aria-label="Navigation principale">
        ${links.map(([r, label]) => `<a href="${r}"${current(r) ? ' aria-current="page"' : ""}>${label}</a>`).join("\n        ")}
        <a class="button button-small" href="/abonnements/#offres">Commander ${icons.arrow}</a>
      </nav>
    </div>
  </header>`;
}

function footer() {
  const contactLines = [
    wa ? `<a href="${esc(waLink(site.contact.whatsappDefaultMessage))}" target="_blank" rel="noopener">WhatsApp : ${esc(waDisplay)}</a>` : "",
    `<a href="/contact/">Page contact</a>`,
  ].join("");
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="/" aria-label="${esc(site.name)}, accueil">${logoImg(' loading="lazy"')}</a>
          <p>${esc(site.name)} : vos programmes en streaming sur Smart TV, box Android, smartphone, tablette et ordinateur, avec des formules de 3 à 18 mois.</p>
        </div>
        <div>
          <h2 class="footer-title">Navigation</h2>
          <div class="footer-links">
            <a href="/">Accueil</a>
            <a href="/abonnements/">Abonnements</a>
            <a href="/faq/">FAQ</a>
            <a href="/blog/">Blog</a>
          </div>
        </div>
        <div>
          <h2 class="footer-title">Informations</h2>
          <div class="footer-links">
            <a href="/conditions-generales/">Conditions générales</a>
            <a href="/politique-de-confidentialite/">Confidentialité</a>
            <a href="/politique-de-remboursement/">Remboursement</a>
            <a href="/mentions-legales/">Mentions légales</a>
          </div>
        </div>
        <div>
          <h2 class="footer-title">Contact</h2>
          <div class="footer-links">${contactLines}</div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(site.name)}. Tous droits réservés.</p>
        <p><a href="/mentions-legales/">Mentions légales</a> · <a href="/conditions-generales/">CGV</a></p>
      </div>
    </div>
  </footer>`;
}

// -------------------------------------------------------------- components
function pageHero(eyebrow, titleHtml, lead, crumbs) {
  const bc = crumbs
    ? `<nav class="breadcrumb" aria-label="Fil d’Ariane">${crumbs.map(([n, r], i) => (i < crumbs.length - 1 ? `<a href="${r}">${esc(n)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(n)}</span>`)).join("")}</nav>`
    : "";
  return `<section class="page-hero"><div class="container">
    ${bc}<span class="eyebrow">${eyebrow}</span>
    <h1>${titleHtml}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ""}
  </div></section>`;
}

function orderHref(plan) {
  return wa
    ? waLink(orderMessage(plan))
    : "/contact/";
}

function pricingCards() {
  return `<div class="pricing-grid">${plans
    .map(
      (plan, i) => `<article class="price-card${plan.recommended ? " recommended" : ""}" data-reveal style="--delay:${i * 0.08}s">
      ${plan.recommended ? '<span class="badge">Recommandé</span>' : ""}
      <h3 class="plan-name">${esc(plan.label)}</h3>
      <p class="plan-tagline">${esc(plan.tagline)}</p>
      <p class="price">${fmtPrice(plan.price)}<span>€</span></p>
      <p class="price-month">soit <strong>${perMonth(plan)} €</strong> par mois</p>
      <div class="price-rule"></div>
      <ul class="plan-features">
        <li>Accès pendant ${plan.months} mois</li>
        ${planFeatures.map((f) => `<li>${esc(f)}</li>`).join("")}
      </ul>
      <a class="button" href="${esc(orderHref(plan))}"${wa ? ' target="_blank" rel="noopener"' : ""} aria-label="Commander l’abonnement ${esc(plan.label)} à ${fmtPrice(plan.price)} euros">Commander ${icons.arrow}</a>
    </article>`,
    )
    .join("")}</div>`;
}

function pricingSection({ heading = true } = {}) {
  return `<section class="section section-alt" id="offres">
    <div class="container">
      ${heading ? `<div class="section-heading center">
        <span class="eyebrow">Nos abonnements</span>
        <h2>Choisissez votre <span class="accent">formule</span></h2>
        <p>Quatre durées, le même service. La formule ${bestPlan().label.toLowerCase()} offre le meilleur prix mensuel : ${perMonth(bestPlan())} € par mois.</p>
      </div>` : `<h2 class="sr-only">Choisissez votre formule</h2>`}
      ${pricingCards()}
    </div>
  </section>`;
}

const faqList = (items) => `<div class="faq-list">${items
  .map((f, i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.question)}</summary><div class="faq-answer"><p>${esc(f.answer)}</p></div></details>`)
  .join("")}</div>`;

const faqSchema = (items) => ({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

function ctaBand(title = "Prêt à <span class=\"accent\">commencer ?</span>", text = "Choisissez votre formule en quelques secondes. Une question avant de vous lancer ? Notre équipe vous répond.") {
  return `<section class="section"><div class="container"><div class="cta-band" data-reveal>
    <h2>${title}</h2><p>${text}</p>
    <div class="hero-actions"><a class="button" href="/abonnements/#offres">Voir les abonnements ${icons.arrow}</a><a class="button button-ghost" href="/contact/">Nous contacter</a></div>
  </div></div></section>`;
}

const devices = [
  ["tv", "Smart TV", "Samsung, LG, Android TV"],
  ["box", "Box Android", "Box et clés TV"],
  ["phone", "Smartphone", "Android et iPhone"],
  ["tablet", "Tablette", "Android et iPad"],
  ["laptop", "Ordinateur", "Windows et macOS"],
  ["player", "Lecteurs multimédias", "Applications compatibles"],
];

// -------------------------------------------------------------------- pages
function homePage() {
  const min = Math.min(...plans.map((p) => p.price));
  const body = `<section class="hero hero-home">
    <div class="hero-bg" role="img" aria-label="Spectateur regardant un programme sportif sur un grand téléviseur éclairé en vert"></div>
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">Streaming premium en France</span>
        <h1>Tout votre divertissement, <span class="accent">sur tous vos écrans.</span></h1>
        <p class="lead">Films, séries, sport et divertissement en haute qualité sur Smart TV, box Android, smartphone, tablette et ordinateur. Choisissez votre durée, nous vous guidons pour le reste.</p>
        <div class="hero-actions">
          <a class="button" href="/abonnements/#offres">Voir les abonnements ${icons.arrow}</a>
          <a class="button button-ghost" href="/contact/">Poser une question</a>
        </div>
        <div class="hero-stats">
          <div class="stat"><strong>${fmtPrice(min)} €</strong><span>Formule<br>de départ</span></div>
          <div class="stat"><strong>${plans.length}</strong><span>Durées<br>au choix</span></div>
          <div class="stat"><strong>${devices.length}</strong><span>Types<br>d’appareils</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-heading center">
        <span class="eyebrow">Pourquoi ${esc(site.name)}</span>
        <h2>Une expérience pensée pour <span class="accent">le confort.</span></h2>
        <p>Une installation simple, une image soignée et une équipe francophone pour vous accompagner.</p>
      </div>
      <div class="feature-grid">
        <article class="feature-card" data-reveal><div class="icon-box">${icons.hd}</div><h3>Image haute qualité</h3><p>Une lecture fluide en haute définition, ajustée à votre connexion pour limiter les coupures et les temps de chargement.</p></article>
        <article class="feature-card" data-reveal style="--delay:.1s"><div class="icon-box">${icons.devices}</div><h3>Tous vos appareils</h3><p>Smart TV, box Android, smartphone, tablette ou ordinateur : profitez de vos programmes sur l’écran de votre choix.</p></article>
        <article class="feature-card" data-reveal style="--delay:.2s"><div class="icon-box">${icons.support}</div><h3>Installation guidée</h3><p>Un guide clair pour chaque appareil et une assistance en français pour répondre à vos questions.</p></article>
      </div>
    </div>
  </section>

  ${pricingSection()}

  <section class="section">
    <div class="container">
      <div class="section-heading center">
        <span class="eyebrow">Compatibilité</span>
        <h2>Un abonnement, <span class="accent">tous vos écrans.</span></h2>
        <p>Le service fonctionne sur les principaux appareils du foyer. Vous avez un doute sur votre modèle ? Demandez-nous avant de commander.</p>
      </div>
      <div class="device-grid">
        ${devices.map(([icon, name, caption], i) => `<div class="device-card" data-reveal style="--delay:${i * 0.06}s">${icons[icon]}<strong>${name}</strong><span>${caption}</span></div>`).join("")}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="promo" data-reveal>
        <div class="promo-bg" aria-hidden="true"></div>
        <div>
          <span class="eyebrow">Sport & divertissement</span>
          <h2>Vivez chaque match <span class="accent">comme au stade.</span></h2>
          <p>Grands rendez-vous sportifs, films, séries, documentaires et programmes jeunesse : retrouvez vos moments forts sur grand écran, avec une image nette et un son immersif.</p>
          <div class="hero-actions"><a class="button" href="/abonnements/#offres">Choisir ma formule ${icons.arrow}</a></div>
        </div>
        <div class="category-grid">
          <div class="category-tile">${icons.ball}<strong>Sport</strong><span>Les grands événements en direct</span></div>
          <div class="category-tile">${icons.film}<strong>Cinéma</strong><span>Films pour toute la famille</span></div>
          <div class="category-tile">${icons.series}<strong>Séries</strong><span>Vos histoires préférées</span></div>
          <div class="category-tile">${icons.kids}<strong>Jeunesse</strong><span>Programmes pour les enfants</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container">
      <div class="section-heading center">
        <span class="eyebrow">Comment ça marche</span>
        <h2>Prêt en <span class="accent">3 étapes.</span></h2>
        <p>De la commande au premier programme, tout est simple.</p>
      </div>
      <div class="steps-grid">
        <article class="step-card" data-reveal><h3>Choisissez votre formule</h3><p>Sélectionnez la durée qui vous convient : 3, 6, 12 ou 18 mois.</p></article>
        <article class="step-card" data-reveal style="--delay:.1s"><h3>Recevez vos accès</h3><p>Après confirmation, vous recevez vos informations de connexion et le guide adapté à votre appareil.</p></article>
        <article class="step-card" data-reveal style="--delay:.2s"><h3>Profitez du spectacle</h3><p>Installez le lecteur, connectez-vous et lancez vos programmes favoris.</p></article>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-heading center">
        <span class="eyebrow">Questions fréquentes</span>
        <h2>Vous avez des <span class="accent">questions ?</span></h2>
      </div>
      ${faqList(faqs.slice(0, 4))}
      <p class="center" style="margin-top:34px"><a class="button button-ghost" href="/faq/">Voir toutes les questions</a></p>
    </div>
  </section>

  ${ctaBand()}`;
  return shell({
    title: `${site.name} | Abonnement streaming dès ${fmtPrice(min)} €`,
    fullTitle: true,
    description: site.description,
    route: "/",
    body,
    schema: [
      { "@type": "WebSite", "@id": `${domain}/#website`, name: site.name, url: `${domain}/`, inLanguage: "fr-FR", publisher: { "@id": `${domain}/#organization` } },
      // FAQPage uniquement sur /faq/ (évite le balisage dupliqué des mêmes questions)
    ],
  });
}

function productSchema() {
  return {
    "@type": "Product",
    name: `Abonnement ${site.name}`,
    description: "Abonnement de streaming disponible en formules de 3, 6, 12 et 18 mois.",
    brand: { "@type": "Brand", name: site.name },
    image: abs("/assets/og/og-default.png"),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: currency,
      lowPrice: Math.min(...plans.map((p) => p.price)),
      highPrice: Math.max(...plans.map((p) => p.price)),
      offerCount: plans.length,
      offers: plans.map((p) => ({ "@type": "Offer", name: `Abonnement ${p.label}`, price: p.price, priceCurrency: currency, url: abs(`/abonnements/#offres`) })),
    },
  };
}

function pricingPage() {
  const prices = plans.map((p) => `${p.months} mois à ${fmtPrice(p.price)} €`).join(", ");
  const faqSubset = faqs.filter((f) => /paiement|activé|remboursement|appareils/i.test(f.question));
  // Bannière fournie : le logo et le titre « Abonnements » sont intégrés à l’image,
  // le titre HTML reste présent pour le SEO et l’accessibilité mais masqué visuellement.
  const body = `<section class="pricing-hero" aria-labelledby="titre-abonnements">
    <div class="pricing-hero-bg" role="img" aria-label="IRON TV PRO, Abonnements : choisissez le plan qui vous convient. Téléviseur, tablette et ordinateur portable diffusant des films et du sport."></div>
    <div class="container">
      <h1 id="titre-abonnements" class="sr-only">Abonnements ${esc(site.name)} : choisissez le plan qui vous convient</h1>
    </div>
  </section>
  <section class="pricing-intro"><div class="container">
    <nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><span aria-current="page">Abonnements</span></nav>
    <p class="lead">Une seule offre, quatre durées : ${plans.map((p) => `<strong>${esc(p.label.toLowerCase())} à ${fmtPrice(p.price)} €</strong>`).join(", ")}. La formule ${bestPlan().label.toLowerCase()} revient à seulement ${perMonth(bestPlan())} € par mois.</p>
  </div></section>
  ${pricingSection({ heading: false })}
  <section class="section">
    <div class="container">
      <div class="section-heading center"><span class="eyebrow">Inclus dans chaque formule</span><h2>Le même service, <span class="accent">quelle que soit la durée.</span></h2></div>
      <div class="feature-grid">
        <article class="feature-card" data-reveal><div class="icon-box">${icons.devices}</div><h3>Multi-appareils</h3><p>Smart TV, box Android, smartphone, tablette et ordinateur.</p></article>
        <article class="feature-card" data-reveal style="--delay:.1s"><div class="icon-box">${icons.guide}</div><h3>Guide d’installation</h3><p>Des instructions pas à pas adaptées à votre appareil.</p></article>
        <article class="feature-card" data-reveal style="--delay:.2s"><div class="icon-box">${icons.support}</div><h3>Assistance en français</h3><p>Une question ? ${wa ? "Écrivez-nous directement sur WhatsApp" : "Consultez la page Contact"}.</p></article>
      </div>
    </div>
  </section>
  <section class="section section-alt"><div class="container">
    <div class="section-heading center"><span class="eyebrow">Avant de commander</span><h2>Les questions <span class="accent">les plus posées</span></h2></div>
    ${faqList(faqSubset)}
  </div></section>
  ${ctaBand("Une question avant de <span class=\"accent\">choisir ?</span>", "Indiquez-nous votre appareil et la formule qui vous intéresse : nous vous répondons avec les informations utiles.")}`;
  return shell({
    title: "Abonnements et tarifs",
    description: `Tarifs ${site.name} : ${prices}. Paiement unique, compatible Smart TV, box Android, mobile et PC.`,
    route: "/abonnements/",
    body,
    schema: [productSchema(), breadcrumbSchema([["Accueil", "/"], ["Abonnements", "/abonnements/"]])],
  });
}

function contactPage() {
  // WhatsApp est l’unique moyen de contact direct (aucune adresse e-mail, aucun formulaire).
  const waAttrs = 'target="_blank" rel="noopener"';
  const mainButton = wa
    ? `<a class="button button-whatsapp button-block" href="${esc(waLink(site.contact.whatsappDefaultMessage))}" ${waAttrs}>${icons.whatsapp} Écrire sur WhatsApp</a>`
    : `<span class="button button-whatsapp button-block" aria-disabled="true">${icons.whatsapp} WhatsApp bientôt disponible</span>`;
  const planButtons = wa
    ? `<h3 class="wa-plans-title">Commander directement</h3>
      <div class="wa-plans">${plans
        .map((p) => `<a class="button button-small${p.recommended ? "" : " button-dark"}" href="${esc(orderHref(p))}" ${waAttrs} aria-label="Commander l’abonnement ${esc(p.label)} à ${fmtPrice(p.price)} euros sur WhatsApp">${esc(p.label)} · ${fmtPrice(p.price)} €</a>`)
        .join("")}</div>
      <p class="wa-note">Chaque bouton ouvre WhatsApp avec un message prérempli pour la formule choisie.</p>`
    : "";
  const body = `${pageHero("Contact", `Parlons de votre <span class="accent">abonnement.</span>`, "Une question sur une formule, la compatibilité de votre appareil ou l’installation ? Écrivez-nous sur WhatsApp, nous vous répondons rapidement.", [["Accueil", "/"], ["Contact", "/contact/"]])}
  <section class="content-section"><div class="container contact-grid">
    <div>
      <span class="eyebrow">Nous joindre</span>
      <h2>Une équipe <span class="accent">à votre écoute.</span></h2>
      <p class="muted">Pour une réponse rapide, précisez votre appareil et la formule qui vous intéresse.</p>
      ${wa ? `<div class="contact-option"><div class="icon-box">${icons.whatsapp}</div><div><h3>WhatsApp</h3><p>Notre unique canal de contact direct, pour vos questions comme pour vos commandes.</p><a class="text-link" href="${esc(waLink(site.contact.whatsappDefaultMessage))}" ${waAttrs}>${esc(waDisplay)} ${icons.arrow}</a></div></div>` : ""}
      ${site.business.supportHours ? `<div class="contact-option"><div class="icon-box">${icons.clock}</div><div><h3>Disponibilité</h3><p>${esc(site.business.supportHours)}</p></div></div>` : ""}
      <div class="contact-option"><div class="icon-box">${icons.guide}</div><div><h3>Questions fréquentes</h3><p>La réponse à votre question s’y trouve peut-être déjà.</p><a class="text-link" href="/faq/">Consulter la FAQ ${icons.arrow}</a></div></div>
    </div>
    <div class="contact-card" id="whatsapp">
      <h2>Écrivez-nous sur WhatsApp</h2>
      <p>Indiquez votre appareil et votre question : nous vous répondons directement dans la conversation.</p>
      ${mainButton}
      ${planButtons}
    </div>
  </div></section>`;
  return shell({
    title: "Contact",
    description: `Contactez ${site.name} sur WhatsApp : questions sur les abonnements, la compatibilité des appareils ou l’installation.`,
    route: "/contact/",
    body,
    schema: [{ "@type": "ContactPage", name: `Contact ${site.name}`, url: abs("/contact/") }, breadcrumbSchema([["Accueil", "/"], ["Contact", "/contact/"]])],
  });
}

function faqPage() {
  const body = `${pageHero("Centre d’aide", `Questions <span class="accent">fréquentes.</span>`, "Appareils, installation, activation, paiement, assistance, connexion Internet et remboursement : retrouvez ici les réponses essentielles.", [["Accueil", "/"], ["FAQ", "/faq/"]])}
  <section class="content-section"><div class="container">
    ${faqList(faqs)}
  </div></section>
  ${ctaBand("Vous ne trouvez pas <span class=\"accent\">votre réponse ?</span>", "Écrivez-nous en précisant votre appareil et votre question : nous revenons vers vous rapidement.")}`;
  return shell({
    title: "FAQ : questions fréquentes",
    description: `FAQ ${site.name} : appareils compatibles, installation, activation de l’abonnement, moyens de paiement, support technique, connexion Internet et remboursement.`,
    route: "/faq/",
    body,
    schema: [faqSchema(faqs), breadcrumbSchema([["Accueil", "/"], ["FAQ", "/faq/"]])],
  });
}

const coverPath = (a) => `/assets/blog/${a.slug}.svg`;

function articleCard(a, { featured = false, level = "h2" } = {}) {
  return `<article class="article-card${featured ? " article-featured" : ""}" data-reveal>
    <div class="cover"><img src="${coverPath(a)}" width="1200" height="630" alt="" loading="${featured ? "eager" : "lazy"}"></div>
    <div class="article-body">
      <p class="article-meta">${esc(a.category)} · ${esc(a.readTime)}</p>
      <${level}><a href="/blog/${a.slug}/">${esc(a.title)}</a></${level}>
      <p>${esc(a.description)}</p>
      <span class="text-link">Lire l’article ${icons.arrow}</span>
    </div>
  </article>`;
}

function blogPage() {
  const [first, ...rest] = articles;
  const body = `${pageHero("Le blog", `Guides streaming, <span class="accent">appareils et technologie.</span>`, "Conseils pratiques pour choisir vos appareils, optimiser votre connexion et profiter du streaming en toute sécurité.", [["Accueil", "/"], ["Blog", "/blog/"]])}
  <section class="content-section"><div class="container"><div class="article-grid">
    ${articleCard(first, { featured: true })}
    ${rest.map((a) => articleCard(a)).join("")}
  </div></div></section>`;
  return shell({
    title: "Blog : streaming, appareils, technologie",
    description: "Guides en français sur le streaming, les lecteurs multimédias, les Smart TV, le Wi-Fi et la sécurité des appareils connectés.",
    route: "/blog/",
    body,
    schema: [
      { "@type": "Blog", name: `Blog ${site.name}`, url: abs("/blog/"), inLanguage: "fr-FR", blogPost: articles.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: abs(`/blog/${a.slug}/`) })) },
      breadcrumbSchema([["Accueil", "/"], ["Blog", "/blog/"]]),
    ],
  });
}

const anchor = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function relatedArticles(article, n = 3) {
  // Les articles marqués autoRelated: false ne sont proposés ailleurs que via extraLinks.
  const pool = articles.filter((a) => a.slug !== article.slug && a.autoRelated !== false);
  const same = pool.filter((a) => a.category === article.category);
  const others = pool.filter((a) => a.category !== article.category);
  const idx = articles.indexOf(article);
  others.sort((a, b) => ((articles.indexOf(a) - idx + articles.length) % articles.length) - ((articles.indexOf(b) - idx + articles.length) % articles.length));
  return [...same, ...others].slice(0, n);
}

// Texte d’article : échappé, puis seuls les liens internes écrits [texte](/chemin/) deviennent des liens.
const rich = (text) => esc(text).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
const paragraphsHtml = (items = []) => items.map((p) => `<p>${rich(p)}</p>`).join("");
// Date réelle de publication de l’article (champ `published`), à défaut celle des premiers articles.
const publishedOf = (article) => article.published || PUBLISHED;

function articlePage(article) {
  const route = `/blog/${article.slug}/`;
  const related = relatedArticles(article);
  const crumbs = [["Accueil", "/"], ["Blog", "/blog/"], [article.title, route]];
  const published = publishedOf(article);
  const sections = article.sections
    .map(
      (s) =>
        `<h2 id="${anchor(s.heading)}">${esc(s.heading)}</h2>${paragraphsHtml(s.paragraphs)}${(s.subsections || [])
          .map((sub) => `<h3>${esc(sub.heading)}</h3>${paragraphsHtml(sub.paragraphs)}`)
          .join("")}`,
    )
    .join("");
  // FAQ de l’article : affichée en accordéon (même style que la page FAQ), sans balisage
  // FAQPage, réservé à la page /faq/.
  const faqHtml = article.faq?.length
    ? `<h2 id="questions-frequentes">Questions fréquentes</h2><div class="faq-list article-faq">${article.faq
        .map((f, i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.question)}</summary><div class="faq-answer"><p>${rich(f.answer)}</p></div></details>`)
        .join("")}</div>`
    : "";
  // Liens « Pour aller plus loin » : articles complémentaires choisis (extraLinks), puis articles proches
  const furtherLinks = [
    ...(article.extraLinks || []).map((slug) => articles.find((a) => a.slug === slug) ?? (() => { throw new Error(`extraLinks : article inconnu « ${slug} » (${article.slug})`); })()),
    ...related,
  ].filter((a, i, all) => all.indexOf(a) === i);
  const body = `${pageHero(`${esc(article.category)} · ${esc(article.readTime)} de lecture`, esc(article.title), esc(article.description), crumbs)}
  <section class="content-section"><div class="container article-layout">
    <article class="article-content">
      <figure class="article-cover"><img src="${coverPath(article)}" width="1200" height="630" alt="Illustration de l’article : ${esc(article.title)}"></figure>
      <p class="legal-updated">Publié le <time datetime="${published}">${frDate(published)}</time> par l’équipe ${esc(site.name)}</p>
      <p>${esc(article.description)}</p>
      ${sections}${faqHtml}
      <h2 id="pour-aller-plus-loin">Pour aller plus loin</h2>
      <ul>
        ${furtherLinks.map((r) => `<li><a href="/blog/${r.slug}/">${esc(r.title)}</a></li>`).join("")}
        <li><a href="/faq/">Consultez notre FAQ</a> sur la compatibilité, l’installation et la connexion Internet.</li>
      </ul>
      <p class="article-info">Article d’information générale. Les menus et réglages peuvent varier selon le fabricant, le modèle et la version du logiciel : référez-vous à la documentation officielle de votre appareil.</p>
    </article>
    <aside class="article-aside">
      <nav class="aside-card" aria-label="Sommaire de l’article"><h2>Sommaire</h2><ol>${article.sections.map((s) => `<li><a href="#${anchor(s.heading)}">${esc(s.heading)}</a></li>`).join("")}${faqHtml ? `<li><a href="#questions-frequentes">Questions fréquentes</a></li>` : ""}<li><a href="#pour-aller-plus-loin">Pour aller plus loin</a></li></ol></nav>
      <div class="aside-card aside-cta"><h2>Abonnements ${esc(site.name)}</h2><p>Formules de 3 à 18 mois, dès ${fmtPrice(Math.min(...plans.map((p) => p.price)))} €. Compatible avec tous vos écrans.</p><a class="button button-small button-block" href="/abonnements/#offres">Voir les offres ${icons.arrow}</a></div>
    </aside>
  </div></section>
  <section class="section section-alt"><div class="container">
    <div class="section-heading"><span class="eyebrow">À lire aussi</span><h2>Articles <span class="accent">similaires</span></h2></div>
    <div class="article-grid">${related.map((r) => articleCard(r, { level: "h3" })).join("")}</div>
  </div></section>`;
  return shell({
    title: article.seoTitle || article.title,
    description: article.description,
    route,
    type: "article",
    ogImage: `/assets/og/${article.slug}.png`,
    ogImageAlt: `${article.title} (${article.category}), ${site.name}`,
    body,
    schema: [
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.description,
        image: abs(`/assets/og/${article.slug}.png`),
        datePublished: published,
        dateModified: published,
        inLanguage: "fr-FR",
        articleSection: article.category,
        mainEntityOfPage: abs(route),
        author: { "@id": `${domain}/#organization` },
        publisher: { "@id": `${domain}/#organization` },
      },
      breadcrumbSchema(crumbs),
    ],
  });
}

// ------------------------------------------------------------- legal pages
const b = site.business;
const contactSentence = () =>
  wa
    ? `sur WhatsApp au <a href="${esc(waLink(site.contact.whatsappDefaultMessage))}" target="_blank" rel="noopener">${esc(waDisplay)}</a>`
    : `via la <a href="/contact/">page Contact</a>`;

const legalPages = [
  {
    route: "/mentions-legales/",
    title: "Mentions légales",
    description: `Mentions légales du site ${site.domain} : éditeur, directeur de la publication et hébergeur.`,
    html: () => `<h2>Éditeur du site</h2>
      <dl>
        <dt>Nom commercial</dt><dd>${esc(site.name)}</dd>
        <dt>Raison sociale</dt><dd>${b.legalName ? esc(b.legalName) : todo("Raison sociale")}${b.legalForm ? ` (${esc(b.legalForm)})` : ""}</dd>
        <dt>Immatriculation</dt><dd>${b.registration ? esc(b.registration) : todo("SIREN / RCS")}</dd>
        <dt>Adresse</dt><dd>${b.address ? esc(b.address) : todo("Adresse")}</dd>
        <dt>Contact</dt><dd>${wa ? `WhatsApp : <a href="${esc(waLink(site.contact.whatsappDefaultMessage))}" target="_blank" rel="noopener">${esc(waDisplay)}</a>` : todo("Moyen de contact")}</dd>
        <dt>Directeur de la publication</dt><dd>${b.publicationDirector ? esc(b.publicationDirector) : todo("Nom")}</dd>
      </dl>
      <h2>Hébergement</h2>
      <p>${b.host ? esc(b.host) : todo("Nom et adresse de l’hébergeur")}</p>
      <h2>Propriété intellectuelle</h2>
      <p>La structure du site, ses textes, illustrations et éléments graphiques sont la propriété de ${esc(site.name)}, sauf mention contraire. Toute reproduction sans autorisation préalable est interdite.</p>
      <h2>Données personnelles</h2>
      <p>Le traitement de vos données est décrit dans notre <a href="/politique-de-confidentialite/">politique de confidentialité</a>.</p>`,
  },
  {
    route: "/politique-de-confidentialite/",
    title: "Politique de confidentialité",
    description: `Comment ${site.name} collecte et protège vos données personnelles, et comment exercer vos droits (RGPD).`,
    html: () => `<p>${esc(site.name)} accorde une grande importance à la protection de vos données personnelles. Cette politique explique quelles données sont collectées sur ${esc(site.domain)}, pourquoi, et comment exercer vos droits conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.</p>
      <h2>Responsable du traitement</h2>
      <p>${b.legalName ? esc(b.legalName) : todo("Raison sociale")}${b.address ? `, ${esc(b.address)}` : ""}. Contact : ${contactSentence()}.</p>
      <h2>Données collectées</h2>
      <p>Ce site ne propose aucune saisie de données ni création de compte : il ne collecte directement aucune donnée personnelle. Lorsque vous nous contactez sur WhatsApp, nous recevons votre numéro de téléphone, votre nom de profil WhatsApp et le contenu de vos messages, y compris la formule qui vous intéresse.</p>
      <h2>Finalités et base légale</h2>
      <p>Ces données servent uniquement à répondre à vos demandes et, le cas échéant, à traiter votre commande. Le traitement repose sur les mesures précontractuelles prises à votre demande et sur notre intérêt légitime à répondre aux messages reçus.</p>
      <h2>Destinataires et sous-traitants</h2>
      <p>Vos données ne sont ni vendues ni louées. Les échanges WhatsApp sont traités par WhatsApp (groupe Meta), qui peut traiter des données hors de l’Union européenne dans le cadre des garanties prévues par le RGPD. Son utilisation est soumise à ses propres conditions et à sa politique de confidentialité.</p>
      <h2>Cookies et mesure d’audience</h2>
      <p>Ce site n’utilise ni cookie publicitaire ni outil de mesure d’audience. L’hébergeur peut enregistrer des journaux techniques (adresse IP, date, page consultée) nécessaires à la sécurité et au bon fonctionnement du site.</p>
      <h2>Durée de conservation</h2>
      <p>Les données issues des demandes de contact sont conservées le temps nécessaire au traitement de votre demande et au suivi de la relation commerciale, dans le respect des durées légales applicables.</p>
      <h2>Vos droits</h2>
      <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Pour les exercer, contactez-nous ${contactSentence()}. Vous pouvez également introduire une réclamation auprès de la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener">www.cnil.fr</a>).</p>`,
  },
  {
    route: "/conditions-generales/",
    title: "Conditions générales de vente",
    description: `Conditions générales de vente des abonnements ${site.name} : formules, prix, commande, paiement, activation et droit de rétractation.`,
    html: () => `<h2>1. Objet</h2>
      <p>Les présentes conditions régissent la vente des abonnements proposés par ${esc(site.name)}${b.legalName ? ` (${esc(b.legalName)})` : ""} sur le site ${esc(site.domain)}. Toute commande implique leur acceptation.</p>
      <h2>2. Formules et prix</h2>
      <p>Les formules disponibles sont : ${plans.map((p) => `${esc(p.label.toLowerCase())} pour ${fmtPrice(p.price)} €`).join(", ")}. Les prix sont indiqués en euros et correspondent au montant total de la formule. ${esc(site.name)} se réserve le droit de modifier ses prix ; le prix applicable est celui affiché au moment de la commande.</p>
      <h2>3. Commande</h2>
      <p>La commande s’effectue en prenant contact avec ${esc(site.name)} ${contactSentence()}, en précisant la formule choisie. La commande est confirmée après validation du paiement.</p>
      <h2>4. Paiement</h2>
      <p>${b.paymentMethods.length ? `Moyens de paiement acceptés : ${esc(b.paymentMethods.join(", "))}.` : `Les moyens de paiement disponibles sont communiqués avant toute transaction. ${todo("Liste des moyens de paiement")}`}</p>
      <h2>5. Activation et durée</h2>
      <p>${b.activationDelay ? `L’abonnement est activé ${esc(b.activationDelay)}.` : `L’abonnement est activé après confirmation du paiement. ${todo("Délai d’activation")}`} Il court pour la durée de la formule choisie à compter de son activation.</p>
      <h2>6. Utilisation du service</h2>
      <p>Le client s’engage à utiliser le service conformément à la législation en vigueur. La qualité de lecture dépend notamment de la connexion Internet et de l’équipement du client.</p>
      <h2>7. Droit de rétractation et remboursement</h2>
      <p>Les modalités de rétractation et de remboursement sont détaillées dans notre <a href="/politique-de-remboursement/">politique de remboursement</a>.</p>
      <h2>8. Réclamations et médiation</h2>
      <p>Pour toute réclamation, contactez-nous ${contactSentence()}. Conformément au Code de la consommation, le client peut recourir gratuitement à un médiateur de la consommation. ${todo("Coordonnées du médiateur")}</p>
      <h2>9. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit français.</p>`,
  },
  {
    route: "/politique-de-remboursement/",
    title: "Politique de remboursement",
    description: `Politique de remboursement et droit de rétractation pour les abonnements ${site.name}.`,
    html: () => `${b.refundTerms ? `<h2>Nos conditions</h2><p>${esc(b.refundTerms)}</p>` : `<h2>Nos conditions</h2><p>${todo("Conditions de remboursement de l’entreprise")}</p>`}
      <h2>Droit de rétractation</h2>
      <p>Conformément au Code de la consommation, le consommateur dispose en principe d’un délai de 14 jours pour exercer son droit de rétractation, sous réserve des exceptions prévues par la loi, notamment pour un service pleinement exécuté avant la fin de ce délai ou dont l’exécution a commencé avec son accord exprès.</p>
      <h2>Comment faire une demande</h2>
      <p>Contactez-nous ${contactSentence()} en indiquant votre nom, la formule souscrite, la date de commande et le motif de votre demande. Nous vous répondrons dans les meilleurs délais.</p>
      <h2>Avant de commander</h2>
      <p>Pour éviter toute déception, vérifiez la compatibilité de votre appareil et la qualité de votre connexion. En cas de doute, <a href="/contact/">contactez-nous</a> avant l’achat.</p>`,
  },
];

function legalPage(p) {
  const crumbs = [["Accueil", "/"], [p.title, p.route]];
  return shell({
    title: p.title,
    description: p.description,
    route: p.route,
    body: `${pageHero("Informations légales", esc(p.title), "", crumbs)}
    <section class="content-section"><article class="container legal-copy">
      <p class="legal-updated">Dernière mise à jour : ${frDate(BUILD_DATE)}</p>
      ${p.html()}
    </article></section>`,
    schema: [breadcrumbSchema(crumbs)],
  });
}

function notFoundPage() {
  return shell({
    title: "Page introuvable",
    description: "La page demandée n’existe pas ou a été déplacée.",
    route: "/404",
    noindex: true,
    body: `${pageHero("Erreur 404", `Page <span class="accent">introuvable.</span>`, "La page que vous cherchez n’existe pas ou a été déplacée.")}
    <section class="content-section"><div class="container hero-actions" style="margin-top:0"><a class="button" href="/">Retour à l’accueil ${icons.arrow}</a><a class="button button-ghost" href="/abonnements/">Voir les abonnements</a></div></section>`,
  });
}

// -------------------------------------------------------------------- images
async function buildImages() {
  // Bannières hero : le JPG d’origine est copié tel quel ; une copie WebP plus légère
  // est générée dans dist/ uniquement (même cadrage, mêmes dimensions).
  for (const name of Object.values(heroImages)) {
    const jpg = path.join(root, "assets/img", `${name}.jpg`);
    try {
      await access(jpg);
    } catch {
      throw new Error(`Image hero manquante : assets/img/${name}.jpg`);
    }
    await sharp(jpg).webp({ quality: 82 }).toFile(path.join(dist, "assets/img", `${name}.webp`));
  }
  await mkdir(path.join(dist, "assets/blog"), { recursive: true });
  await mkdir(path.join(dist, "assets/og"), { recursive: true });
  for (const [i, a] of articles.entries()) {
    await writeFile(path.join(dist, `assets/blog/${a.slug}.svg`), coverSvg(a, i), "utf8");
    await sharp(Buffer.from(ogSvg({ title: a.title, kicker: a.category, brand: site.name, index: i }))).png({ compressionLevel: 9, palette: true }).toFile(path.join(dist, `assets/og/${a.slug}.png`));
  }
  await sharp(Buffer.from(ogSvg({ title: ogDefault.title, kicker: ogDefault.kicker, brand: site.name, index: 0 })))
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(dist, "assets/og/og-default.png"));

  if (!isPlaceholderLogo) {
    // Favicons générés à partir du logo officiel : redimensionnement proportionnel
    // (fit: contain, aucune déformation), fond transparent ; fond noir de la marque
    // pour l’icône iOS qui n’accepte pas la transparence.
    const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
    // Compression PNG sans perte (zlib niveau 9, filtrage adaptatif) : pixels visibles identiques.
    const pngOpt = { compressionLevel: 9, adaptiveFiltering: true, effort: 10 };
    // Logo publié dans dist/ : même fichier, ré-encodé sans perte (l’original dans assets/ n’est pas modifié).
    await sharp(logoFileAbs).png(pngOpt).toFile(path.join(dist, "assets", site.logo.file));
    for (const size of [32, 192]) {
      await sharp(logoFileAbs).resize(size, size, { fit: "contain", background: transparent }).png(pngOpt).toFile(path.join(dist, `favicon-${size}.png`));
    }
    const inner = await sharp(logoFileAbs).resize(150, 150, { fit: "contain", background: transparent }).png().toBuffer();
    await sharp({ create: { width: 180, height: 180, channels: 4, background: "#050505" } })
      .composite([{ input: inner, gravity: "center" }])
      .png(pngOpt)
      .toFile(path.join(dist, "apple-touch-icon.png"));
    return;
  }
  // Favicon provisoire tant que le logo officiel est absent
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#050505"/><rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="#20D957" stroke-opacity=".5" stroke-width="2"/><path d="M18 16h8v32h-8zM30 16h16v7H38v6h7v7h-7v5h8v7H30z" fill="#20D957"/></svg>`;
  await writeFile(path.join(dist, "favicon.svg"), favicon, "utf8");
  await sharp(Buffer.from(favicon)).resize(180, 180).png().toFile(path.join(dist, "apple-touch-icon.png"));
}

// --------------------------------------------------------------------- run
function checkConfig() {
  if (isPlaceholderLogo) warnings.push(`Logo officiel introuvable : assets/${site.logo.file}. Visuel provisoire affiché ; déposez le fichier puis relancez le build.`);
  if (!site.contact.whatsappNumber) warnings.push("Numéro WhatsApp non renseigné (site.contact.whatsappNumber) : aucun moyen de contact direct n’est affiché.");
  const missing = ["legalName", "registration", "address", "publicationDirector", "host"].filter((k) => !b[k]);
  if (missing.length) warnings.push(`Mentions légales incomplètes : ${missing.join(", ")}.`);
  if (!b.paymentMethods.length) warnings.push("Moyens de paiement non renseignés (business.paymentMethods).");
  if (!b.activationDelay) warnings.push("Délai d’activation non renseigné (business.activationDelay).");
  if (!b.refundTerms) warnings.push("Conditions de remboursement non renseignées (business.refundTerms).");
}

checkConfig();
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
// Le visuel provisoire du logo n’est publié que s’il est réellement utilisé.
await cp(path.join(root, "assets"), path.join(dist, "assets"), {
  recursive: true,
  filter: (src) => isPlaceholderLogo || path.resolve(src) !== path.join(root, "assets", site.logo.fallback),
});
await buildImages();
// CSS publié minifié (la source assets/styles.css reste lisible)
await writeFile(path.join(dist, "assets/styles.css"), minifyCss(await readFile(path.join(root, "assets/styles.css"), "utf8")), "utf8");

await writePage("/", homePage(), { priority: "1.0" });
await writePage("/abonnements/", pricingPage(), { priority: "0.9" });
await writePage("/contact/", contactPage(), { priority: "0.7" });
await writePage("/faq/", faqPage(), { priority: "0.7" });
await writePage("/blog/", blogPage(), { priority: "0.8" });
for (const a of articles) await writePage(`/blog/${a.slug}/`, articlePage(a), { priority: "0.6" });
for (const p of legalPages) await writePage(p.route, legalPage(p), { priority: "0.3" });
await writePage("/404", notFoundPage(), { sitemap: false });

await writeFile(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ route, priority }) => `  <url><loc>${esc(abs(route))}</loc><lastmod>${route.startsWith("/blog/") && route !== "/blog/" ? publishedOf(articles.find((a) => route === `/blog/${a.slug}/`)) : BUILD_DATE}</lastmod><priority>${priority}</priority></url>`).join("\n")}
</urlset>
`,
  "utf8",
);
await writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${domain}/sitemap.xml\n`, "utf8");

console.log(`✔ ${pages.length + 1} pages générées dans dist/ (+ sitemap.xml, robots.txt, images).`);
if (warnings.length) {
  console.log(`\n⚠ À compléter dans site.config.js :`);
  warnings.forEach((w) => console.log(`  - ${w}`));
}
