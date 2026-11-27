// Places every point of the BQC table, plus the few drawn on the charts but
// missing from it.
import {
  DESSIN_DESSOUS_NEZ, DESSIN_FACE, DESSIN_PROFIL, OREILLE,
  DROITE_SEULEMENT, GAUCHE_SEULEMENT, HORS_TABLEAU,
} from "./ajustements.mjs";
import { TABLE } from "./coordonnees-bqc.mjs";
import {
  place, placeEar, placeFrontDot, placeProfileDot, placeUnderNoseDot,
} from "./grille.mjs";

const round = (v, d) => Number(v.toFixed(d)) + 0; // + 0 turns -0 into 0

/** Side the point is stored on: 1 = person's left (+X), -1 = right. */
const sideOf = (numero) => (DROITE_SEULEMENT.has(numero) ? -1 : 1);

function locate(head, entry) {
  const { numero } = entry;
  const side = sideOf(numero);
  if (OREILLE[numero]) return { how: "oreille", hit: placeEar(head, ...OREILLE[numero], side) };
  if (DESSIN_DESSOUS_NEZ[numero]) return { how: "dessous du nez (dessin)", hit: placeUnderNoseDot(head, ...DESSIN_DESSOUS_NEZ[numero], side) };
  if (DESSIN_FACE[numero]) return { how: "carte de face (dessin)", hit: placeFrontDot(head, ...DESSIN_FACE[numero]) };
  if (entry.face) return { how: "carte de face (dessin, hors tableau)", hit: placeFrontDot(head, ...entry.face) };
  if (DESSIN_PROFIL[numero]) return { how: "carte de profil (dessin)", hit: placeProfileDot(head, ...DESSIN_PROFIL[numero], side) };
  return { how: `grille ${entry.h} ${entry.v}`, hit: place(head, entry, side) };
}

/**
 * Every point, placed: { numero, cote, comment, position, normal }, sorted by
 * number. cote is how the chart draws it: central, droite, gauche or les_deux.
 */
export function computePoints(head) {
  const points = [];
  for (const entry of [...TABLE, ...HORS_TABLEAU]) {
    const { how, hit } = locate(head, entry);
    if (!hit) throw new Error(`point ${entry.numero} (${how}) misses the head`);
    const midline = hit.position[0] === 0;
    const cote = midline ? "central"
      : DROITE_SEULEMENT.has(entry.numero) ? "droite"
      : GAUCHE_SEULEMENT.has(entry.numero) ? "gauche"
      : "les_deux";
    if (!midline && (cote === "droite") !== hit.position[0] < 0) {
      throw new Error(`point ${entry.numero} lands on the wrong side`);
    }
    points.push({
      numero: entry.numero,
      cote,
      comment: how,
      position: hit.position.map((v) => round(v, 5)),
      normal: hit.normal.map((v) => round(v, 4)),
    });
  }
  return points.sort((a, b) => Number(a.numero) - Number(b.numero));
}

