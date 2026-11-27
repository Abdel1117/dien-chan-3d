// Prints the positions of chosen points, computed from the BQC chart grid.
//
//   node scripts/placement-points/placer.mjs 127 50:droite 19 37 73
//
// "numero:droite" places a one-sided point on the person's right; otherwise
// the point goes on the left (+X), which is how two-sided points are stored.
import { TABLE } from "./coordonnees-bqc.mjs";
import { place } from "./grille.mjs";
import { loadHead } from "./tete.mjs";

const head = loadHead();
const round = (v, d) => Number(v.toFixed(d)) + 0; // + 0 turns -0 into 0

const rows = process.argv.slice(2).map((arg) => {
  const [numero, cote] = arg.split(":");
  const entry = TABLE.find((e) => e.numero === numero);
  if (!entry) throw new Error(`point ${numero} is not in the table`);
  const hit = place(head, entry, cote === "droite" ? -1 : 1);
  if (!hit) throw new Error(`point ${numero} (${entry.h} ${entry.v}) cannot be placed on the grid`);
  return {
    numero,
    grille: `${entry.h} ${entry.v ?? ""}`.trim(),
    pos: hit.position.map((v) => round(v, 5)),
    normal: hit.normal.map((v) => round(v, 4)),
  };
});

console.log(JSON.stringify(rows, null, 2));
