// Reads public/models/head.glb and offers, for an orthographic view of the
// head, a depth/normal raster (for pictures) and exact surface picking.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

export function loadHead() {
  const b = readFileSync(new URL("../../public/models/head.glb", import.meta.url));
  const jsonLen = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jsonLen).toString());
  const binStart = 20 + jsonLen + 8;
  const read = (i, Arr, comps) => {
    const acc = json.accessors[i];
    const view = json.bufferViews[acc.bufferView];
    const off = binStart + (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const out = new Arr(acc.count * comps);
    for (let k = 0; k < out.length; k++) {
      out[k] = Arr.BYTES_PER_ELEMENT === 4 ? b.readFloatLE(off + k * 4) : b.readUInt16LE(off + k * 2);
    }
    return out;
  };
  const prim = json.meshes[0].primitives[0];
  return {
    pos: read(prim.attributes.POSITION, Float32Array, 3),
    nor: read(prim.attributes.NORMAL, Float32Array, 3),
    idx: read(prim.indices, Uint16Array, 1),
  };
}

// Model axes: +Y up, the face looks towards +Z, the person's left is +X.
// front: camera on +Z, picture u = x, v = -y.
// left:  camera on +X (the person's left side), u = -z (face on the left), v = -y.
// below: camera under the head looking up, u = x, v = -z (tip of the nose at the top).
export const VIEWS = {
  front: { toUV: (x, y, z) => [x, -y, z], dir: [0, 0, -1], origin: (u, v) => [u, -v, 5] },
  left: { toUV: (x, y, z) => [-z, -y, x], dir: [-1, 0, 0], origin: (u, v) => [5, -v, -u] },
  below: { toUV: (x, y, z) => [x, -z, -y], dir: [0, 1, 0], origin: (u, v) => [u, -5, -v] },
};

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * The surface point seen at (u, v) in a view: the hit nearest the camera,
 * with the triangle's normal turned towards the camera (as the point editor
 * stores it). Null when the ray misses the head.
 */
export function pick(head, viewName, u, v) {
  const { origin, dir: d } = VIEWS[viewName];
  const o = origin(u, v);
  const { pos, idx } = head;
  const vtx = (i) => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  let best = null;
  for (let t = 0; t < idx.length; t += 3) {
    const A = vtx(idx[t]), B = vtx(idx[t + 1]), C = vtx(idx[t + 2]);
    const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const p = cross(d, e2);
    const det = dot(e1, p);
    if (Math.abs(det) < 1e-12) continue;
    const s = [o[0] - A[0], o[1] - A[1], o[2] - A[2]];
    const w1 = dot(s, p) / det;
    if (w1 < 0 || w1 > 1) continue;
    const q = cross(s, e1);
    const w2 = dot(d, q) / det;
    if (w2 < 0 || w1 + w2 > 1) continue;
    const dist = dot(e2, q) / det;
    if (dist <= 0 || (best && dist >= best.dist)) continue;
    let n = cross(e1, e2);
    const len = Math.hypot(...n);
    n = n.map((c) => c / len);
    if (dot(n, d) > 0) n = n.map((c) => -c);
    best = { dist, position: [o[0] + d[0] * dist, o[1] + d[1] * dist, o[2] + d[2] * dist], normal: n };
  }
  return best && { position: best.position, normal: best.normal };
}

/** Depth and interpolated normals of a view, `W` pixels wide. */
export function rasterize(head, viewName, { u0, u1, v0, v1, W }) {
  const { toUV } = VIEWS[viewName];
  const H = Math.round((W * (v1 - v0)) / (u1 - u0));
  const depth = new Float32Array(W * H).fill(-Infinity);
  const nrm = new Float32Array(W * H * 3);
  const px = (u) => ((u - u0) / (u1 - u0)) * W;
  const py = (v) => ((v - v0) / (v1 - v0)) * H;
  const { pos, nor, idx } = head;
  for (let t = 0; t < idx.length; t += 3) {
    const P = [0, 1, 2].map((k) => {
      const i = idx[t + k];
      const [u, v, d] = toUV(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
      return { x: px(u), y: py(v), d, i };
    });
    const area = (P[1].x - P[0].x) * (P[2].y - P[0].y) - (P[2].x - P[0].x) * (P[1].y - P[0].y);
    if (Math.abs(area) < 1e-12) continue;
    const minX = Math.max(0, Math.floor(Math.min(P[0].x, P[1].x, P[2].x)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(P[0].x, P[1].x, P[2].x)));
    const minY = Math.max(0, Math.floor(Math.min(P[0].y, P[1].y, P[2].y)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(P[0].y, P[1].y, P[2].y)));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const sx = x + 0.5, sy = y + 0.5;
        const w0 = ((P[1].x - sx) * (P[2].y - sy) - (P[2].x - sx) * (P[1].y - sy)) / area;
        const w1 = ((P[2].x - sx) * (P[0].y - sy) - (P[0].x - sx) * (P[2].y - sy)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const d = w0 * P[0].d + w1 * P[1].d + w2 * P[2].d;
        const k = y * W + x;
        if (d <= depth[k]) continue;
        depth[k] = d;
        for (let c = 0; c < 3; c++) {
          nrm[3 * k + c] = w0 * nor[3 * P[0].i + c] + w1 * nor[3 * P[1].i + c] + w2 * nor[3 * P[2].i + c];
        }
      }
    }
  }
  return { W, H, depth, nrm, px, py };
}

/** Grey shading of a raster, lit from the camera side, as RGB bytes. */
export function shade({ W, H, depth, nrm }, viewName) {
  const L = viewName === "front" ? [0.25, 0.35, 1] : [1, 0.35, 0.25];
  const ln = Math.hypot(...L);
  const rgb = Buffer.alloc(W * H * 3, 255);
  for (let k = 0; k < W * H; k++) {
    if (depth[k] === -Infinity) continue;
    const n = [nrm[3 * k], nrm[3 * k + 1], nrm[3 * k + 2]];
    const lam = Math.max(0, dot(n, L) / ((Math.hypot(...n) || 1) * ln));
    const g = Math.round(60 + 170 * lam);
    rgb[3 * k] = g;
    rgb[3 * k + 1] = Math.round(g * 0.93);
    rgb[3 * k + 2] = Math.round(g * 0.88);
  }
  return rgb;
}
