// What the table alone does not say, read on the scanned charts.

// Points drawn on one side of the face only (front chart). Every other point
// off the midline is drawn on both sides; it is stored on the person's left
// (+X) and the app mirrors it for a step "les deux côtés".
// On the chart they come in pairs (50 / 70, 47 / 120...), and the table's
// + and - marks follow the sides: + on the right, - on the left (58- is the
// one exception, drawn on both sides).
export const DROITE_SEULEMENT = new Set([
  "32", "41", "47", "48", "49", "50", "171", "233", "356", "165",
  // Not drawn on the chart: placed on the right because of their + mark.
  "52", "531",
]);
export const GAUCHE_SEULEMENT = new Set(["37", "39", "40", "70", "105", "120", "121", "370", "437", "481"]);

// Points that share a cell of the table with another point: placed where the
// chart draws them instead (scan pixels). Front dots are read on the side
// where the point is stored (the person's left, right of the scan's
// midline), or on its only side.
export const DESSIN_FACE = {
  11: [967.8, 1732.1], 256: [973.7, 1745.6],
  13: [1047.5, 1286.5], 31: [1047.4, 1252.9],
  247: [861.2, 1446.9],
  21: [897.6, 1275], 184: [897.8, 1237.7],
  22: [858.4, 1697.3], 235: [858.1, 1660.8],
  23: [862.3, 1354.1], 43: [863.4, 1312.4],
  33: [945.5, 1006.5], 34: [944.8, 1032.9],
  35: [895.3, 1448.1], 287: [895.7, 1418.1],
  36: [1035, 1442.7], 39: [1026.7, 1417], 49: [696.3, 1412],
  45: [897.6, 1312.2], 174: [896.4, 1355.9],
  48: [739.3, 1414.5], 75: [967.7, 1398.3], 121: [981.6, 1417.6],
  58: [977.4, 1314.6], 71: [970.6, 1351.1], 145: [960.6, 1336.7], 171: [740.6, 1346.1], 370: [983.3, 1351.7],
  61: [955.6, 1315.6], // its table cell falls on the dot of 145
  26: [866.6, 1062.3], // its table cell falls on the dot of 312
  46: [943.9, 1158.8], // its table cell falls on the dot of 209
  292: [1040, 1711], // its table cell falls on 293 of the profile chart
  53: [860.9, 1520.5], 163: [860.3, 1497.7],
  87: [857.7, 1731], 365: [856.6, 1764.9], 521: [856.3, 1790.3],
  102: [1094.2, 1007], 216: [1094, 1044],
  109: [866.2, 1088.1], 312: [866.1, 1074.9],
  125: [1051.3, 930.1], 128: [1051, 945.2],
  126: [872.7, 740.7], 556: [872.1, 710.5], 557: [872.7, 678.7],
  156: [950, 1674.7], 157: [948.7, 1696.7],
  209: [957.6, 1178.2], 355: [956.9, 1203.7],
  218: [1138, 1056], 324: [1141.1, 1021.5],
  330: [931.1, 1177.8], 505: [930.5, 1202.9],
  333: [1093.1, 944.1], 458: [1093.5, 969.2],
  348: [870.8, 784.1], 401: [870.3, 802.7],
};
export const DESSIN_PROFIL = {
  14: [1002.5, 1182.5], 277: [977.2, 1208.9], 297: [977.6, 1172],
  79: [1008.4, 1110.4], 274: [981.8, 1106.9],
  138: [1005.9, 1013.6], 170: [1014, 1038.8],
  344: [688.7, 1441], 345: [669, 1447.5],
  308: [1017, 1223], // its table cell falls on the dot of 277
  319: [711, 795], // drawn on M, not L-M: L-M falls on 129 of the front chart
};

// The enlarged ear under the profile chart: from 200 to 14, the points run
// down the front edge of the ear (root of the helix, tragus, the notch under
// the tragus, front of the lobe). They are set by hand on the same places of
// the model's ear, seen from the left side: [u = -z, y]. 14 is also on the
// main profile chart, which places it.
export const OREILLE = {
  200: [-0.015, 0.19], // top of the front edge, where the helix leaves the head
  201: [-0.027, 0.173],
  202: [-0.037, 0.15],
  54: [-0.042, 0.126], // above the tragus
  55: [-0.041, 0.104], // top of the tragus
  56: [-0.038, 0.086], // tragus
  203: [-0.034, 0.074], // bottom of the tragus
  15: [-0.026, 0.068], // notch between tragus and antitragus
  204: [-0.04, 0.042], // front of the lobe
};

// The view from under the nose (front chart, bottom right), scan pixels.
export const DESSIN_DESSOUS_NEZ = { 143: [1312.6, 1849.2], 253: [1326.5, 1850] };

// Drawn on the front chart but missing from the table.
export const HORS_TABLEAU = [
  { numero: "165", h: "XI", v: "H" }, // the right-hand twin of 105
  { numero: "243", face: [1002.6, 1313.7] },
  { numero: "283", face: [947.5, 1094.9] },
  { numero: "329", face: [870.6, 765.4] },
  { numero: "399", face: [962.1, 822.8] },
];
