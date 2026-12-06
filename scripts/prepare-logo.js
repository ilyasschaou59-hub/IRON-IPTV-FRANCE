// Prépare le logo IRON TV PRO à partir d’une capture sur fond blanc.
// Usage : node scripts/prepare-logo.js "<capture.png>" [facteur=6]
//
// 1. Recadrage sur le logo (marge de 1 px).
// 2. Suppression du fond blanc sans halo :
//    - pixels nettement colorés → opaques, couleur d’origine inchangée ;
//    - pixels de bord (anticrénelage) → alpha estimé par projection sur la couleur
//      du pixel plein le plus proche, couleur « décontaminée » du blanc ;
//    - pixels quasi blancs → transparents.
// 3. Agrandissement progressif (Mitchell, alpha prémultiplié) + accentuation légère.
// Aucun élément n’est redessiné : seules les données de la capture sont utilisées.
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [src, factorArg] = process.argv.slice(2);
if (!src) throw new Error('Usage : node scripts/prepare-logo.js "<capture.png>" [facteur]');
const factor = Number(factorArg) || 6;
const out = path.join(root, "assets/img/iron-logo.png");

const FULL = 120; // écart au blanc (canal max) au-delà duquel un pixel est considéré plein
const NOISE = 10; // en dessous : fond
const RADIUS = 3;

const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const rgb = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const dist = ([r, g, b]) => Math.max(255 - r, 255 - g, 255 - b);

// 1. Boîte englobante
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dist(rgb(x, y)) > NOISE) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(H - 1, y1 + 1);
const cw = x1 - x0 + 1, ch = y1 - y0 + 1;

// 2. Détourage
const rgba = Buffer.alloc(cw * ch * 4);
for (let y = 0; y < ch; y++) {
  for (let x = 0; x < cw; x++) {
    const c = rgb(x + x0, y + y0);
    const d = dist(c);
    const o = (y * cw + x) * 4;
    let color = c, alpha = 0;
    if (d >= FULL) {
      alpha = 1;
    } else if (d > NOISE) {
      // pixel plein le plus proche
      let best = null, bestD2 = Infinity;
      for (let dy = -RADIUS; dy <= RADIUS; dy++) for (let dx = -RADIUS; dx <= RADIUS; dx++) {
        const X = x + x0 + dx, Y = y + y0 + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const n = rgb(X, Y);
        if (dist(n) < FULL) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; best = n; }
      }
      if (best) {
        const v = c.map((k) => 255 - k), f = best.map((k) => 255 - k);
        const dot = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
        const ff = f[0] ** 2 + f[1] ** 2 + f[2] ** 2;
        alpha = Math.min(1, Math.max(0, dot / ff));
        color = best;
      } else {
        // isolé : conversion couleur → alpha classique contre le blanc
        alpha = d / 255;
        color = c.map((k) => Math.round(255 - (255 - k) / alpha));
      }
    }
    rgba[o] = color[0]; rgba[o + 1] = color[1]; rgba[o + 2] = color[2];
    rgba[o + 3] = Math.round(alpha * 255);
  }
}

// 3. Agrandissement progressif (Mitchell, ×2 puis jusqu’au facteur final) :
//    contours plus doux qu’un seul grand saut, puis accentuation légère.
const step1 = await sharp(rgba, { raw: { width: cw, height: ch, channels: 4 } })
  .resize(cw * 2, ch * 2, { kernel: "mitchell" })
  .png()
  .toBuffer();
await sharp(step1)
  .resize(cw * factor, ch * factor, { kernel: "mitchell" })
  .sharpen({ sigma: 1.6, m1: 0.5, m2: 1.2 })
  .png({ compressionLevel: 9 })
  .toFile(out);

const meta = await sharp(out).metadata();
console.log(`Logo : ${cw}×${ch} px (capture) → ${meta.width}×${meta.height} px, ${path.relative(root, out)}`);
