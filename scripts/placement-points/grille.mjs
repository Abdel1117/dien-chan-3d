// Bùi Quốc Châu chart grid -> surface point on head-v1.
//
// The charts (front and profile, scanned in reference/, not in git) carry a
// grid: horizontal lines O, I..XII (profile: 1..12, the same levels) and
// vertical lines 0 (midline), A..L outwards on the front, H..R on the side.
// Each point of "Coordonnées des points BQC" is a line/column pair, possibly
// "between" two lines (VIII-IX).
//
// Chart -> model goes through anatomical landmarks measured on the scans and
// on orthographic renders of head.glb (piecewise-linear in between). Expect
// a few millimetres of error, more on the forehead: the model is bald, so the
// hairline (row O) is an estimate. Replace these numbers if head.glb changes.
import { pick } from "./tete.mjs";

// Linear interpolation through [t, value] knots, extrapolated at both ends.
export function interp(knots, t) {
  let i = 0;
  while (i < knots.length - 2 && t > knots[i + 1][0]) i++;
  const [t0, y0] = knots[i];
  const [t1, y1] = knots[i + 1];
  return y0 + ((t - t0) / (t1 - t0)) * (y1 - y0);
}

// Front chart columns: distance from the midline in scan pixels
// (reference/carte-face.png, 1700 x 2338, midline at x = 854.5).
const FRONT_COLS = { 0: 0, A: 12.5, B: 33.5, C: 68.5, D: 93, E: 140.5, G: 186, H: 228.5, K: 274.5, L: 324 };
// Profile chart columns: x in scan pixels (reference/carte-profil.png).
const PROFILE_COLS = { H: 562, K: 616, L: 650, M: 710, "Ñ": 785, N: 835, P: 937, Q: 1042, R: 1162 };
const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];

// Row (0 = line O .. 12 = XII) -> model y. Landmarks on the charts (in rows)
// and on the model: eyebrow 3.69, pupil 5.0, nose tip 7.9, under the nose
// 8.4, lips 9.95, chin hollow 11.0, bottom of the chin 12.65. Row O assumes
// a hairline at y = 0.36.
const ROW_TO_Y = [
  [0, 0.36], [3.69, 0.205], [5.0, 0.163], [7.9, 0.06], [8.4, 0.022],
  [9.95, -0.057], [11.0, -0.117], [12.65, -0.203],
];
// Front chart pixels from the midline -> model |x|. Landmarks: nose wing 85,
// pupil 185, outer eye corner 285. Column L (324) is set between what the
// two charts say: the front chart puts it 7 mm outside the eye corner, the
// profile chart only 4 mm behind it (points 59, 131), and the model's temple
// turns back faster than the drawn one.
const FRONT_PX_TO_X = [[0, 0], [85, 0.05], [185, 0.105], [285, 0.155], [324, 0.177]];
// Below the nose the model's face is rounder than the charts' face: going
// out from the midline, its cheeks turn back sooner. Points drawn on both
// charts (29, 222, 229, 270 on row X) show it: with the front columns alone,
// 270 lands where the profile chart puts 9, 1.5 cm behind it, and 105 or
// 292 land on 162 or 346. Narrowing the front columns by 10% at the mouth
// and 15% lower keeps the two charts in agreement (and front and profile
// points at least 4 mm apart), at the cost of points drawn on the chart's
// jaw line (257, 292, 461) landing inside the model's.
const LOWER_FACE_SCALE = [[9.5, 1], [10, 0.9], [11, 0.85], [12.6, 0.85]];
// Profile chart pixels -> model z. Landmarks: nose tip 340, under the nose
// 415, nose root 498, mouth corner 550, outer eye corner 635, front edge of
// the ear 1017.
const PROFILE_PX_TO_Z = [[340, 0.381], [415, 0.345], [498, 0.3], [550, 0.28], [635, 0.24], [1017, 0.045]];

const mean = (s, one) => {
  const v = s.split("-").map(one);
  return v.reduce((a, b) => a + b, 0) / v.length;
};
const lookup = (table, what) => (k) => {
  if (!(k in table)) throw new Error(`unknown ${what} "${k}"`);
  return table[k];
};

export const isFrontRow = (h) => /^(0|0-I|[IVX]+(-[IVX]+)?)$/.test(h);

export function rowIndex(h) {
  if (isFrontRow(h)) return mean(h, (p) => {
    const i = ROMAN.indexOf(p);
    if (i < 0) throw new Error(`unknown row "${h}"`);
    return i;
  });
  return mean(h, (p) => {
    const n = Number(p);
    if (!Number.isInteger(n)) throw new Error(`unknown row "${h}"`);
    return n;
  });
}

export const rowToY = (r) => interp(ROW_TO_Y, r);
const lowerFaceScale = (r) => (r <= 9.5 ? 1 : interp(LOWER_FACE_SCALE, Math.min(r, 12.6)));

/**
 * Surface point for a table entry ({ h, v }) on one side of the face:
 * side = 1 for the person's left (+X), -1 for the right. Midline points
 * (column 0) get x = 0 exactly. Returns null for ear and under-nose points
 * (separate drawings, not on the grid) or when the ray misses the head.
 */
export function place(head, { h, v }, side = 1) {
  if (h === "oreille" || h === "nez") return null;
  const r = rowIndex(h);
  if (isFrontRow(h)) return placeFront(head, r, mean(v, lookup(FRONT_COLS, "front column")), side);
  return placeProfile(head, r, mean(v, lookup(PROFILE_COLS, "profile column")), side);
}

/** Front chart: row index, distance from the midline in scan pixels. */
export function placeFront(head, r, offsetPx, side = 1) {
  const x = side * interp(FRONT_PX_TO_X, offsetPx) * lowerFaceScale(r);
  const hit = pick(head, "front", x, -rowToY(r));
  if (hit && offsetPx === 0) {
    // On the midline: keep the point and its normal exactly symmetric.
    hit.position[0] = 0;
    const [, ny, nz] = hit.normal;
    const len = Math.hypot(ny, nz);
    hit.normal = [0, ny / len, nz / len];
  }
  return hit;
}

/** Profile chart: row index, x in scan pixels. The chart shows the left side. */
export function placeProfile(head, r, px, side = 1) {
  return mirrored(pick(head, "left", -interp(PROFILE_PX_TO_Z, px), -rowToY(r)), side);
}

function mirrored(hit, side) {
  if (hit && side < 0) {
    hit.position[0] *= -1;
    hit.normal[0] *= -1;
  }
  return hit;
}

// --- Positions read on the drawings themselves (scan pixels) ---------------
// Used where the table gives several points the same cell: the drawing
// separates them.

// The front scan is turned by about one degree: the midline drifts from
// x = 873 (top) to 856 (bottom) and the rows dip towards the right. Row
// heights above were measured at the labels, x = 1440.
const FRONT_ROWS_PX = [751, 830, 909.5, 993, 1076, 1148, 1225.5, 1306, 1383.5, 1475, 1565.5, 1651.5, 1748, 1840];
const frontMidX = (y) => 873 - 0.0153 * (y - 678);
const FRONT_ROW_TILT = 0.0188;
const PROFILE_ROWS_PX = [null, 590, 664, 746, 826, 894, 970, 1047, 1124, 1209, 1288, 1374, 1466];

function rowFromPx(rows, y) {
  let i = rows[0] === null ? 1 : 0;
  while (i < rows.length - 2 && y > rows[i + 1]) i++;
  return i + (y - rows[i]) / (rows[i + 1] - rows[i]);
}

/**
 * A dot of the front chart (reference/carte-face.png). Its side follows the
 * drawing: left of the midline on the scan is the person's right.
 */
export function placeFrontDot(head, x, y) {
  const r = rowFromPx(FRONT_ROWS_PX, y - FRONT_ROW_TILT * (x - 1440));
  const d = x - frontMidX(y);
  const offset = Math.abs(d) < 4 ? 0 : Math.abs(d);
  return placeFront(head, r, offset, d < 0 ? -1 : 1);
}

/** A dot of the profile chart (reference/carte-profil.png). */
export function placeProfileDot(head, x, y, side = 1) {
  return placeProfile(head, rowFromPx(PROFILE_ROWS_PX, y), x, side);
}

/**
 * A point of the ear, given where it lies on the model's left ear seen from
 * the side: u = -z (negative towards the face), y up.
 */
export function placeEar(head, u, y, side = 1) {
  return mirrored(pick(head, "left", u, -y), side);
}

/**
 * A dot of the view from under the nose (front chart, bottom right): tip of
 * the nose (y = 1815) to under the nose (19, y = 1892), centred on x = 1312.6.
 */
export function placeUnderNoseDot(head, x, y, side = 1) {
  const mx = side * Math.abs(x - 1312.6) * 0.000485;
  const z = 0.381 - (y - 1815) * 0.00047;
  const hit = pick(head, "below", mx, -z);
  if (hit && mx === 0) {
    hit.position[0] = 0;
    const [, ny, nz] = hit.normal;
    const len = Math.hypot(ny, nz);
    hit.normal = [0, ny / len, nz / len];
  }
  return hit;
}
