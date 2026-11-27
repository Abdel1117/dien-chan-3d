// Draws every point the import would add on the head (front, left side,
// close-ups of the ear and from under the nose), to compare with the charts.
//
//   node scripts/placement-points/verifier.mjs <output folder> [numbers to highlight, comma-separated]
import path from "node:path";
import sharp from "sharp";
import { computePoints } from "./points.mjs";
import { VIEWS, loadHead, rasterize, shade } from "./tete.mjs";

const [outDir, highlight = ""] = process.argv.slice(2);
if (!outDir) throw new Error("usage: verifier.mjs <output folder> [numbers]");
const hot = new Set(highlight.split(",").filter(Boolean));
const head = loadHead();

// Each stored point, plus its mirror image when the chart draws it on both sides.
const markers = computePoints(head).flatMap((p) => {
  const mirror = [-p.position[0], p.position[1], p.position[2]];
  return p.cote === "les_deux"
    ? [{ ...p, at: p.position }, { ...p, at: mirror }]
    : [{ ...p, at: p.position }];
});

const COLOURS = { central: "#1a7f37", droite: "#d1242f", gauche: "#0969da", les_deux: "#8250df" };

async function draw(viewName, frame, keep, file, size = 12) {
  const r = rasterize(head, viewName, frame);
  let svg = "";
  for (const m of markers.filter(keep)) {
    const [u, v] = VIEWS[viewName].toUV(...m.at);
    const x = r.px(u), y = r.py(v);
    if (x < 0 || y < 0 || x > r.W || y > r.H) continue;
    const h = hot.has(m.numero);
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${h ? 5 : 3.5}" fill="${h ? "#000" : COLOURS[m.cote]}"/>`;
    svg += `<text x="${(x + 5).toFixed(1)}" y="${(y + 4).toFixed(1)}" font-family="Arial" font-size="${h ? size + 3 : size}" font-weight="${h ? "bold" : "normal"}" fill="${h ? "#000" : COLOURS[m.cote]}">${m.numero}</text>`;
  }
  svg += `<text x="10" y="22" font-family="Arial" font-size="15"><tspan fill="${COLOURS.central}">● milieu</tspan>  <tspan fill="${COLOURS.les_deux}">● des deux côtés</tspan>  <tspan fill="${COLOURS.droite}">● droite seulement</tspan>  <tspan fill="${COLOURS.gauche}">● gauche seulement</tspan></text>`;
  await sharp(shade(r, viewName), { raw: { width: r.W, height: r.H, channels: 3 } })
    .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${r.W}" height="${r.H}">${svg}</svg>`) }])
    .png()
    .toFile(path.join(outDir, file));
}

// Seen from the front, a point is drawn if it faces the camera at all.
const facesFront = (m) => m.normal[2] > 0.05;
// From the left side: points on the left half facing sideways.
const facesLeft = (m) => m.at[0] > 0 && Math.abs(m.normal[0] * Math.sign(m.at[0])) > 0.35;

await draw("front", { u0: -0.27, u1: 0.27, v0: -0.42, v1: 0.24, W: 1400 }, facesFront, "verification-face.png");
await draw("left", { u0: -0.42, u1: 0.12, v0: -0.42, v1: 0.24, W: 1100 }, facesLeft, "verification-profil.png");
await draw("left", { u0: -0.09, u1: 0.09, v0: -0.22, v1: 0.0, W: 700 }, (m) => m.at[0] > 0, "verification-oreille.png", 14);
await draw("below", { u0: -0.07, u1: 0.07, v0: -0.4, v1: -0.32, W: 700 }, (m) => m.at[1] < 0.06 && m.at[1] > -0.01, "verification-dessous-nez.png", 14);
console.log(`${markers.length} markers -> ${outDir}`);
