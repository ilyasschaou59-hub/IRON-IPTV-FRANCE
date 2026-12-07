# IRON IPTV FRANCE : site web

Site statique généré par Node.js (aucun framework). Résultat dans `dist/`, prêt à déposer sur n’importe quel hébergeur (Netlify, Vercel, o2switch, OVH, Cloudflare Pages…).

## Commandes

```bash
npm install        # une seule fois
npm run build      # génère dist/
npm run serve      # aperçu sur http://localhost:4173
npm start          # build + aperçu
npm run check      # après le build : liens internes, prix, bannières hero, logo, liens WhatsApp, absence d’e-mail et de formulaire,
                   # SEO (titles ≤ 60 car., og/twitter:image:alt, hiérarchie Hn, fils d’Ariane, sitemap = pages indexables, ressources inutilisées)
```

## Bannières hero

| Page | Fichier |
| --- | --- |
| Accueil | `assets/img/iron-homepage-hero.jpg` |
| Abonnements | `assets/img/iron-pricing-hero.jpg` |

Pour remplacer une bannière, écrasez le fichier JPG en gardant le même nom, puis `npm run build`. Le JPG est publié tel quel ; une copie WebP plus légère est générée automatiquement dans `dist/`. La bannière Abonnements contient déjà le logo et le titre : le titre HTML est conservé pour le SEO mais masqué visuellement.

## Tout se modifie dans `site.config.js`

| Besoin | Champ |
| --- | --- |
| Prix / durées | `plans` |
| Avantages sur les cartes | `planFeatures` |
| Logo officiel | déposer le fichier original dans `assets/img/iron-logo.png` (fond transparent ; généré depuis une capture par `node scripts/prepare-logo.js "<capture.png>"`) : en-tête, pied de page, favicons et données structurées sont mis à jour au prochain build |
| WhatsApp (unique moyen de contact) | `contact.whatsappNumber`, `whatsappDisplay`, `whatsappDefaultMessage` (message général) et `whatsappOrderMessage` (boutons « Commander », `{mois}` / `{prix}` remplacés automatiquement) |
| Mentions légales, paiement, activation, remboursement | `business.*` |

Après chaque modification : `npm run build`. La compilation liste ce qui reste à compléter.

## Contenu

- Articles du blog et FAQ : `scripts/content.js`. Le suffixe « | IRON IPTV FRANCE » n’est ajouté à la balise title que si elle reste ≤ 60 caractères ; pour un titre d’article trop long, un champ facultatif `seoTitle` fournit une version courte (title uniquement, le H1 ne change pas).
- Le CSS publié dans `dist/` est minifié automatiquement ; modifiez toujours `assets/styles.css`.
- Gabarits des pages : `scripts/build.js`
- Styles : `assets/styles.css`, scripts navigateur : `assets/site.js`
- Visuels originaux : `assets/img/` ; couvertures et images Open Graph générées automatiquement.

## Déploiement

Publiez le contenu de `dist/` à la racine du domaine `https://ironiptvfrance.com`. `404.html`, `sitemap.xml` et `robots.txt` sont inclus. Pensez à soumettre le sitemap dans Google Search Console.
